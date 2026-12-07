// Scroll-driven progression adapted from the supplied TITAN barbell animation.
// Main counter shows added plate load; the bar and total are shown separately.
export const BAR_WEIGHT = 20;
export const PLATE_WEIGHT = 10;
export const PAIR_COUNT = 4;
export function getBarbellState(progress) {
  const clamp = value => Math.max(0, Math.min(1, value));
  const normalized = Number.isFinite(progress) ? clamp(progress) : 0;
  const stageCount = PAIR_COUNT + 1;
  const completedPairs = Math.min(PAIR_COUNT, Math.floor(normalized * stageCount));
  const plates = Array.from({ length: PAIR_COUNT }, (_, index) => {
    const threshold = (index + 1) / stageCount;
    const fraction = clamp((normalized - (threshold - .12)) / .12);
    const eased = fraction * fraction * (3 - 2 * fraction);
    return { visible: fraction > .001, offset: (1 - eased) * 3.5, scale: .85 + .15 * eased };
  });
  const weight = completedPairs * 2 * PLATE_WEIGHT;
  return { progress: normalized, plates, completedPairs, weight, barWeight: BAR_WEIGHT, totalWeight: BAR_WEIGHT + weight };
}
