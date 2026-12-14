# -*- coding: utf-8 -*-
"""
按进程名查找已运行的目标程序并转储内存镜像（绕过壳的杀父进程反制）。
用法: python dump_by_name.py <exe_name> <out_file> [wait_seconds_after_launch]
启动由外部负责（cmd start 分离式启动），本脚本只做查找+转储。
"""
import ctypes, ctypes.wintypes as wt, struct, sys, os, time
sys.stdout.reconfigure(encoding='utf-8', errors='replace')

EXE_NAME = sys.argv[1]
OUT = sys.argv[2]
TH32CS_SNAPPROCESS = 0x2
PROCESS_VM_READ = 0x10
PROCESS_QUERY_INFORMATION = 0x400
IMAGE_BASE = 0x400000
IMAGE_END = 0x900000
CHUNK = 0x10000

k32 = ctypes.windll.kernel32

class PROCESSENTRY32W(ctypes.Structure):
    _fields_ = [('dwSize', wt.DWORD), ('cntUsage', wt.DWORD), ('th32ProcessID', wt.DWORD),
                ('th32DefaultHeapID', ctypes.POINTER(ctypes.c_ulong)), ('th32ModuleID', wt.DWORD),
                ('cntThreads', wt.DWORD), ('th32ParentProcessID', wt.DWORD), ('pcPriClassBase', ctypes.c_long),
                ('dwFlags', wt.DWORD), ('szExeFile', wt.WCHAR * 260)]

snap = k32.CreateToolhelp32Snapshot(TH32CS_SNAPPROCESS, 0)
pe = PROCESSENTRY32W()
pe.dwSize = ctypes.sizeof(pe)
pid = None
if k32.Process32FirstW(snap, ctypes.byref(pe)):
    while True:
        if pe.szExeFile.lower() == EXE_NAME.lower():
            pid = pe.th32ProcessID
            break
        if not k32.Process32NextW(snap, ctypes.byref(pe)):
            break
k32.CloseHandle(snap)
if pid is None:
    print('target process not found:', EXE_NAME); sys.exit(1)
print('found pid', pid)

h = k32.OpenProcess(PROCESS_VM_READ | PROCESS_QUERY_INFORMATION, False, pid)
if not h:
    print('OpenProcess failed err', k32.GetLastError()); sys.exit(1)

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
print('dumped regions:', len(dump), 'bytes:', hex(total))
k32.CloseHandle(h)
if not dump:
    sys.exit(1)

hdr = None
for a in sorted(dump):
    if dump[a][:2] == b'MZ':
        hdr = dump[a]; IMAGE_BASE = a
        break
if hdr is None:
    print('no MZ at chunk boundaries'); sys.exit(1)
print('image base', hex(IMAGE_BASE))

e_lfanew = struct.unpack_from('<I', hdr, 0x3C)[0]
nsec = struct.unpack_from('<H', hdr, e_lfanew + 6)[0]
opt_size = struct.unpack_from('<H', hdr, e_lfanew + 20)[0]
sec_tab = e_lfanew + 24 + opt_size
size_hdrs = sec_tab + nsec * 40
out = bytearray(hdr[0:size_hdrs])

def read_mem(va, size):
    data = bytearray()
    a = va
    while a < va + size:
        base = (a // CHUNK) * CHUNK
        blk = dump.get(base)
        if blk is None:
            a = base + CHUNK
            continue
        s = a - base
        e = min(va + size, base + CHUNK)
        data.extend(blk[s:s + (e - a)])
        a = e
    while len(data) < size:
        data.append(0)
    return bytes(data[:size])

for i in range(nsec):
    off = sec_tab + i * 40
    name = hdr[off:off + 8].rstrip(b'\x00').decode('cp932', errors='replace')
    vsize, vaddr, rawsize, rawoff = struct.unpack_from('<IIII', hdr, off + 8)
    va = IMAGE_BASE + vaddr
    data = read_mem(va, vsize)
    struct.pack_into('<II', out, off + 16, vsize, vaddr)  # raw = virtual
    end = vaddr + len(data)
    if len(out) < end:
        out.extend(b'\x00' * (end - len(out)))
    out[vaddr:end] = data
    print(f'section {name}: vsize={vsize:#x} filled={len(data):#x}')

open(OUT, 'wb').write(out)
print('written', OUT, len(out), 'bytes')

# 清理：结束目标进程
h2 = k32.OpenProcess(0x1, False, pid)  # PROCESS_TERMINATE
if h2:
    k32.TerminateProcess(h2, 1)
    k32.CloseHandle(h2)
    print('target terminated')
