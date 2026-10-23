import { useEffect, useState } from "react";
import { productsApi, ApiProduct } from "./api";
import { PRODUCTS, Product } from "../data/products";

interface UseProductsOptions {
  search?: string;
  category?: string;
  badge?: string;
}

// Fetches the live product catalog from the backend. Falls back to the bundled
// static catalog (src/app/data/products.ts) if the API is unreachable, so the
// storefront keeps working even without the server running.
export function useProducts(options: UseProductsOptions = {}) {
  const [products, setProducts] = useState<Product[]>(PRODUCTS);
  const [loading, setLoading] = useState(true);
  const [usingFallback, setUsingFallback] = useState(false);
  const key = JSON.stringify(options);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    productsApi
      .list(options)
      .then(({ products }) => {
        if (!cancelled) {
          setProducts(products as ApiProduct[] as Product[]);
          setUsingFallback(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          // Backend not running / unreachable — filter the static catalog client-side instead.
          let filtered = PRODUCTS;
          if (options.category) filtered = filtered.filter((p) => p.category === options.category);
          if (options.badge) filtered = filtered.filter((p) => p.badge === options.badge);
          if (options.search) {
            const term = options.search.toLowerCase();
            filtered = filtered.filter(
              (p) => p.name.toLowerCase().includes(term) || p.category.toLowerCase().includes(term)
            );
          }
          setProducts(filtered);
          setUsingFallback(true);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return { products, loading, usingFallback };
}
