export type Bounds = { x: number; y: number; size: number };
export const DOT_RADIUS = 1.1;
export type Dot = {
  x: number;
  y: number;
  phase: number;
  period: number;
  peak: number;
  choice: number;
  selected: boolean;
  targetX: number;
  targetY: number;
  delay: number;
  bend: number;
};

export const hash = (index: number) => {
  let value = Math.imul(index ^ 0x9e3779b9, 0x85ebca6b);
  value = Math.imul(value ^ (value >>> 13), 0xc2b2ae35);
  return ((value ^ (value >>> 16)) >>> 0) / 4294967296;
};

export function avatarBounds(width: number, height: number): Bounds {
  if (width <= 600) {
    const size = Math.min(width * 0.88, height * 0.6, 560);
    return { x: (width - size) / 2, y: height * 0.35 - size / 2, size };
  }
  const size = Math.min(width * 0.36, height * 0.64, 560);
  return { x: width * 0.72 - size / 2, y: (height - size) / 2, size };
}

/** All dots inside move. Outside, participation fades continuously with distance. */
export function participation(x: number, y: number, bounds: Bounds, reach = bounds.size * 1.25): number {
  const dx = Math.max(bounds.x - x, 0, x - bounds.x - bounds.size);
  const dy = Math.max(bounds.y - y, 0, y - bounds.y - bounds.size);
  const distance = Math.hypot(dx, dy) / reach;
  const remaining = Math.max(0, 1 - distance);
  return remaining * remaining * (3 - 2 * remaining);
}

export function createDots(width: number, height: number, bounds: Bounds): Dot[] {
  const spacing = Math.max(width <= 600 ? 11 : 14, Math.sqrt(width * height / 14000));
  const dots: Dot[] = [];
  for (let y = spacing / 2, row = 0; y < height; y += spacing, row++) {
    for (let x = spacing / 2, col = 0; x < width; x += spacing, col++) {
      const seed = row * 4099 + col;
      dots.push({
        x, y,
        phase: hash(seed + 3) * Math.PI * 2,
        period: 2600 + hash(seed + 7) * 2800,
        peak: 0.25 + hash(seed + 11) * 0.19,
        choice: hash(seed + 19),
        selected: hash(seed + 19) < participation(x, y, bounds),
        targetX: x, targetY: y,
        delay: (1 - participation(x, y, bounds)) * 0.22,
        bend: (hash(seed + 23) - 0.5) * bounds.size * 0.12,
      });
    }
  }
  return dots;
}

/** Curved waves drift diagonally at 28 px/s, with crests 476 px apart. */
export function idlePulse(dot: Dot, time: number, sweep: boolean, viewportWidth: number, viewportHeight: number): number {
  if (!sweep) return (1 + Math.sin(time / dot.period * Math.PI * 2 + dot.phase)) / 2;
  const halfWidth = 120;
  const spacing = 476;
  const angle = Math.PI / 5, sine = Math.sin(angle), cosine = Math.cos(angle);
  const amplitude = Math.min(96, Math.max(48, Math.min(viewportWidth, viewportHeight) * 0.1));
  const wavelength = Math.max(600, Math.min(viewportWidth, viewportHeight) * 1.5);
  const along = dot.x * cosine + dot.y * sine;
  const across = -dot.x * sine + dot.y * cosine;
  const curve = amplitude * Math.sin(along / wavelength * Math.PI * 2);
  const center = (viewportHeight * cosine - viewportWidth * sine) / 2;
  const offset = across - curve - center - time * 0.028;
  const distance = Math.abs(((offset + spacing / 2) % spacing + spacing) % spacing - spacing / 2);
  if (distance >= halfWidth) return 0;
  return ((1 + Math.cos(distance / halfWidth * Math.PI)) / 2) ** 2;
}

/** Portrait twinkles take 10.4–21.6 seconds, retaining a short dim interval. */
export function portraitPulse(dot: Dot, time: number): number {
  const phase = (time / (dot.period * 4) + dot.phase / (Math.PI * 2)) % 1;
  const dip = Math.max(0, 1 - Math.abs(phase - 0.5) / 0.07);
  return 1 - (0.48 / 0.82) * dip * dip * (3 - 2 * dip);
}

export function dotPosition(dot: Dot, progress: number): { x: number; y: number; amount: number } {
  if (!dot.selected) return { x: dot.x, y: dot.y, amount: 0 };
  const t = Math.max(0, Math.min(1, (progress - dot.delay) / (1 - dot.delay)));
  const amount = t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
  const arc = Math.sin(Math.PI * amount) * dot.bend;
  return {
    x: dot.x + (dot.targetX - dot.x) * amount + arc * Math.cos(dot.phase),
    y: dot.y + (dot.targetY - dot.y) * amount + arc * Math.sin(dot.phase),
    amount,
  };
}

// The portrait uses a fixed CSS-pixel lattice regardless of particle supply.
export const PHOTO_SPACING = 3.2;
export const MAX_SAMPLE_SIZE = 512;
export type PhotoSample = { size: number; luminance: Float32Array; coverage: Float32Array };
export type PhotoDot = Dot & { darkOpacity: number; lightOpacity: number };
export type ContainRect = { size: number; x: number; y: number; width: number; height: number };

/** Fit any image aspect ratio centered inside a bounded square sampling canvas. */
export function containRect(naturalWidth: number, naturalHeight: number, maxSize = MAX_SAMPLE_SIZE): ContainRect {
  const safeWidth = Math.max(1, naturalWidth);
  const safeHeight = Math.max(1, naturalHeight);
  const scale = Math.min(maxSize / safeWidth, maxSize / safeHeight, 1);
  const width = Math.max(1, Math.round(safeWidth * scale));
  const height = Math.max(1, Math.round(safeHeight * scale));
  const size = Math.max(width, height);
  return {
    size,
    x: Math.floor((size - width) / 2),
    y: Math.floor((size - height) / 2),
    width,
    height,
  };
}

function rgbDistanceSq(r1: number, g1: number, b1: number, r2: number, g2: number, b2: number): number {
  const dr = r1 - r2;
  const dg = g1 - g2;
  const db = b1 - b2;
  return dr * dr + dg * dg + db * db;
}

/**
 * Automatically derive foreground coverage when no explicit mask image is supplied:
 * 1. Images with an alpha cutout keep their alpha channel directly.
 * 2. Opaque images with a uniform border backdrop have the border-connected backdrop removed.
 * 3. Full-bleed opaque scenes retain the full frame with softly feathered rounded edges.
 */
export function estimateCoverage(pixels: Uint8ClampedArray, size: number): Float32Array {
  const total = size * size;
  const coverage = new Float32Array(total);
  if (size <= 0) return coverage;

  let minX = size, minY = size, maxX = -1, maxY = -1;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (pixels[(y * size + x) * 4 + 3] > 0) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX < minX || maxY < minY) return coverage;

  const drawWidth = maxX - minX + 1;
  const drawHeight = maxY - minY + 1;
  const boxArea = drawWidth * drawHeight;

  let transparentInside = 0;
  let transparentPerimeter = 0;
  const perimeterIndices: number[] = [];

  for (let y = minY; y <= maxY; y++) {
    for (let x = minX; x <= maxX; x++) {
      const idx = y * size + x;
      const alpha = pixels[idx * 4 + 3];
      coverage[idx] = alpha / 255;
      if (alpha < 240) transparentInside++;
      if (x === minX || x === maxX || y === minY || y === maxY) {
        perimeterIndices.push(idx);
        if (alpha < 240) transparentPerimeter++;
      }
    }
  }

  // Case 1: Image already provides a transparent cutout via its alpha channel.
  if (
    transparentInside / boxArea >= 0.05 ||
    (perimeterIndices.length > 0 && transparentPerimeter / perimeterIndices.length >= 0.05)
  ) {
    return coverage;
  }

  // Case 2: Detect a uniform border backdrop using coarse 16-level RGB bins.
  const bins = new Map<number, number>();
  for (const idx of perimeterIndices) {
    const p = idx * 4;
    const br = pixels[p] >> 4;
    const bg = pixels[p + 1] >> 4;
    const bb = pixels[p + 2] >> 4;
    const key = (br << 8) | (bg << 4) | bb;
    bins.set(key, (bins.get(key) ?? 0) + 1);
  }

  let bestKey = 0;
  let bestCount = -1;
  for (const key of bins.keys()) {
    const br = (key >> 8) & 15;
    const bg = (key >> 4) & 15;
    const bb = key & 15;
    let count = 0;
    for (let dr = -1; dr <= 1; dr++) {
      const nr = br + dr;
      if (nr < 0 || nr > 15) continue;
      for (let dg = -1; dg <= 1; dg++) {
        const ng = bg + dg;
        if (ng < 0 || ng > 15) continue;
        for (let db = -1; db <= 1; db++) {
          const nb = bb + db;
          if (nb < 0 || nb > 15) continue;
          count += bins.get((nr << 8) | (ng << 4) | nb) ?? 0;
        }
      }
    }
    if (count > bestCount) {
      bestCount = count;
      bestKey = key;
    }
  }

  const centerR = ((bestKey >> 8) & 15) * 16 + 8;
  const centerG = ((bestKey >> 4) & 15) * 16 + 8;
  const centerB = (bestKey & 15) * 16 + 8;
  let sumR = 0, sumG = 0, sumB = 0, nearCount = 0;
  for (const idx of perimeterIndices) {
    const p = idx * 4;
    if (rgbDistanceSq(pixels[p], pixels[p + 1], pixels[p + 2], centerR, centerG, centerB) <= 36 * 36) {
      sumR += pixels[p];
      sumG += pixels[p + 1];
      sumB += pixels[p + 2];
      nearCount++;
    }
  }

  const bgR = nearCount > 0 ? sumR / nearCount : centerR;
  const bgG = nearCount > 0 ? sumG / nearCount : centerG;
  const bgB = nearCount > 0 ? sumB / nearCount : centerB;

  let borderMatches = 0;
  for (const idx of perimeterIndices) {
    const p = idx * 4;
    if (rgbDistanceSq(pixels[p], pixels[p + 1], pixels[p + 2], bgR, bgG, bgB) <= 36 * 36) {
      borderMatches++;
    }
  }
  const borderMatchRatio = perimeterIndices.length > 0 ? borderMatches / perimeterIndices.length : 0;

  const corners = [
    minY * size + minX,
    minY * size + maxX,
    maxY * size + minX,
    maxY * size + maxX,
  ];
  let cornerMatches = 0;
  for (const idx of corners) {
    const p = idx * 4;
    if (rgbDistanceSq(pixels[p], pixels[p + 1], pixels[p + 2], bgR, bgG, bgB) <= 44 * 44) {
      cornerMatches++;
    }
  }

  if (borderMatchRatio >= 0.28 && cornerMatches >= 2 && drawWidth >= 4 && drawHeight >= 4) {
    const bgMask = new Uint8Array(total);
    const queue = new Int32Array(boxArea);
    let head = 0;
    let tail = 0;

    for (const idx of perimeterIndices) {
      if (bgMask[idx]) continue;
      const p = idx * 4;
      if (rgbDistanceSq(pixels[p], pixels[p + 1], pixels[p + 2], bgR, bgG, bgB) <= 40 * 40) {
        bgMask[idx] = 1;
        queue[tail++] = idx;
      }
    }

    const floodBgSq = 46 * 46;
    const floodStepSq = 22 * 22;
    while (head < tail) {
      const idx = queue[head++];
      const x = idx % size;
      const y = (idx - x) / size;
      const p = idx * 4;
      const pr = pixels[p], pg = pixels[p + 1], pb = pixels[p + 2];

      const tryNeighbor = (nx: number, ny: number) => {
        const nIdx = ny * size + nx;
        if (bgMask[nIdx]) return;
        const np = nIdx * 4;
        const nr = pixels[np], ng = pixels[np + 1], nb = pixels[np + 2];
        if (
          rgbDistanceSq(nr, ng, nb, bgR, bgG, bgB) <= floodBgSq &&
          rgbDistanceSq(nr, ng, nb, pr, pg, pb) <= floodStepSq
        ) {
          bgMask[nIdx] = 1;
          queue[tail++] = nIdx;
        }
      };

      if (x > minX) tryNeighbor(x - 1, y);
      if (x < maxX) tryNeighbor(x + 1, y);
      if (y > minY) tryNeighbor(x, y - 1);
      if (y < maxY) tryNeighbor(x, y + 1);
    }

    const fgRatio = (boxArea - tail) / boxArea;
    if (fgRatio >= 0.08 && fgRatio <= 0.985) {
      for (let y = minY; y <= maxY; y++) {
        for (let x = minX; x <= maxX; x++) {
          const idx = y * size + x;
          if (bgMask[idx]) {
            coverage[idx] = 0;
            continue;
          }
          // Soften 1px anti-aliased fringes directly adjacent to the removed backdrop.
          const touchesBg =
            (x > minX && bgMask[idx - 1]) ||
            (x < maxX && bgMask[idx + 1]) ||
            (y > minY && bgMask[idx - size]) ||
            (y < maxY && bgMask[idx + size]);
          if (touchesBg) {
            const p = idx * 4;
            const dist = Math.sqrt(rgbDistanceSq(pixels[p], pixels[p + 1], pixels[p + 2], bgR, bgG, bgB));
            if (dist < 56) {
              const t = Math.max(0, Math.min(1, (dist - 24) / 32));
              coverage[idx] *= t * t * (3 - 2 * t);
            }
          }
        }
      }
      return coverage;
    }
  }

  // Case 3: Full-bleed opaque scene / photo — softly feather rounded borders.
  const shortSide = Math.min(drawWidth, drawHeight);
  const radius = shortSide * 0.1;
  const feather = Math.max(2, shortSide * 0.045);
  const halfW = drawWidth / 2;
  const halfH = drawHeight / 2;
  for (let y = minY; y <= maxY; y++) {
    const dy = Math.max(0, Math.abs((y - minY + 0.5) - halfH) - (halfH - radius));
    for (let x = minX; x <= maxX; x++) {
      const dx = Math.max(0, Math.abs((x - minX + 0.5) - halfW) - (halfW - radius));
      const distOutside = Math.hypot(dx, dy) - radius;
      const t = Math.max(0, Math.min(1, -distOutside / feather));
      coverage[y * size + x] *= t * t * (3 - 2 * t);
    }
  }
  return coverage;
}

export function samplePhoto(
  pixels: Uint8ClampedArray,
  mask: Uint8ClampedArray | null | undefined,
  size: number,
): PhotoSample {
  const luminance = new Float32Array(size * size);
  for (let i = 0; i < luminance.length; i++) {
    luminance[i] = (pixels[i * 4] * 0.2126 + pixels[i * 4 + 1] * 0.7152 + pixels[i * 4 + 2] * 0.0722) / 255;
  }
  if (mask) {
    const coverage = new Float32Array(size * size);
    for (let i = 0; i < coverage.length; i++) {
      coverage[i] = (mask[i * 4] / 255) * (pixels[i * 4 + 3] / 255);
    }
    return { size, luminance, coverage };
  }
  return { size, luminance, coverage: estimateCoverage(pixels, size) };
}

/** Recruit nearby background dots and append missing image dots offscreen. */
export function createPhotoDots(dots: Dot[], photo: PhotoSample, bounds: Bounds, width: number, height: number): PhotoDot[] {
  const targets: { x: number; y: number; darkOpacity: number; lightOpacity: number }[] = [];
  const read = (values: Float32Array, x: number, y: number) => {
    const px = Math.max(0, Math.min(photo.size - 1, x * photo.size - 0.5));
    const py = Math.max(0, Math.min(photo.size - 1, y * photo.size - 0.5));
    const x0 = Math.floor(px), y0 = Math.floor(py), x1 = Math.min(photo.size - 1, x0 + 1), y1 = Math.min(photo.size - 1, y0 + 1);
    const top = values[y0 * photo.size + x0] * (1 - px + x0) + values[y0 * photo.size + x1] * (px - x0);
    const bottom = values[y1 * photo.size + x0] * (1 - px + x0) + values[y1 * photo.size + x1] * (px - x0);
    return top * (1 - py + y0) + bottom * (py - y0);
  };
  for (let y = PHOTO_SPACING / 2; y < bounds.size; y += PHOTO_SPACING) {
    for (let x = PHOTO_SPACING / 2; x < bounds.size; x += PHOTO_SPACING) {
      const u = x / bounds.size, v = y / bounds.size;
      const coverage = read(photo.coverage, u, v);
      if (coverage < 0.5) continue;
      const luminance = read(photo.luminance, u, v);
      targets.push({ x: bounds.x + x, y: bounds.y + y, darkOpacity: coverage * luminance ** 1.5, lightOpacity: coverage * (1 - luminance) ** 0.7 });
    }
  }
  const result: PhotoDot[] = dots.map(dot => ({ ...dot, selected: false, targetX: dot.x, targetY: dot.y, darkOpacity: 0, lightOpacity: 0 }));
  // Use the same continuous distance falloff to leave distant background dots.
  // Prioritize the nearby particles if the image needs fewer than are available.
  const available = dots.map((dot, index) => ({ dot, index }))
    .filter(({ dot }) => dot.selected || dot.choice < participation(dot.x, dot.y, bounds, bounds.size * 2))
    .sort((a, b) => Number(b.dot.selected) - Number(a.dot.selected) || a.dot.choice - b.dot.choice)
    .slice(0, targets.length);
  const sources = available.map(({ index }) => index);
  const deficit = targets.length - sources.length;
  for (let i = 0; i < deficit; i++) {
    const seed = i + 1000003;
    const edge = Math.floor(hash(seed) * 4), along = hash(seed + 1);
    const margin = 32 + hash(seed + 2) * Math.max(width, height) * 0.35;
    const x = edge === 0 ? -margin : edge === 1 ? width + margin : along * width;
    const y = edge === 2 ? -margin : edge === 3 ? height + margin : along * height;
    sources.push(result.length);
    result.push({
      x, y, targetX: x, targetY: y,
      phase: hash(seed + 3) * Math.PI * 2, period: 2600 + hash(seed + 7) * 2800,
      peak: 0.25 + hash(seed + 11) * 0.19, choice: hash(seed + 19),
      selected: false, darkOpacity: 0, lightOpacity: 0,
      delay: hash(seed + 17) * 0.18, bend: (hash(seed + 23) - 0.5) * bounds.size * 0.12,
    });
  }
  // Shuffle individual assignments instead of pairing spatial tiles. Neighbors
  // in either grid then follow independent paths, without rectangular chunks.
  // A seeded shuffle keeps resizing and reverse playback deterministic.
  for (let i = sources.length - 1; i > 0; i--) {
    const other = Math.floor(hash(i + 1700009) * (i + 1));
    [sources[i], sources[other]] = [sources[other], sources[i]];
  }
  sources.forEach((index, i) => {
    const dot = result[index], target = targets[i];
    dot.selected = true;
    dot.targetX = target.x;
    dot.targetY = target.y;
    dot.darkOpacity = target.darkOpacity;
    dot.lightOpacity = target.lightOpacity;
    dot.delay = (1 - participation(dot.x, dot.y, bounds, bounds.size * 2)) * 0.08 + hash(index + 2700011) * 0.2;
    dot.bend = (hash(index + 3700013) - 0.5) * bounds.size * 0.28;
  });
  return result;
}
