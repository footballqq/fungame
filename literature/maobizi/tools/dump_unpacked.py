# -*- coding: utf-8 -*-
"""
Ougishi4lb14.exe 内存转储工具。
原理：该 EXE 带加密壳（入口在自定义 '________' 段，.text 磁盘内容为高熵加密数据）。
壳在进程启动后数毫秒内完成自解压。本脚本：
  1. CreateProcess 正常启动程序（隐藏窗口）
  2. WaitForInputIdle + Sleep 等待壳完成
  3. ReadProcessMemory 转储整个镜像 (0x400000 ~ 0x900000)
  4. 按内存布局重建 PE（raw=virtual 对齐），输出可直接被 Ghidra 加载的 dump
"""
import ctypes, ctypes.wintypes as wt, struct, sys, os, time

EXE = sys.argv[1]
OUT = sys.argv[2]
WAIT_MS = int(sys.argv[3]) if len(sys.argv) > 3 else 4000

k32 = ctypes.windll.kernel32
psapi = ctypes.windll.psapi

IMAGE_BASE = 0x400000
IMAGE_END = 0x900000
CHUNK = 0x10000

class STARTUPINFO(ctypes.Structure):
    _fields_ = [('cb', wt.DWORD), ('lpReserved', wt.LPWSTR), ('lpDesktop', wt.LPWSTR),
                ('lpTitle', wt.LPWSTR), ('dwX', wt.DWORD), ('dwY', wt.DWORD),
                ('dwXSize', wt.DWORD), ('dwYSize', wt.DWORD), ('dwXCountChars', wt.DWORD),
                ('dwYCountChars', wt.DWORD), ('dwFillAttribute', wt.DWORD), ('dwFlags', wt.DWORD),
                ('wShowWindow', wt.WORD), ('cbReserved2', wt.WORD), ('lpReserved2', ctypes.c_void_p),
                ('hStdInput', wt.HANDLE), ('hStdOutput', wt.HANDLE), ('hStdError', wt.HANDLE)]

class PROCESS_INFORMATION(ctypes.Structure):
    _fields_ = [('hProcess', wt.HANDLE), ('hThread', wt.HANDLE), ('dwProcessId', wt.DWORD),
                ('dwThreadId', wt.DWORD)]

si = STARTUPINFO()
si.cb = ctypes.sizeof(si)
si.dwFlags = 0x1  # STARTF_USESHOWWINDOW
si.wShowWindow = 0  # SW_HIDE
pi = PROCESS_INFORMATION()

cmd = ctypes.create_unicode_buffer('"%s"' % EXE)
ok = k32.CreateProcessW(None, cmd, None, None, False, 0, None, os.path.dirname(EXE), ctypes.byref(si), ctypes.byref(pi))
if not ok:
    print('CreateProcess failed', ctypes.get_last_error()); sys.exit(1)
h = pi.hProcess
print('pid', pi.dwProcessId)

time.sleep(WAIT_MS / 1000.0)  # 壳解压在启动后毫秒级完成，直接等待即可
sys.stdout.flush()

mem = ctypes.create_string_buffer(CHUNK)
dump = {}
total = 0
addr = IMAGE_BASE
while addr < IMAGE_END:
    read = ctypes.c_size_t(0)
    if k32.ReadProcessMemory(h, ctypes.c_void_p(addr), mem, CHUNK, ctypes.byref(read)) and read.value == CHUNK:
        dump[addr] = mem.raw
        total += CHUNK
    addr += CHUNK
print('dumped regions:', len(dump), 'bytes:', total)
k32.TerminateProcess(h, 0)
k32.CloseHandle(h)

if not dump:
    print('nothing dumped'); sys.exit(1)

# --- rebuild PE ---
hdr = dump.get(IMAGE_BASE)
if hdr is None:
    # try nearby
    for a in sorted(dump):
        if dump[a][:2] == b'MZ':
            hdr = dump[a]; IMAGE_BASE = a
            break
if hdr[:2] != b'MZ':
    print('image base region not MZ'); sys.exit(1)

e_lfanew = struct.unpack_from('<I', hdr, 0x3C)[0]
nsec = struct.unpack_from('<H', hdr, e_lfanew + 6)[0]
opt_size = struct.unpack_from('<H', hdr, e_lfanew + 20)[0]
sec_tab = e_lfanew + 24 + opt_size
size_hdrs = sec_tab + nsec * 40

out = bytearray(size_hdrs)
out[0:size_hdrs] = hdr[0:size_hdrs]

for i in range(nsec):
    off = sec_tab + i * 40
    name = hdr[off:off + 8].rstrip(b'\x00').decode('cp932', errors='replace')
    vsize, vaddr, rawsize, rawoff = struct.unpack_from('<IIII', hdr, off + 8)
    va = IMAGE_BASE + vaddr
    data = bytearray(vsize)
    filled = 0
    a = va
    while a < va + vsize:
        base = (a // CHUNK) * CHUNK
        blk = dump.get(base)
        if blk is not None:
            s = a - base
            e = min(va + vsize, base + CHUNK)
            n = e - a
            data[a - va:a - va + n] = blk[s:s + n]
            filled += n
            a = e
        else:
            a = base + CHUNK  # skip to next dumped chunk
    # raw = virtual alignment
    struct.pack_into('<II', out, off + 16, vsize, vaddr)
    out[va - IMAGE_BASE + 0:0] = b''  # no-op keep order
    dump_offset = vaddr
    # append data at vaddr offset in file
    if len(out) < dump_offset:
        out.extend(b'\x00' * (dump_offset - len(out)))
    if len(out) == dump_offset:
        out.extend(data)
    else:
        # overlapping section data region; overwrite
        out[dump_offset:dump_offset + len(data)] = data
    print(f'section {name}: vsize={vsize:#x} va={va:#x} filled={filled:#x}')

# strip TLS/callbacks to avoid re-running packer init in analysis (keep as-is actually; Ghidra won't execute)
open(OUT, 'wb').write(out)
print('written', OUT, len(out), 'bytes')
