import { useEffect, useState } from "react";

const STORAGE_KEY = "kv_recently_viewed";
const MAX_ITEMS = 8;

function readIds(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function writeIds(ids: string[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(ids.slice(0, MAX_ITEMS)));
  } catch {
    // localStorage unavailable (private browsing, etc.) — silently no-op
  }
}

// Call this on a product detail page to record that the product was viewed.
export function recordProductView(productId: string) {
  const ids = readIds().filter((id) => id !== productId);
  ids.unshift(productId);
  writeIds(ids);
}

// Returns the list of recently viewed product ids, most recent first, optionally excluding
// one id (e.g. the product currently being viewed).
export function useRecentlyViewedIds(excludeId?: string): string[] {
  const [ids, setIds] = useState<string[]>([]);

  useEffect(() => {
    setIds(readIds().filter((id) => id !== excludeId));
  }, [excludeId]);

  return ids;
}
