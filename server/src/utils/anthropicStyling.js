// Optional upgrade path for the outfit builder: if the store owner sets an ANTHROPIC_API_KEY
// in .env, we ask Claude to pick and explain the styling matches instead of the rule engine.
// If the key is missing, unset, or the call fails for any reason, the caller should fall back
// to getRuleBasedSuggestions — this feature must never break the page if the API is unavailable.

const ANTHROPIC_MODEL = process.env.ANTHROPIC_MODEL || "claude-sonnet-5";

export function aiStylingAvailable() {
  return Boolean(process.env.ANTHROPIC_API_KEY);
}

function buildPrompt(anchor, catalog) {
  const candidates = catalog
    .filter((p) => p.id !== anchor.id)
    .map((p) => ({
      id: p.id,
      name: p.name,
      category: p.category,
      price: p.price,
      colors: (p.colors || []).map((c) => c.name),
    }));

  return `You are a professional fashion stylist for a luxury streetwear brand called KAIVORN.

A customer is viewing this product:
${JSON.stringify(
  {
    name: anchor.name,
    category: anchor.category,
    price: anchor.price,
    colors: (anchor.colors || []).map((c) => c.name),
    description: anchor.description,
  },
  null,
  2
)}

Here is the rest of the catalog to choose from:
${JSON.stringify(candidates, null, 2)}

Pick the 3-4 best items from the catalog that would pair well with the item the customer is
viewing, to complete a full outfit. Consider category balance (don't suggest two of the same
type unless it makes sense), color harmony, and price-tier consistency.

Respond with ONLY a JSON array, no other text, no markdown code fences, in this exact shape:
[{ "id": "kv-xxx", "reason": "one short, specific sentence on why this pairs well" }]`;
}

/**
 * @returns {Promise<Array<{id:string, reason:string}>|null>} null means "couldn't get an AI
 * answer, caller should use the rule-based fallback instead."
 */
export async function getAiStyleSuggestions(anchor, catalog) {
  if (!aiStylingAvailable()) return null;

  try {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": process.env.ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: ANTHROPIC_MODEL,
        max_tokens: 500,
        messages: [{ role: "user", content: buildPrompt(anchor, catalog) }],
      }),
    });

    if (!response.ok) {
      console.error("Anthropic API error:", response.status, await response.text());
      return null;
    }

    const data = await response.json();
    const text = (data.content || [])
      .map((block) => (block.type === "text" ? block.text : ""))
      .join("")
      .trim();

    const cleaned = text.replace(/^```(?:json)?/i, "").replace(/```$/, "").trim();
    const parsed = JSON.parse(cleaned);
    if (!Array.isArray(parsed)) return null;

    return parsed
      .filter((item) => item && typeof item.id === "string")
      .map((item) => ({ id: item.id, reason: typeof item.reason === "string" ? item.reason : "" }));
  } catch (err) {
    console.error("AI styling suggestion failed, will fall back to rule engine:", err.message);
    return null;
  }
}
