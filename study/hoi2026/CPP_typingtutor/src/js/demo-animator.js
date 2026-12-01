/**
 * C++ Typing Tutor - 算法与代码运行效果网页动画演示引擎
 * 当孩子敲完对应 C++ 挑战代码后，直观演示程序实际运行过程（支持重播）
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  root.CppTyping = root.CppTyping || {};
  root.CppTyping.DemoAnimator = api;
})(typeof window !== 'undefined' ? window : globalThis, function () {
  'use strict';

  /**
   * 预先生成冒泡排序每一步的动画帧（纯逻辑，便于单元测试与动画播放）
   */
  function buildBubbleSortSteps(initialArr) {
    const arr = (initialArr || [5, 2, 8, 1, 4]).slice();
    const steps = [];
    const n = arr.length;

    steps.push({
      array: arr.slice(),
      comparing: [],
      swapped: false,
      sortedFrom: n,
      caption: `初始数组：[${arr.join(', ')}]，准备开始冒泡排序！`
    });

    for (let i = 0; i < n - 1; i++) {
      for (let j = 0; j < n - 1 - i; j++) {
        const needSwap = arr[j] > arr[j + 1];
        steps.push({
          array: arr.slice(),
          comparing: [j, j + 1],
          swapped: false,
          sortedFrom: n - i,
          caption: `比较 ${arr[j]} 和 ${arr[j + 1]}：${needSwap ? `${arr[j]} > ${arr[j + 1]}，需要交换！` : '顺序正确，不用交换。'}`
        });
        if (needSwap) {
          const tmp = arr[j];
          arr[j] = arr[j + 1];
          arr[j + 1] = tmp;
          steps.push({
            array: arr.slice(),
            comparing: [j, j + 1],
            swapped: true,
            sortedFrom: n - i,
            caption: `交换成功！较大的数字 ${arr[j + 1]} 像泡泡一样向右浮了一格。`
          });
        }
      }
      steps.push({
        array: arr.slice(),
        comparing: [],
        swapped: false,
        sortedFrom: n - 1 - i,
        caption: `第 ${i + 1} 轮完成，数字 ${arr[n - 1 - i]} 已稳稳就位！`
      });
    }

    steps.push({
      array: arr.slice(),
      comparing: [],
      swapped: false,
      sortedFrom: 0,
      caption: `排序完成！最终结果：[${arr.join(', ')}]`
    });

    return steps;
  }

  /**
   * 预先生成递归计算阶乘 fact(n) 的压栈与回传动画帧
   */
  function buildFactorialSteps(n) {
    const target = Math.max(1, Math.min(5, n || 4));
    const steps = [];
    const stack = [];

    // 压栈阶段（递推深入）
    for (let k = target; k >= 1; k--) {
      stack.push({ n: k, state: k === 1 ? 'base' : 'waiting', result: k === 1 ? 1 : null });
      steps.push({
        phase: 'push',
        stack: stack.map((item) => Object.assign({}, item)),
        caption: k === 1
          ? '到达递归出口 fact(1)：直接返回 1！'
          : `调用 fact(${k})：需要等 fact(${k - 1}) 算完，再乘以 ${k}。`
      });
    }

    // 回溯阶段（逐层返回乘积）
    let acc = 1;
    for (let idx = stack.length - 2; idx >= 0; idx--) {
      const k = stack[idx].n;
      const prev = acc;
      acc = k * prev;
      stack.pop();
      stack[idx] = { n: k, state: 'done', result: acc };
      steps.push({
        phase: 'pop',
        stack: stack.map((item) => Object.assign({}, item)),
        caption: `返回到 fact(${k})：${k} × ${prev} = ${acc}！`
      });
    }

    steps.push({
      phase: 'finish',
      stack: [{ n: target, state: 'done', result: acc }],
      caption: `递归完成！${target}! = ${acc}`
    });

    return steps;
  }

  /**
   * 预先生成「打擂台找最大值」的动画帧
   */
  function buildMaxFinderSteps(initialArr) {
    const arr = (initialArr || [14, 29, 18, 42, 35]).slice();
    const steps = [];
    let mx = arr[0];
    let champIdx = 0;

    steps.push({
      array: arr,
      currentIdx: 0,
      champIdx: 0,
      mx,
      changed: true,
      caption: `第 1 位选手 a[0] = ${mx} 直接登台成为首任擂主！`
    });

    for (let i = 1; i < arr.length; i++) {
      const win = arr[i] > mx;
      if (win) {
        mx = arr[i];
        champIdx = i;
      }
      steps.push({
        array: arr,
        currentIdx: i,
        champIdx,
        mx,
        changed: win,
        caption: win
          ? `选手 a[${i}] = ${arr[i]} 挑战成功！打破纪录成为新擂主 mx = ${mx}！`
          : `选手 a[${i}] = ${arr[i]} 不大于当前擂主 ${mx}，擂主守擂成功！`
      });
    }

    steps.push({
      array: arr,
      currentIdx: -1,
      champIdx,
      mx,
      changed: false,
      caption: `打擂台结束！最终最大值为 mx = ${mx}（位于 a[${champIdx}]）！`
    });

    return steps;
  }

  /**
   * 预先生成斐波那契数列递推动画帧
   */
  function buildFibonacciSteps(count) {
    const n = Math.max(3, Math.min(8, count || 7));
    const seq = [1, 1];
    const steps = [
      {
        seq: seq.slice(),
        sources: [],
        newest: -1,
        caption: '初始化前两项：f[1] = 1，f[2] = 1，准备开始递推！'
      }
    ];

    for (let i = 2; i < n; i++) {
      const nextVal = seq[i - 1] + seq[i - 2];
      seq.push(nextVal);
      steps.push({
        seq: seq.slice(),
        sources: [i - 2, i - 1],
        newest: i,
        caption: `f[${i + 1}] = f[${i}] + f[${i - 1}] = ${seq[i - 1]} + ${seq[i - 2]} = ${nextVal}`
      });
    }

    steps.push({
      seq: seq.slice(),
      sources: [],
      newest: -1,
      caption: `递推完成！前 ${n} 项斐波那契数列：${seq.join(', ')}`
    });

    return steps;
  }

  const DEMO_REGISTRY = {
    hello_world: {
      title: '🖥️ 控制台开机输出演示',
      play(container, registerTimer) {
        container.innerHTML =
          '<div class="demo-terminal">' +
          '  <div class="demo-term-bar"><span>● ● ●</span><span>C++ Console Output</span></div>' +
          '  <div class="demo-term-body" id="demoTermOut"></div>' +
          '</div>' +
          '<div class="demo-caption" id="demoCaption">正在编译并运行你的 Hello World 程序...</div>';

        const outEl = container.querySelector('#demoTermOut');
        const capEl = container.querySelector('#demoCaption');
        const fullText = 'Hello World';
        let idx = 0;

        const t1 = setInterval(() => {
          idx++;
          outEl.innerHTML = `<span class="demo-prompt">&gt; </span>${fullText.slice(0, idx)}<span class="demo-cursor">▌</span>`;
          if (idx >= fullText.length) {
            clearInterval(t1);
            const t2 = setTimeout(() => {
              outEl.innerHTML =
                `<span class="demo-prompt">&gt; </span>${fullText}\n` +
                '<span class="demo-ok">[Program finished · return 0]</span>';
              capEl.textContent = 'cout 把双引号里的文字打印到了屏幕上，return 0 表示顺利结束！';
            }, 350);
            registerTimer(t2, false);
          }
        }, 95);
        registerTimer(t1, true);
      }
    },

    odd_even: {
      title: '🚦 奇偶数分拣机动画（% 取余 + if / else）',
      play(container, registerTimer) {
        const samples = [7, 12, 9, 24];
        container.innerHTML =
          '<div class="demo-sorter">' +
          '  <div class="demo-sorter-gate" id="demoGate">等待输入 n ...</div>' +
          '  <div class="demo-buckets">' +
          '    <div class="demo-bucket is-even"><div class="demo-bucket-title">Even 偶数 (n % 2 == 0)</div><div class="demo-bucket-items" id="demoEvenList"></div></div>' +
          '    <div class="demo-bucket is-odd"><div class="demo-bucket-title">Odd 奇数 (else)</div><div class="demo-bucket-items" id="demoOddList"></div></div>' +
          '  </div>' +
          '</div>' +
          '<div class="demo-caption" id="demoCaption">准备把 4 个数字依次送进 if (n % 2 == 0) 分拣门！</div>';

        const gateEl = container.querySelector('#demoGate');
        const evenEl = container.querySelector('#demoEvenList');
        const oddEl = container.querySelector('#demoOddList');
        const capEl = container.querySelector('#demoCaption');

        let i = 0;
        const step = () => {
          if (i >= samples.length) {
            gateEl.textContent = '✅ 全部分拣完成！';
            capEl.textContent = '整除余数为 0 走 if（偶数），余数为 1 走 else（奇数）！';
            return;
          }
          const num = samples[i++];
          const rem = num % 2;
          const isEven = rem === 0;
          gateEl.textContent = `测试 n = ${num}  →  ${num} % 2 = ${rem}  →  ${isEven ? '条件成立 (if)' : '条件不成立 (else)'}`;
          capEl.textContent = isEven ? `${num} 除以 2 余 0，落入偶数篮子！` : `${num} 除以 2 余 1，落入奇数篮子！`;

          const pill = document.createElement('span');
          pill.className = 'demo-num-pill';
          pill.textContent = String(num);
          (isEven ? evenEl : oddEl).appendChild(pill);

          const t = setTimeout(step, 950);
          registerTimer(t, false);
        };
        const t0 = setTimeout(step, 350);
        registerTimer(t0, false);
      }
    },

    sum_100: {
      title: '⚡ 1 到 100 循环累加器动画',
      play(container, registerTimer) {
        container.innerHTML =
          '<div class="demo-sum-stage">' +
          '  <div class="demo-var-box"><span class="demo-var-name">循环变量 i</span><span class="demo-var-val" id="demoVarI">0</span></div>' +
          '  <div class="demo-var-arrow">sum += i →</div>' +
          '  <div class="demo-var-box is-highlight"><span class="demo-var-name">累加盒 sum</span><span class="demo-var-val" id="demoVarSum">0</span></div>' +
          '</div>' +
          '<div class="demo-progress-bar"><div class="demo-progress-fill" id="demoSumFill"></div></div>' +
          '<div class="demo-caption" id="demoCaption">for 循环正在快速把 1 + 2 + 3 + ... + 100 装进 sum 盒子...</div>';

        const iEl = container.querySelector('#demoVarI');
        const sumEl = container.querySelector('#demoVarSum');
        const fillEl = container.querySelector('#demoSumFill');
        const capEl = container.querySelector('#demoCaption');

        let cur = 0;
        let sum = 0;
        const t = setInterval(() => {
          cur += 2;
          if (cur > 100) cur = 100;
          sum = (cur * (cur + 1)) / 2;
          iEl.textContent = String(cur);
          sumEl.textContent = String(sum);
          fillEl.style.width = `${cur}%`;
          if (cur >= 100) {
            clearInterval(t);
            capEl.textContent = '循环 100 次结束！电脑不到一眨眼就算出 1 到 100 的和 = 5050！';
          }
        }, 45);
        registerTimer(t, true);
      }
    },

    bubble_sort: {
      title: '🫧 冒泡排序柱状图动画（两两比较、大数右浮）',
      play(container, registerTimer) {
        const steps = buildBubbleSortSteps([5, 2, 8, 1, 4]);
        container.innerHTML =
          '<div class="demo-bars" id="demoBars"></div>' +
          '<div class="demo-caption" id="demoCaption"></div>';

        const barsEl = container.querySelector('#demoBars');
        const capEl = container.querySelector('#demoCaption');

        let idx = 0;
        const renderStep = () => {
          const st = steps[idx];
          barsEl.innerHTML = st.array
            .map((val, pos) => {
              const isCmp = st.comparing.includes(pos);
              const isSorted = pos >= st.sortedFrom;
              const cls = ['demo-bar'];
              if (isSorted) cls.push('is-sorted');
              else if (isCmp && st.swapped) cls.push('is-swapped');
              else if (isCmp) cls.push('is-comparing');
              const heightPx = 24 + val * 13;
              return (
                '<div class="demo-bar-col">' +
                `  <div class="${cls.join(' ')}" style="height:${heightPx}px">${val}</div>` +
                `  <span class="demo-bar-idx">a[${pos}]</span>` +
                '</div>'
              );
            })
            .join('');
          capEl.textContent = st.caption;

          idx++;
          if (idx < steps.length) {
            const t = setTimeout(renderStep, 620);
            registerTimer(t, false);
          }
        };
        renderStep();
      }
    },

    factorial_recursion: {
      title: '🪜 递归算阶乘调用栈动画（fact(4) 压栈与回传）',
      play(container, registerTimer) {
        const steps = buildFactorialSteps(4);
        container.innerHTML =
          '<div class="demo-stack" id="demoStack"></div>' +
          '<div class="demo-caption" id="demoCaption"></div>';

        const stackEl = container.querySelector('#demoStack');
        const capEl = container.querySelector('#demoCaption');

        let idx = 0;
        const renderStep = () => {
          const st = steps[idx];
          stackEl.innerHTML = st.stack
            .map((frame) => {
              const cls = ['demo-frame'];
              if (frame.state === 'base') cls.push('is-base');
              if (frame.state === 'done') cls.push('is-done');
              const detail = frame.result !== null
                ? `返回 ${frame.result}`
                : `等待 ${frame.n} × fact(${frame.n - 1})`;
              return `<div class="${cls.join(' ')}"><strong>fact(${frame.n})</strong><span>${detail}</span></div>`;
            })
            .join('');
          capEl.textContent = st.caption;

          idx++;
          if (idx < steps.length) {
            const t = setTimeout(renderStep, 900);
            registerTimer(t, false);
          }
        };
        renderStep();
      }
    },

    max_finder: {
      title: '🏆 打擂台找最大值动画（mx = max(mx, a[i])）',
      play(container, registerTimer) {
        const steps = buildMaxFinderSteps([14, 29, 18, 42, 35]);
        container.innerHTML =
          '<div class="demo-arena" id="demoArena"></div>' +
          '<div class="demo-caption" id="demoCaption"></div>';

        const arenaEl = container.querySelector('#demoArena');
        const capEl = container.querySelector('#demoCaption');

        let idx = 0;
        const renderStep = () => {
          const st = steps[idx];
          arenaEl.innerHTML = st.array
            .map((val, pos) => {
              const isChamp = pos === st.champIdx;
              const isCur = pos === st.currentIdx;
              const cls = ['demo-arena-card'];
              if (isChamp) cls.push('is-champ');
              if (isCur) cls.push('is-challenger');
              return (
                `<div class="${cls.join(' ')}">` +
                `  <span class="demo-crown">${isChamp ? '👑 擂主' : `a[${pos}]`}</span>` +
                `  <strong>${val}</strong>` +
                '</div>'
              );
            })
            .join('');
          capEl.textContent = st.caption;

          idx++;
          if (idx < steps.length) {
            const t = setTimeout(renderStep, 900);
            registerTimer(t, false);
          }
        };
        renderStep();
      }
    },

    fibonacci_seq: {
      title: '🐰 斐波那契数列递推动画（f[i] = f[i-1] + f[i-2]）',
      play(container, registerTimer) {
        const steps = buildFibonacciSteps(7);
        container.innerHTML =
          '<div class="demo-fib-row" id="demoFibRow"></div>' +
          '<div class="demo-caption" id="demoCaption"></div>';

        const rowEl = container.querySelector('#demoFibRow');
        const capEl = container.querySelector('#demoCaption');

        let idx = 0;
        const renderStep = () => {
          const st = steps[idx];
          rowEl.innerHTML = st.seq
            .map((val, pos) => {
              const cls = ['demo-fib-cell'];
              if (st.sources.includes(pos)) cls.push('is-source');
              if (pos === st.newest) cls.push('is-newest');
              return `<div class="${cls.join(' ')}"><span class="demo-fib-idx">f[${pos + 1}]</span><strong>${val}</strong></div>`;
            })
            .join('');
          capEl.textContent = st.caption;

          idx++;
          if (idx < steps.length) {
            const t = setTimeout(renderStep, 820);
            registerTimer(t, false);
          }
        };
        renderStep();
      }
    }
  };

  class DemoPlayer {
    constructor(containerEl) {
      this.container = containerEl;
      this.timers = [];
      this.currentDemoId = null;
    }

    stop() {
      this.timers.forEach((item) => {
        if (item.isInterval) clearInterval(item.id);
        else clearTimeout(item.id);
      });
      this.timers = [];
    }

    play(demoId) {
      this.stop();
      this.currentDemoId = demoId;
      const spec = DEMO_REGISTRY[demoId];
      if (!spec || !this.container) return false;
      spec.play(this.container, (id, isInterval) => {
        this.timers.push({ id, isInterval });
      });
      return true;
    }

    replay() {
      if (this.currentDemoId) {
        return this.play(this.currentDemoId);
      }
      return false;
    }
  }

  function getDemoMeta(demoId) {
    return DEMO_REGISTRY[demoId] ? { id: demoId, title: DEMO_REGISTRY[demoId].title } : null;
  }

  return {
    DEMO_REGISTRY,
    DemoPlayer,
    getDemoMeta,
    buildBubbleSortSteps,
    buildFactorialSteps,
    buildMaxFinderSteps,
    buildFibonacciSteps
  };
});
