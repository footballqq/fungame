/**
 * C++ Typing Tutor - 美式 ANSI QWERTY 键盘映射与十指分工引擎
 * 严格遵循标准十指盲打规范与异手 Shift 配合规则
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  root.CppTyping = root.CppTyping || {};
  root.CppTyping.KeyboardMap = api;
})(typeof window !== 'undefined' ? window : globalThis, function () {
  'use strict';

  const FINGERS = {
    L_PINKY: { id: 'L_PINKY', hand: 'left', label: '左手小指', short: '左小指', colorVar: '--finger-l-pinky' },
    L_RING: { id: 'L_RING', hand: 'left', label: '左手无名指', short: '左无名', colorVar: '--finger-l-ring' },
    L_MIDDLE: { id: 'L_MIDDLE', hand: 'left', label: '左手中指', short: '左中指', colorVar: '--finger-l-middle' },
    L_INDEX: { id: 'L_INDEX', hand: 'left', label: '左手食指', short: '左食指', colorVar: '--finger-l-index' },
    L_THUMB: { id: 'L_THUMB', hand: 'left', label: '左手大拇指', short: '左拇指', colorVar: '--finger-thumb' },
    R_THUMB: { id: 'R_THUMB', hand: 'right', label: '右手大拇指', short: '右拇指', colorVar: '--finger-thumb' },
    R_INDEX: { id: 'R_INDEX', hand: 'right', label: '右手食指', short: '右食指', colorVar: '--finger-r-index' },
    R_MIDDLE: { id: 'R_MIDDLE', hand: 'right', label: '右手中指', short: '右中指', colorVar: '--finger-r-middle' },
    R_RING: { id: 'R_RING', hand: 'right', label: '右手无名指', short: '右无名', colorVar: '--finger-r-ring' },
    R_PINKY: { id: 'R_PINKY', hand: 'right', label: '右手小指', short: '右小指', colorVar: '--finger-r-pinky' },
    THUMB: { id: 'THUMB', hand: 'both', label: '大拇指', short: '拇指', colorVar: '--finger-thumb' }
  };

  /**
   * 标准美式 ANSI QWERTY 键盘布局（5行）
   * 每个键定义：code(KeyboardEvent.code), base(主字符), shift(上档字符), label(显示标签), finger(手指ID), width(相对宽度)
   */
  const KEYBOARD_ROWS = [
    [
      { code: 'Backquote', base: '`', shift: '~', finger: 'L_PINKY', width: 1 },
      { code: 'Digit1', base: '1', shift: '!', finger: 'L_PINKY', width: 1 },
      { code: 'Digit2', base: '2', shift: '@', finger: 'L_RING', width: 1 },
      { code: 'Digit3', base: '3', shift: '#', finger: 'L_MIDDLE', width: 1 },
      { code: 'Digit4', base: '4', shift: '$', finger: 'L_INDEX', width: 1 },
      { code: 'Digit5', base: '5', shift: '%', finger: 'L_INDEX', width: 1 },
      { code: 'Digit6', base: '6', shift: '^', finger: 'R_INDEX', width: 1 },
      { code: 'Digit7', base: '7', shift: '&', finger: 'R_INDEX', width: 1 },
      { code: 'Digit8', base: '8', shift: '*', finger: 'R_MIDDLE', width: 1 },
      { code: 'Digit9', base: '9', shift: '(', finger: 'R_RING', width: 1 },
      { code: 'Digit0', base: '0', shift: ')', finger: 'R_PINKY', width: 1 },
      { code: 'Minus', base: '-', shift: '_', finger: 'R_PINKY', width: 1 },
      { code: 'Equal', base: '=', shift: '+', finger: 'R_PINKY', width: 1 },
      { code: 'Backspace', label: '⌫ 退格', finger: 'R_PINKY', width: 2, isSpecial: true }
    ],
    [
      { code: 'Tab', label: 'Tab ⇥', base: '\t', finger: 'L_PINKY', width: 1.5, isSpecial: true },
      { code: 'KeyQ', base: 'q', shift: 'Q', finger: 'L_PINKY', width: 1 },
      { code: 'KeyW', base: 'w', shift: 'W', finger: 'L_RING', width: 1 },
      { code: 'KeyE', base: 'e', shift: 'E', finger: 'L_MIDDLE', width: 1 },
      { code: 'KeyR', base: 'r', shift: 'R', finger: 'L_INDEX', width: 1 },
      { code: 'KeyT', base: 't', shift: 'T', finger: 'L_INDEX', width: 1 },
      { code: 'KeyY', base: 'y', shift: 'Y', finger: 'R_INDEX', width: 1 },
      { code: 'KeyU', base: 'u', shift: 'U', finger: 'R_INDEX', width: 1 },
      { code: 'KeyI', base: 'i', shift: 'I', finger: 'R_MIDDLE', width: 1 },
      { code: 'KeyO', base: 'o', shift: 'O', finger: 'R_RING', width: 1 },
      { code: 'KeyP', base: 'p', shift: 'P', finger: 'R_PINKY', width: 1 },
      { code: 'BracketLeft', base: '[', shift: '{', finger: 'R_PINKY', width: 1 },
      { code: 'BracketRight', base: ']', shift: '}', finger: 'R_PINKY', width: 1 },
      { code: 'Backslash', base: '\\', shift: '|', finger: 'R_PINKY', width: 1.5 }
    ],
    [
      { code: 'CapsLock', label: 'Caps', finger: 'L_PINKY', width: 1.75, isSpecial: true },
      { code: 'KeyA', base: 'a', shift: 'A', finger: 'L_PINKY', width: 1, homeRow: true },
      { code: 'KeyS', base: 's', shift: 'S', finger: 'L_RING', width: 1, homeRow: true },
      { code: 'KeyD', base: 'd', shift: 'D', finger: 'L_MIDDLE', width: 1, homeRow: true },
      { code: 'KeyF', base: 'f', shift: 'F', finger: 'L_INDEX', width: 1, homeRow: true, bump: true },
      { code: 'KeyG', base: 'g', shift: 'G', finger: 'L_INDEX', width: 1 },
      { code: 'KeyH', base: 'h', shift: 'H', finger: 'R_INDEX', width: 1 },
      { code: 'KeyJ', base: 'j', shift: 'J', finger: 'R_INDEX', width: 1, homeRow: true, bump: true },
      { code: 'KeyK', base: 'k', shift: 'K', finger: 'R_MIDDLE', width: 1, homeRow: true },
      { code: 'KeyL', base: 'l', shift: 'L', finger: 'R_RING', width: 1, homeRow: true },
      { code: 'Semicolon', base: ';', shift: ':', finger: 'R_PINKY', width: 1, homeRow: true },
      { code: 'Quote', base: "'", shift: '"', finger: 'R_PINKY', width: 1 },
      { code: 'Enter', label: 'Enter ↵', base: '\n', finger: 'R_PINKY', width: 2.25, isSpecial: true }
    ],
    [
      { code: 'ShiftLeft', label: '⇧ 左 Shift', finger: 'L_PINKY', width: 2.25, isSpecial: true, isShift: true },
      { code: 'KeyZ', base: 'z', shift: 'Z', finger: 'L_PINKY', width: 1 },
      { code: 'KeyX', base: 'x', shift: 'X', finger: 'L_RING', width: 1 },
      { code: 'KeyC', base: 'c', shift: 'C', finger: 'L_MIDDLE', width: 1 },
      { code: 'KeyV', base: 'v', shift: 'V', finger: 'L_INDEX', width: 1 },
      { code: 'KeyB', base: 'b', shift: 'B', finger: 'L_INDEX', width: 1 },
      { code: 'KeyN', base: 'n', shift: 'N', finger: 'R_INDEX', width: 1 },
      { code: 'KeyM', base: 'm', shift: 'M', finger: 'R_INDEX', width: 1 },
      { code: 'Comma', base: ',', shift: '<', finger: 'R_MIDDLE', width: 1 },
      { code: 'Period', base: '.', shift: '>', finger: 'R_RING', width: 1 },
      { code: 'Slash', base: '/', shift: '?', finger: 'R_PINKY', width: 1 },
      { code: 'ShiftRight', label: '右 Shift ⇧', finger: 'R_PINKY', width: 2.75, isSpecial: true, isShift: true }
    ],
    [
      { code: 'Space', label: 'Space 空格', base: ' ', finger: 'THUMB', width: 6.5, isSpecial: true, isSpace: true }
    ]
  ];

  // C++ 常见特殊符号集合（用于符号准确率专项统计）
  const CPP_SYMBOLS = new Set([
    ';', '{', '}', '(', ')', '[', ']', '<', '>', '"', "'",
    '#', '+', '=', '*', '/', '&', '!', '%', ':', '-', '_',
    ',', '.', '\\', '|', '^', '~', '?', '$'
  ]);

  // 建立字符 -> 按键信息的快速索引表
  const CHAR_MAP = Object.create(null);
  const CODE_MAP = Object.create(null);

  KEYBOARD_ROWS.forEach((row) => {
    row.forEach((keyDef) => {
      CODE_MAP[keyDef.code] = keyDef;
      const fingerInfo = FINGERS[keyDef.finger];

      if (keyDef.base !== undefined) {
        CHAR_MAP[keyDef.base] = {
          char: keyDef.base,
          code: keyDef.code,
          baseKey: keyDef.base,
          keyLabel: keyDef.label || keyDef.base.toUpperCase(),
          needShift: false,
          shiftCode: null,
          shiftFinger: null,
          shiftLabel: null,
          finger: keyDef.finger,
          fingerInfo: fingerInfo,
          hand: fingerInfo.hand,
          isSymbol: CPP_SYMBOLS.has(keyDef.base)
        };
      }

      if (keyDef.shift !== undefined) {
        // 标准异手 Shift 规则：左手按键配右 Shift（右小指），右手按键配左 Shift（左小指）
        const useLeftShift = fingerInfo.hand === 'right';
        const shiftCode = useLeftShift ? 'ShiftLeft' : 'ShiftRight';
        const shiftFinger = useLeftShift ? 'L_PINKY' : 'R_PINKY';
        const shiftLabel = useLeftShift ? '左 Shift' : '右 Shift';

        CHAR_MAP[keyDef.shift] = {
          char: keyDef.shift,
          code: keyDef.code,
          baseKey: keyDef.base,
          keyLabel: keyDef.base,
          needShift: true,
          shiftCode: shiftCode,
          shiftFinger: shiftFinger,
          shiftFingerInfo: FINGERS[shiftFinger],
          shiftLabel: shiftLabel,
          finger: keyDef.finger,
          fingerInfo: fingerInfo,
          hand: fingerInfo.hand,
          isSymbol: CPP_SYMBOLS.has(keyDef.shift)
        };
      }
    });
  });

  function getCharInfo(ch) {
    if (ch === '\r') ch = '\n';
    return CHAR_MAP[ch] || null;
  }

  function getKeyByCode(code) {
    return CODE_MAP[code] || null;
  }

  function isCppSymbol(ch) {
    return CPP_SYMBOLS.has(ch);
  }

  function formatDisplayChar(ch) {
    if (ch === ' ') return '空格 (Space)';
    if (ch === '\n') return '回车 (Enter ↵)';
    if (ch === '\t') return 'Tab';
    return ch;
  }

  /**
   * 生成面向少儿的友好按键与指法引导文本
   */
  function getGuidance(ch) {
    const info = getCharInfo(ch);
    if (!info) {
      return {
        comboText: formatDisplayChar(ch),
        fingerText: '请按对应按键',
        errorHint: `请核对目标字符「${formatDisplayChar(ch)}」`
      };
    }

    if (ch === ' ') {
      return {
        comboText: 'Space 空格键',
        fingerText: '用任意一只手的大拇指轻敲空格键',
        errorHint: '这里需要按一下空格键（大拇指）。'
      };
    }

    if (ch === '\n') {
      return {
        comboText: 'Enter 回车键',
        fingerText: '用右手小指按 Enter 换行',
        errorHint: '这一行写完啦，用右手小指按 Enter 键换行！'
      };
    }

    if (info.needShift) {
      const baseShown = info.baseKey === ' ' ? '空格' : info.baseKey.toUpperCase();
      const rawBase = /^[a-z]$/.test(info.baseKey) ? info.baseKey.toUpperCase() : info.baseKey;
      return {
        comboText: `${info.shiftLabel} + ${rawBase}`,
        fingerText: `${info.shiftFingerInfo.label}按住 ${info.shiftLabel}，${info.fingerInfo.label}按 ${rawBase}`,
        errorHint: `「${ch}」需要${info.shiftFingerInfo.label}先按住 ${info.shiftLabel}，再用${info.fingerInfo.label}按 ${baseShown} 键。`
      };
    }

    const displayKey = /^[a-z]$/.test(info.baseKey) ? info.baseKey.toUpperCase() : info.baseKey;
    return {
      comboText: `${displayKey} 键`,
      fingerText: `用${info.fingerInfo.label}按 ${displayKey}`,
      errorHint: `「${ch}」不用按 Shift，直接用${info.fingerInfo.label}按 ${displayKey} 键哦。`
    };
  }

  /**
   * 根据薄弱字符生成针对性建议
   */
  function getWeakKeyAdvice(ch) {
    const info = getCharInfo(ch);
    if (!info) return '多练习几次就能记住';
    if (info.needShift) {
      return `加强 ${info.shiftLabel} + ${info.baseKey}（${info.fingerInfo.short}配合）`;
    }
    if (ch === ' ') return '注意单词和符号间的空格节奏';
    if (ch === '\n') return '注意行尾用右手小指按 Enter 换行';
    return `加强${info.fingerInfo.label}对 ${info.baseKey} 键的记忆`;
  }

  return {
    FINGERS,
    KEYBOARD_ROWS,
    CPP_SYMBOLS,
    getCharInfo,
    getKeyByCode,
    isCppSymbol,
    formatDisplayChar,
    getGuidance,
    getWeakKeyAdvice
  };
});
