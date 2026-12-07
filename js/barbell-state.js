// Scroll-driven progression adapted from the supplied TITAN barbell animation.
// Each completed pair adds 40 kg to the illustrative 20 kg bar.
export function getBarbellState(progress) {
  const clamp = value => Math.max(0, Math.min(1, value));
  const normalized = Number.isFinite(progress) ? clamp(progress) : 0;
  let completedPairs = 0;
  const plates = Array.from({ length: 4 }, (_, index) => {
    const fraction = clamp((normalized - index * .25) / .21);
    const eased = fraction * fraction * (3 - 2 * fraction);
    if (fraction > .96) completedPairs++;
    return { visible: fraction > .001, offset: (1 - eased) * 3.5, scale: .85 + .15 * eased };
  });
  return { progress: normalized, plates, completedPairs, weight: 20 + completedPairs * 40 };
}
