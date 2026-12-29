import corners from './corners.json' with { type: 'json' };

/* Where a sign, a label or a title stands in one of our 3D pictures. Blender gave the four corners (corners.json, as parts of the
   picture's width and height). This turns them into the CSS matrix that lays a flat box of `w` × `h` exactly onto that place, on a
   sheet of 1600 × 900. The script only scales the sheet to the size of the picture. */
export const SHEET = [1600, 900];
/** `more` makes the box a little larger than the place, to cover its edge. */
export function onto(name, w, h, more = 0) {
  const mid = [0, 1].map(k => corners[name].reduce((sum, p) => sum + p[k] / 4, 0));
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = corners[name].map(p => p.map((v, k) => (mid[k] + (v - mid[k]) * (1 + more)) * SHEET[k]));
  const dx1 = x1 - x2, dx2 = x3 - x2, dx3 = x0 - x1 + x2 - x3, dy1 = y1 - y2, dy2 = y3 - y2, dy3 = y0 - y1 + y2 - y3, k = dx1 * dy2 - dx2 * dy1;
  const g = (dx3 * dy2 - dx2 * dy3) / k, i = (dx1 * dy3 - dx3 * dy1) / k;
  const a = x1 - x0 + g * x1, b = x3 - x0 + i * x3, d = y1 - y0 + g * y1, e = y3 - y0 + i * y3;
  const m = [a / w, d / w, 0, g / w, b / h, e / h, 0, i / h, 0, 0, 1, 0, x0, y0, 0, 1].map(n => +n.toPrecision(7));
  return `width:${w}px;height:${h}px;transform:matrix3d(${m.join(',')})`;
}
