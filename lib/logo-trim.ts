/**
 * Crops away the empty margin round a logo, so it fills its space on the
 * invoice. The logo itself, background colour included, is left untouched.
 * The mobile app has the same file at src/lib/logo-trim.ts; keep the two in step.
 *
 * The margin is whatever matches the image's edges when those are transparent
 * or white. A coloured edge is taken to be part of the logo (a badge or box),
 * so it is kept, as are photos and other images without a flat edge.
 */

type Pixels = { data: Uint8Array | Uint8ClampedArray; width: number; height: number };

/** Colour distance (0–441) still counted as margin; JPEG noise sits well below it. */
const MARGIN = 40;
/** Lowest channel value an edge colour can have and still count as white. */
const WHITE = 225;
/** Room kept round the logo, as a share of its longer side. */
const PADDING = 0.03;

export function trimLogo({ data, width, height }: Pixels): Pixels | null {
  const edge: number[] = [];
  for (let x = 0; x < width; x++) edge.push(x, (height - 1) * width + x);
  for (let y = 1; y < height - 1; y++) edge.push(y * width, y * width + width - 1);

  let isMargin: (i: number) => boolean;
  const clearEdges = edge.filter((p) => data[p * 4 + 3] < 128).length;
  if (clearEdges > edge.length / 2) {
    isMargin = (i) => data[i + 3] <= 8;
  } else {
    // The margin is the most common edge colour, if most of the edge is that colour and it is white.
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
    if (Math.min(...bg) < WHITE) return null;
    isMargin = (i) =>
      data[i + 3] <= 8 || Math.hypot(data[i] - bg[0], data[i + 1] - bg[1], data[i + 2] - bg[2]) <= MARGIN;
  }

  let top = height;
  let bottom = -1;
  let left = width;
  let right = -1;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (!isMargin((y * width + x) * 4)) {
        if (y < top) top = y;
        if (y > bottom) bottom = y;
        if (x < left) left = x;
        if (x > right) right = x;
      }
    }
  }
  // Blank image: nothing to keep, so leave it.
  if (bottom < 0) return null;

  const pad = Math.round(Math.max(right - left, bottom - top) * PADDING);
  top = Math.max(0, top - pad);
  left = Math.max(0, left - pad);
  bottom = Math.min(height - 1, bottom + pad);
  right = Math.min(width - 1, right + pad);
  const w = right - left + 1;
  const h = bottom - top + 1;
  if (w === width && h === height) return null;

  const cropped = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) {
    const start = ((top + y) * width + left) * 4;
    cropped.set(data.subarray(start, start + w * 4), y * w * 4);
  }
  return { data: cropped, width: w, height: h };
}
