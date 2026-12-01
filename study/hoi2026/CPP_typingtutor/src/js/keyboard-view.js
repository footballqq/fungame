/**
 * C++ Typing Tutor - 美式 ANSI QWERTY 虚拟键盘视图组件（含半透明双手十指叠层）
 * 支持三档提示模式：full(完整提示：键位+双手叠层+Shift) / simple(简化提示：仅键位+Shift) / blind(盲打模式)
 */
(function (root, factory) {
  const api = factory(root.CppTyping && root.CppTyping.KeyboardMap);
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  root.CppTyping = root.CppTyping || {};
  root.CppTyping.KeyboardView = api;
})(typeof window !== 'undefined' ? window : globalThis, function (KeyboardMap) {
  'use strict';

  /**
   * 构建覆盖在虚拟键盘上的半透明双手 SVG（指尖精准对齐 A S D F / J K L ; 与 Space）
   */
  function createHandsOverlaySvg() {
    return (
      '<svg class="hands-svg" viewBox="0 0 900 340" preserveAspectRatio="xMidYMax meet" aria-hidden="true">' +
      '  <!-- 左手手掌 -->' +
      '  <path class="hand-palm" d="M 142 340 L 132 252 C 128 232 146 218 168 216 L 306 212 C 330 212 342 228 342 252 L 332 290 C 322 316 300 330 286 340 Z" />' +
      '  <!-- 左手五指（红小指、橙无名指、黄中指、绿食指、蓝大拇指） -->' +
      '  <g>' +
      '    <path class="svg-finger" data-finger="L_PINKY" d="M 129 240 L 123 176 C 122 158 152 156 155 174 L 164 234 Z" />' +
      '    <circle class="finger-tip-dot" data-tip="L_PINKY" cx="139" cy="173" r="5" />' +
      '    <text class="finger-shift-tag" data-shift-tag="L_PINKY" x="140" y="206">⇧</text>' +
      '  </g>' +
      '  <g>' +
      '    <path class="svg-finger" data-finger="L_RING" d="M 172 228 L 179 156 C 181 138 213 139 213 158 L 210 226 Z" />' +
      '    <circle class="finger-tip-dot" data-tip="L_RING" cx="196" cy="156" r="5" />' +
      '  </g>' +
      '  <g>' +
      '    <path class="svg-finger" data-finger="L_MIDDLE" d="M 222 224 L 234 148 C 237 130 270 132 269 152 L 260 224 Z" />' +
      '    <circle class="finger-tip-dot" data-tip="L_MIDDLE" cx="252" cy="148" r="5" />' +
      '  </g>' +
      '  <g>' +
      '    <path class="svg-finger" data-finger="L_INDEX" d="M 271 226 L 296 156 C 302 138 334 145 329 164 L 306 232 Z" />' +
      '    <circle class="finger-tip-dot" data-tip="L_INDEX" cx="313" cy="158" r="5" />' +
      '  </g>' +
      '  <g>' +
      '    <path class="svg-finger" data-finger="L_THUMB" d="M 314 298 L 358 242 C 370 228 394 244 382 260 L 340 318 Z" />' +
      '    <circle class="finger-tip-dot" data-tip="L_THUMB" cx="369" cy="250" r="5" />' +
      '  </g>' +
      '  <!-- 右手手掌 -->' +
      '  <path class="hand-palm" d="M 672 340 L 682 252 C 686 232 668 218 646 216 L 508 212 C 484 212 472 228 472 252 L 482 290 C 492 316 514 330 528 340 Z" />' +
      '  <!-- 右手五指（蓝大拇指、绿食指、黄中指、橙无名指、红小指） -->' +
      '  <g>' +
      '    <path class="svg-finger" data-finger="R_THUMB" d="M 500 298 L 456 242 C 444 228 420 244 432 260 L 474 318 Z" />' +
      '    <circle class="finger-tip-dot" data-tip="R_THUMB" cx="445" cy="250" r="5" />' +
      '  </g>' +
      '  <g>' +
      '    <path class="svg-finger" data-finger="R_INDEX" d="M 543 226 L 518 156 C 512 138 480 145 485 164 L 508 232 Z" />' +
      '    <circle class="finger-tip-dot" data-tip="R_INDEX" cx="501" cy="158" r="5" />' +
      '  </g>' +
      '  <g>' +
      '    <path class="svg-finger" data-finger="R_MIDDLE" d="M 592 224 L 580 148 C 577 130 544 132 545 152 L 554 224 Z" />' +
      '    <circle class="finger-tip-dot" data-tip="R_MIDDLE" cx="562" cy="148" r="5" />' +
      '  </g>' +
      '  <g>' +
      '    <path class="svg-finger" data-finger="R_RING" d="M 642 228 L 635 156 C 633 138 601 139 601 158 L 604 226 Z" />' +
      '    <circle class="finger-tip-dot" data-tip="R_RING" cx="618" cy="156" r="5" />' +
      '  </g>' +
      '  <g>' +
      '    <path class="svg-finger" data-finger="R_PINKY" d="M 685 240 L 691 176 C 692 158 662 156 659 174 L 650 234 Z" />' +
      '    <circle class="finger-tip-dot" data-tip="R_PINKY" cx="675" cy="173" r="5" />' +
      '    <text class="finger-shift-tag" data-shift-tag="R_PINKY" x="674" y="206">⇧</text>' +
      '  </g>' +
      '</svg>'
    );
  }

  class VirtualKeyboard {
    constructor(containerEl, onHintLevelChange) {
      this.container = containerEl;
      this.onHintLevelChange = onHintLevelChange;
      this.hintLevel = 'full';
      this.keyEls = Object.create(null);
      this.fingerEls = Object.create(null);
      this.tipDotEls = Object.create(null);
      this.shiftTagEls = Object.create(null);
      this.currentChar = null;
      this._build();
    }

    _build() {
      if (!this.container || !KeyboardMap) return;
      this.container.innerHTML = '';

      // 顶部提示与模式切换栏
      const guideBar = document.createElement('div');
      guideBar.className = 'keyboard-guide-bar';

      this.comboBanner = document.createElement('div');
      this.comboBanner.className = 'key-combo-banner';
      this.comboBanner.innerHTML =
        '<span class="target-char-badge" id="kbTargetBadge">-</span>' +
        '<div class="combo-detail">' +
        '  <span class="combo-keys-text" id="kbComboKeys">准备开始</span>' +
        '  <span class="combo-finger-text" id="kbComboFinger">看手势高亮直接敲击，不用低头找键</span>' +
        '</div>';

      const levelSwitch = document.createElement('div');
      levelSwitch.className = 'hint-level-switch';
      levelSwitch.setAttribute('role', 'group');
      levelSwitch.setAttribute('aria-label', '键盘提示等级');

      const levels = [
        { id: 'full', label: '完整提示' },
        { id: 'simple', label: '简化提示' },
        { id: 'blind', label: '盲打模式' }
      ];
      this.levelButtons = {};
      levels.forEach((lv) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'hint-level-btn';
        btn.textContent = lv.label;
        btn.dataset.level = lv.id;
        btn.addEventListener('click', () => {
          this.setHintLevel(lv.id);
          if (typeof this.onHintLevelChange === 'function') {
            this.onHintLevelChange(lv.id);
          }
        });
        this.levelButtons[lv.id] = btn;
        levelSwitch.appendChild(btn);
      });

      guideBar.appendChild(this.comboBanner);
      guideBar.appendChild(levelSwitch);
      this.container.appendChild(guideBar);

      // 键盘舞台（底层键盘网格 + 顶层半透明双手 SVG）
      this.kbStage = document.createElement('div');
      this.kbStage.className = 'kb-stage';

      this.rowsWrap = document.createElement('div');
      this.rowsWrap.className = 'kb-rows show-fingers';

      KeyboardMap.KEYBOARD_ROWS.forEach((row) => {
        const rowEl = document.createElement('div');
        rowEl.className = 'kb-row';

        row.forEach((keyDef) => {
          const keyEl = document.createElement('div');
          keyEl.className = 'kb-key';
          if (keyDef.isSpecial) keyEl.classList.add('is-special');
          if (keyDef.homeRow) keyEl.classList.add('is-home-row');
          if (keyDef.isSpace) keyEl.classList.add('is-space-key');
          if (keyDef.bump) keyEl.classList.add('has-bump');
          keyEl.style.flex = String(keyDef.width || 1);
          keyEl.dataset.code = keyDef.code;

          const fingerInfo = KeyboardMap.FINGERS[keyDef.finger];
          if (fingerInfo) {
            keyEl.style.setProperty('--key-finger-color', `var(${fingerInfo.colorVar})`);
          }

          if (keyDef.isSpecial) {
            keyEl.textContent = keyDef.label || keyDef.code;
          } else {
            const isLetter = keyDef.base && /^[a-z]$/.test(keyDef.base);
            if (isLetter) {
              const baseEl = document.createElement('span');
              baseEl.className = 'kb-key-base';
              baseEl.textContent = keyDef.base.toUpperCase();
              keyEl.appendChild(baseEl);
            } else {
              const shiftEl = document.createElement('span');
              shiftEl.className = 'kb-key-shift';
              shiftEl.textContent = keyDef.shift || '';
              const baseEl = document.createElement('span');
              baseEl.className = 'kb-key-base';
              baseEl.textContent = keyDef.base || '';
              keyEl.appendChild(shiftEl);
              keyEl.appendChild(baseEl);
            }
          }

          this.keyEls[keyDef.code] = keyEl;
          rowEl.appendChild(keyEl);
        });

        this.rowsWrap.appendChild(rowEl);
      });

      this.handsOverlay = document.createElement('div');
      this.handsOverlay.className = 'hands-overlay';
      this.handsOverlay.innerHTML = createHandsOverlaySvg();

      this.kbStage.appendChild(this.rowsWrap);
      this.kbStage.appendChild(this.handsOverlay);
      this.container.appendChild(this.kbStage);

      // 缓存 SVG 中的十根手指、指尖亮点与 Shift 标记
      this.handsOverlay.querySelectorAll('[data-finger]').forEach((el) => {
        this.fingerEls[el.dataset.finger] = el;
      });
      this.handsOverlay.querySelectorAll('[data-tip]').forEach((el) => {
        this.tipDotEls[el.dataset.tip] = el;
      });
      this.handsOverlay.querySelectorAll('[data-shift-tag]').forEach((el) => {
        this.shiftTagEls[el.dataset.shiftTag] = el;
      });

      // 极简 5 色手指图例（和参考图一致）
      this.colorLegend = document.createElement('div');
      this.colorLegend.className = 'color-legend';
      this.colorLegend.innerHTML =
        '<span class="legend-item"><i class="legend-swatch" style="background:var(--finger-l-pinky)"></i>小指</span>' +
        '<span class="legend-item"><i class="legend-swatch" style="background:var(--finger-l-ring)"></i>无名指</span>' +
        '<span class="legend-item"><i class="legend-swatch" style="background:var(--finger-l-middle)"></i>中指</span>' +
        '<span class="legend-item"><i class="legend-swatch" style="background:var(--finger-l-index)"></i>食指</span>' +
        '<span class="legend-item"><i class="legend-swatch" style="background:var(--finger-thumb)"></i>大拇指</span>' +
        '<span class="legend-item"><i class="legend-swatch" style="background:var(--accent-purple)"></i>Shift 配合小指</span>';
      this.container.appendChild(this.colorLegend);

      // 盲打模式占位提示
      this.blindPlaceholder = document.createElement('div');
      this.blindPlaceholder.className = 'blind-mode-placeholder hidden';
      this.blindPlaceholder.textContent = '🙈 盲打模式已开启：不显示虚拟键盘与手势提示，相信你的手指肌肉记忆！';
      this.container.appendChild(this.blindPlaceholder);

      this.badgeEl = this.container.querySelector('#kbTargetBadge');
      this.comboKeysEl = this.container.querySelector('#kbComboKeys');
      this.comboFingerEl = this.container.querySelector('#kbComboFinger');

      this.setHintLevel(this.hintLevel);
    }

    setHintLevel(level) {
      this.hintLevel = level === 'simple' || level === 'blind' ? level : 'full';
      Object.keys(this.levelButtons).forEach((id) => {
        this.levelButtons[id].classList.toggle('active', id === this.hintLevel);
      });

      const isBlind = this.hintLevel === 'blind';
      const isFull = this.hintLevel === 'full';

      this.kbStage.classList.toggle('hidden', isBlind);
      this.kbStage.classList.toggle('no-hands', !isFull);
      this.rowsWrap.classList.toggle('show-fingers', isFull);
      this.handsOverlay.classList.toggle('hidden', !isFull);
      this.colorLegend.classList.toggle('hidden', !isFull);
      this.comboBanner.classList.toggle('hidden', isBlind);
      this.blindPlaceholder.classList.toggle('hidden', !isBlind);

      this.highlightChar(this.currentChar);
    }

    clearHighlights() {
      Object.keys(this.keyEls).forEach((code) => {
        this.keyEls[code].classList.remove('is-target', 'is-target-shift', 'need-shift-char');
      });
      Object.keys(this.fingerEls).forEach((fid) => {
        this.fingerEls[fid].classList.remove('active-primary', 'active-shift');
      });
      Object.keys(this.tipDotEls).forEach((fid) => {
        this.tipDotEls[fid].classList.remove('is-active');
      });
      Object.keys(this.shiftTagEls).forEach((fid) => {
        this.shiftTagEls[fid].classList.remove('is-active');
      });
    }

    _activatePrimaryFinger(fid) {
      if (this.fingerEls[fid]) this.fingerEls[fid].classList.add('active-primary');
      if (this.tipDotEls[fid]) this.tipDotEls[fid].classList.add('is-active');
    }

    highlightChar(ch) {
      this.currentChar = ch;
      this.clearHighlights();

      if (ch === null || ch === undefined) {
        if (this.badgeEl) this.badgeEl.textContent = '✓';
        if (this.comboKeysEl) this.comboKeysEl.textContent = '本关完成';
        if (this.comboFingerEl) this.comboFingerEl.textContent = '干得漂亮！';
        return;
      }

      const info = KeyboardMap.getCharInfo(ch);
      const guide = KeyboardMap.getGuidance(ch);

      if (this.badgeEl) {
        this.badgeEl.textContent = ch === ' ' ? 'Space' : (ch === '\n' ? 'Enter ↵' : ch);
      }
      if (this.comboKeysEl) {
        this.comboKeysEl.textContent = guide.comboText;
      }
      if (this.comboFingerEl) {
        this.comboFingerEl.textContent = this.hintLevel === 'full' ? guide.fingerText : '观察高亮键位并保持盲打姿势';
      }

      if (this.hintLevel === 'blind' || !info) return;

      // 高亮主键
      const mainKeyEl = this.keyEls[info.code];
      if (mainKeyEl) {
        mainKeyEl.classList.add('is-target');
        if (info.needShift) {
          mainKeyEl.classList.add('need-shift-char');
        }
      }

      // 需要 Shift 时同步高亮对应的左/右 Shift
      if (info.needShift && info.shiftCode && this.keyEls[info.shiftCode]) {
        this.keyEls[info.shiftCode].classList.add('is-target-shift');
      }

      // 完整提示模式下，在键盘上方的半透明双手上直接点亮对应手指
      if (this.hintLevel === 'full') {
        if (info.finger === 'THUMB') {
          this._activatePrimaryFinger('L_THUMB');
          this._activatePrimaryFinger('R_THUMB');
        } else {
          this._activatePrimaryFinger(info.finger);
        }

        if (info.needShift && info.shiftFinger && this.fingerEls[info.shiftFinger]) {
          this.fingerEls[info.shiftFinger].classList.add('active-shift');
          if (this.shiftTagEls[info.shiftFinger]) {
            this.shiftTagEls[info.shiftFinger].classList.add('is-active');
          }
        }
      }
    }

    flashPhysicalKey(code, isWrong) {
      const el = this.keyEls[code];
      if (!el) return;
      el.classList.add('is-pressed');
      if (isWrong) el.classList.add('is-wrong-flash');
      setTimeout(() => {
        el.classList.remove('is-pressed', 'is-wrong-flash');
      }, 160);
    }
  }

  return { VirtualKeyboard, createHandsOverlaySvg };
});
