// All product prices in the app/database are stored as a single base number (originally
// designed as USD). This utility formats that base number for display — defaulting to
// Bangladeshi Taka (৳) since KAIVORN is a Dhaka-based store, and switching to US Dollars
// only where explicitly relevant (e.g. checkout, when the shipping destination is outside
// Bangladesh). No real-time forex API is used — the rate below is a fixed approximation
// for display purposes only; update it if you want it to track real exchange rates.

export const USD_TO_BDT_RATE = 122;

export type Currency = "BDT" | "USD";

export function currencyForCountry(country?: string): Currency {
  return country && country.trim().toLowerCase() !== "bangladesh" ? "USD" : "BDT";
}

export function formatPrice(amountUSD: number, currency: Currency = "BDT"): string {
  if (currency === "USD") {
    return `$${amountUSD.toLocaleString(undefined, { maximumFractionDigits: 2 })}`;
  }
  const bdt = Math.round(amountUSD * USD_TO_BDT_RATE);
  return `৳${bdt.toLocaleString()}`;
}
