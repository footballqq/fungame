// Touch gamepad for phones.
// 1. Load in index.html with a script tag (crossorigin="anonymous") before the
//    game's scripts, from
//    https://www.gstatic.com/pillowfort/touch-gamepad/v1.js
// 2. Complete API below (shown only on touch devices; don't draw your own
//    on-screen controls). Call window.pillowfort?.gamepad?.setControls(...).

declare namespace pillowfort.gamepad {
  // Shows/updates controls on touch devices (safe to call per scene/frame).
  // Pass null to hide (menus, cutscenes, game over).
  function setControls(controls: Controls | null): void;
}

interface Controls {
  dpad?: true | 'arrows' | 'wasd'; // Arrow keys (default) or WASD
  a?: Button; // default key: 'Space' (2-btn right, or diamond right)
  b?: Button; // default key: 'Shift' (2-btn left,  or diamond bottom)
  x?: Button; // default key: 'X'     (diamond left;  enables diamond)
  y?: Button; // default key: 'Y'     (diamond top;   enables diamond)
  look?: (dx: number, dy: number) => void; // drag delta in px (movementX/Y)
  zoom?: true; // two-finger pinch sends mouse wheel events (deltaY ±100)
}

// label: short word or 1 emoji, max 8 chars (e.g. 'Jump', 'Hit').
// key:   'A'-'Z', '0'-'9', 'Space', 'Enter', 'Shift', 'ArrowUp'/etc.
type Button = true | string | {label: string; key: string};

// Control touches are consumed (never reach page/canvas listeners) and
// fire standard keydown/keyup events on the active element.
//
// Design notes:
// - Only add controls for actions players can't already tap/drag directly.
// - D-pad up/down can double as jump/crouch to save buttons.
// - Keep HUD out of the bottom-left and bottom-right corners.
