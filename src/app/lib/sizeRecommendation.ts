// A lightweight, rule-of-thumb size recommender — not a substitute for a real fit-prediction
// model, but gives a reasonable starting suggestion from height/weight alone, which is all
// customers are usually willing to enter. Two size systems are supported: letter sizes
// (XS–XXL, used for most apparel) and numeric waist sizes (used for pants/denim).

const LETTER_SIZES = ["XS", "S", "M", "L", "XL", "XXL"] as const;
const NUMERIC_SIZES = ["28", "30", "32", "34", "36", "38"] as const;

function letterSizeForWeight(weightKg: number, heightCm: number): string {
  // Base bracket on weight (the dominant factor for garment fit), then nudge up a size for
  // notably tall customers since garments are cut proportionally longer/wider at larger sizes.
  let index: number;
  if (weightKg <= 55) index = 0;
  else if (weightKg <= 65) index = 1;
  else if (weightKg <= 75) index = 2;
  else if (weightKg <= 85) index = 3;
  else if (weightKg <= 95) index = 4;
  else index = 5;

  if (heightCm >= 190 && index < LETTER_SIZES.length - 1) index += 1;
  return LETTER_SIZES[Math.min(index, LETTER_SIZES.length - 1)];
}

function numericSizeForWeight(weightKg: number): string {
  let index: number;
  if (weightKg <= 60) index = 0;
  else if (weightKg <= 70) index = 1;
  else if (weightKg <= 80) index = 2;
  else if (weightKg <= 90) index = 3;
  else if (weightKg <= 100) index = 4;
  else index = 5;
  return NUMERIC_SIZES[Math.min(index, NUMERIC_SIZES.length - 1)];
}

/**
 * Returns the best-matching size from the product's actually-available sizes list.
 * Falls back to the closest available size if the ideal recommendation isn't offered.
 */
export function recommendSize(heightCm: number, weightKg: number, availableSizes: string[]): string | null {
  if (!heightCm || !weightKg || availableSizes.length === 0) return null;

  const isNumeric = availableSizes.every((s) => /^\d+$/.test(s));
  const scale = isNumeric ? NUMERIC_SIZES : LETTER_SIZES;
  const recommended = isNumeric ? numericSizeForWeight(weightKg) : letterSizeForWeight(weightKg, heightCm);

  if (availableSizes.includes(recommended)) return recommended;

  // Not offered in this product — walk outward from the recommended index to find the
  // closest size that IS available.
  const recIndex = scale.indexOf(recommended as any);
  for (let offset = 1; offset < scale.length; offset++) {
    const lower = scale[recIndex - offset];
    const upper = scale[recIndex + offset];
    if (lower && availableSizes.includes(lower)) return lower;
    if (upper && availableSizes.includes(upper)) return upper;
  }
  return availableSizes[0] ?? null;
}
