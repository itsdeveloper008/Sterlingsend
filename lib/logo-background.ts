/**
 * Makes a logo's flat background transparent, then trims the empty margins.
 * The mobile app has the same file at src/lib/logo-background.ts; keep the two in step.
 *
 * Only background connected to the image's edges is removed, so white shapes
 * inside the logo stay. Pixels near the cut fade out (and lose the background's
 * tint) so edges stay smooth. Logos that are already transparent, photos and
 * other images without a single flat background are left as they are.
 */

type Pixels = { data: Uint8Array | Uint8ClampedArray; width: number; height: number };

/** Colour distance (0–441) treated as background, and where the fade ends. */
const CLEAR = 30;
const FADE = 70;

export function removeLogoBackground({ data, width, height }: Pixels): Pixels | null {
  const edge: number[] = [];
  for (let x = 0; x < width; x++) edge.push(x, (height - 1) * width + x);
  for (let y = 1; y < height - 1; y++) edge.push(y * width, y * width + width - 1);

  // Already transparent round the edges: nothing to remove.
  const clearEdges = edge.filter((p) => data[p * 4 + 3] < 128).length;
  if (clearEdges > edge.length / 2) return null;

  // The background is the most common edge colour, if most of the edge is that colour.
  const buckets = new Map<number, number[]>();
  for (const p of edge) {
    const i = p * 4;
    if (data[i + 3] < 128) continue;
    const key = ((data[i] >> 4) << 8) | ((data[i + 1] >> 4) << 4) | (data[i + 2] >> 4);
    const list = buckets.get(key);
    if (list) list.push(p);
    else buckets.set(key, [p]);
  }
  let common: number[] = [];
  for (const list of buckets.values()) if (list.length > common.length) common = list;
  if (common.length < edge.length * 0.6) return null;
  const bg = [0, 1, 2].map((c) => common.reduce((sum, p) => sum + data[p * 4 + c], 0) / common.length);

  const out = new Uint8Array(data);
  const distance = (i: number) =>
    Math.hypot(out[i] - bg[0], out[i + 1] - bg[1], out[i + 2] - bg[2]);

  const seen = new Uint8Array(width * height);
  const queue = new Int32Array(width * height);
  let head = 0;
  let tail = 0;
  for (const p of edge) {
    if (!seen[p]) {
      seen[p] = 1;
      queue[tail++] = p;
    }
  }
  let cleared = 0;
  while (head < tail) {
    const p = queue[head++];
    const i = p * 4;
    const d = distance(i);
    if (d >= FADE) continue;
    if (d > CLEAR) {
      // Edge of the logo: partly see-through, with the background's colour taken out.
      const alpha = (d - CLEAR) / (FADE - CLEAR);
      for (let c = 0; c < 3; c++) {
        out[i + c] = Math.max(0, Math.min(255, Math.round((out[i + c] - bg[c] * (1 - alpha)) / alpha)));
      }
      out[i + 3] = Math.round(out[i + 3] * alpha);
      continue;
    }
    out[i + 3] = 0;
    cleared++;
    const x = p % width;
    const next = [x > 0 ? p - 1 : -1, x < width - 1 ? p + 1 : -1, p - width, p + width];
    for (const n of next) {
      if (n >= 0 && n < width * height && !seen[n]) {
        seen[n] = 1;
        queue[tail++] = n;
      }
    }
  }

  // Nothing left (the logo is the background's colour): keep the original.
  if (cleared > width * height * 0.97) return null;
  return trim({ data: out, width, height });
}

/** Crops away fully transparent rows and columns round the logo. */
function trim({ data, width, height }: Pixels): Pixels {
  let top = height;
  let bottom = -1;
  let left = width;
  let right = -1;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (data[(y * width + x) * 4 + 3] > 8) {
        if (y < top) top = y;
        if (y > bottom) bottom = y;
        if (x < left) left = x;
        if (x > right) right = x;
      }
    }
  }
  if (bottom < 0) return { data, width, height };
  const w = right - left + 1;
  const h = bottom - top + 1;
  const cropped = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) {
    const start = ((top + y) * width + left) * 4;
    cropped.set(data.subarray(start, start + w * 4), y * w * 4);
  }
  return { data: cropped, width: w, height: h };
}
