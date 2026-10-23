// A self-contained "style matching" engine — no external API needed. Scores every other
// product in the catalog against the anchor product on category compatibility, color
// harmony, and price band, then returns the top matches with a short human-readable reason.
// This is the always-available fallback (and default) for the outfit builder feature —
// see anthropicStyleSuggestions.js for the optional AI-powered upgrade.

const CATEGORY_PAIRINGS = {
  Outerwear: ["Knitwear", "Tops", "Bottoms", "Suiting"],
  Knitwear: ["Outerwear", "Bottoms", "Suiting"],
  Suiting: ["Tops", "Knitwear", "Bottoms"],
  Streetwear: ["Bottoms", "Tops", "Outerwear"],
  Bottoms: ["Outerwear", "Knitwear", "Streetwear", "Tops", "Suiting"],
  Tops: ["Outerwear", "Suiting", "Streetwear", "Bottoms"],
};

const NEUTRAL_COLOR_WORDS = [
  "black", "white", "ivory", "charcoal", "grey", "gray", "beige",
  "navy", "stone", "camel", "obsidian", "midnight", "fog", "slate",
];

function isNeutral(colorName = "") {
  const lower = colorName.toLowerCase();
  return NEUTRAL_COLOR_WORDS.some((n) => lower.includes(n));
}

function priceBandScore(anchorPrice, candidatePrice) {
  const ratio = candidatePrice / anchorPrice;
  // Reward candidates in a similar or slightly lower price tier — mirrors how real stylists
  // build a balanced outfit rather than pairing wildly mismatched price points.
  if (ratio >= 0.3 && ratio <= 1.6) return 1;
  return 0;
}

function colorScore(anchorColors = [], candidateColors = []) {
  const anchorNeutral = anchorColors.some((c) => isNeutral(c.name));
  const candidateNeutral = candidateColors.some((c) => isNeutral(c.name));
  if (anchorNeutral && candidateNeutral) return 1.5; // two neutrals always work together
  if (anchorNeutral || candidateNeutral) return 1; // one neutral anchors the pairing
  return 0.3; // two bold colors — riskier, but not excluded
}

function reasonFor(anchor, candidate) {
  const anchorColor = anchor.colors?.[0]?.name || anchor.category;
  const candidateColor = candidate.colors?.[0]?.name || candidate.category;
  const templates = [
    `A ${candidate.category.toLowerCase()} in ${candidateColor.toLowerCase()} grounds the ${anchorColor.toLowerCase()} tone of the ${anchor.name}.`,
    `Layers naturally with the ${anchor.name} — ${candidate.category.toLowerCase()} and ${anchor.category.toLowerCase()} is a classic combination.`,
    `Similar price tier and a complementary palette make this an easy pairing.`,
    `Rounds out the look with texture contrast against the ${anchor.subtitle?.toLowerCase() || anchor.category.toLowerCase()}.`,
  ];
  return templates[Math.floor(Math.random() * templates.length)];
}

/**
 * @param {object} anchor - the product being viewed (already-serialized shape from the API)
 * @param {object[]} catalog - every other product to consider
 * @param {number} limit - how many suggestions to return
 */
export function getRuleBasedSuggestions(anchor, catalog, limit = 4) {
  const compatibleCategories = CATEGORY_PAIRINGS[anchor.category] || [];

  const scored = catalog
    .filter((p) => p.id !== anchor.id)
    .map((p) => {
      let score = 0;
      if (compatibleCategories.includes(p.category)) score += 2;
      score += priceBandScore(anchor.price, p.price);
      score += colorScore(anchor.colors, p.colors);
      if (["Best Seller", "Trending"].includes(p.badge)) score += 0.5;
      return { product: p, score };
    })
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);

  return scored.map((s) => ({
    id: s.product.id,
    name: s.product.name,
    image: s.product.images?.[0],
    price: s.product.price,
    reason: reasonFor(anchor, s.product),
  }));
}
