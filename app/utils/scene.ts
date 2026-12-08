/**
 * State the flat picture and the 3D record share every frame, outside
 * React so it never causes a render: how far the staff has turned into a
 * record, how far the record has tilted, and whether the 3D record is ready
 * to take over from the flat one.
 */
export const scene = {
  morph: 0,
  tilt: 0,
  ready: false
};

/* Where the record sits on screen, in units of the screen height from its middle */
export function placement(aspect: number) {
  return aspect > 1.2
    ? { cx: Math.min(0.45, aspect * 0.18), cy: 0, scale: 1 }
    : { cx: 0, cy: -0.18, scale: Math.min(1, aspect / 0.95) };
}

/* The 3D record takes over in the last part of the turn into a record */
export function handover(morph: number) {
  const t = Math.min(1, Math.max(0, (morph - 0.8) / 0.2));
  return t * t * (3 - 2 * t);
}
