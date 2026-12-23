// Motion timings shared by every animated component. The CSS side is in index.css
// (--ease-out, --ease-drawer) and in the button press feedback.
// MotionConfig in main.jsx turns movement into a plain fade when less motion is asked for.
export const easeOut = [0.23, 1, 0.32, 1]

export const settle = { type: 'spring', bounce: 0, duration: 0.35 } // default movement
export const flip = { type: 'spring', bounce: 0.12, duration: 0.5 } // card flip
export const throwOut = { type: 'spring', bounce: 0, duration: 0.4 } // a card leaving the desk; keeps the finger's speed
export const ink = { duration: 0.9, ease: [0.65, 0, 0.35, 1] } // the drawn stroke: a pen starts and lands gently
