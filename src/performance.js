// Device performance detection and particle count scaling.
export const QUALITY_TARGETS = {
  low: 5000,
  medium: 12000,
  high: 22000
};

// Reference split (approx): petals 18500, stem 2400, leaves 1100
const RATIO = [18500, 2400, 1100];

export function detectQuality() {
  const ua = navigator.userAgent || '';
  const isMobile = /Android|webOS|iPhone|iPad/i.test(ua);
  let cores = navigator.hardwareConcurrency || (isMobile ? 2 : 4);
  let mem = 8;
  if (typeof navigator.deviceMemory === 'number') mem = navigator.deviceMemory;
  let level = 'medium';
  if (!isMobile && cores >= 4 && mem >= 4) level = 'high';
  else if (cores >= 3) level = 'medium';
  else level = 'low';
  return level;
}

export function getTargetCount(level) {
  return QUALITY_TARGETS[level] || QUALITY_TARGETS.medium;
}

// Returns [petalCount, stemCount, leafCount] for a total particle count.
export function computeCounts(total) {
  const sum = RATIO.reduce((a, b) => a + b, 0);
  const counts = RATIO.map((r) => Math.round((total * r) / sum));
  const diff = total - counts.reduce((a, b) => a + b, 0);
  counts[0] += diff; // petals absorb rounding drift
  return counts; // [petals, stem, leaves]
}
