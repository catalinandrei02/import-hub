// Public car search ("Mașini"): live AutoTrader.ca results through our Cloudflare Worker (worker/).

export interface MarketHit {
  id: string; src: "autotrader"; t: string; make?: string; model?: string; trim?: string; eng?: string; y: number | null;
  p: number | null; k: number | null; tr?: string; fu?: string; city?: string; d: number | null; seller?: string; st?: string;
  img: string[]; u: string; eval?: number | null;
}
export interface MarketCar extends MarketHit {
  vin?: string; median?: number | null; cat?: number | null; desc?: string; images: string[]; listed?: string; carfax?: boolean;
  specs: Record<string, string | number | null>; eq: Record<string, string[]>;
}
import type { ListingData } from "./listingReader";
const MOCK = import.meta.env.MODE === "mock";
// Our Worker (public address, not a secret; the postal code is a secret inside it). VITE_MARKET_API overrides it.
export const MARKET_API = String(import.meta.env.VITE_MARKET_API || "https://quebecauto-market.quebecauto.workers.dev").replace(/\/$/, "");
export const marketReady = () => MOCK || !!MARKET_API;
export const slug = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

async function api(path: string): Promise<any> {
  if (MOCK) return (await import("../data/mockMarket")).mockApi(path);
  const r = await fetch(MARKET_API + path);
  const j = await r.json().catch(() => ({ error: "unavailable" }));
  if (!r.ok || j.error) throw new Error(j.error || "unavailable");
  return j;
}
export async function searchMarket(make: string, model: string, page = 1, cyl = ""): Promise<{ hits: MarketHit[]; total: number | null; next: number | null }> {
  return api(`/search?make=${encodeURIComponent(slug(make))}&model=${encodeURIComponent(slug(model))}${cyl ? "&cyl=" + cyl : ""}&page=${page}`);
}

// Trim from the seller's free-text version ("Progressiv AWD CUIR MAGS", "EX-L | Leather"): the first word that isn't the
// engine, drivetrain, equipment or sales talk. Empty when there's no clear trim.
const NOISE = new Set(("quattro awd fwd rwd 4wd 4x4 4matic xdrive sh-awd 4motion auto automatic automatique manual manuelle all new neuf nouveau traction integrale intégrale "
  + "cuir leather semi-cuir mags toit roof ouvrant sunroof cam camera caméra tfsi tdi tsi turbo hybrid hybride plug-in phev gas gasoline essence diesel electric électrique "
  + "certified certifie certifié low mileage bas kilo kilometrage kilométrage km nav gps carplay bluetooth heated sieges sièges chauffants chauffant volant hayon elec "
  + "remote start demarreur démarreur one owner seul proprietaire propriétaire accident free sans clean carfax financement financing garantie warranty edition black optics "
  + "rec recul a/c clim climatisation jamais accidenté accidente bas et un").split(" "));
export function trimOf(h: { trim?: string; make?: string; model?: string }): string {
  const skip = new Set(`${h.make || ""} ${h.model || ""}`.toLowerCase().split(/[\s-]+/));
  const text = String(h.trim || "").replace(/\bs[\s-]?line\b/gi, "S-Line");
  for (const raw of text.split(/[\s/,|()+&;:!*]+/)) {
    const w = raw.replace(/^[-.]+|[-.]+$/g, ""), l = w.toLowerCase();
    if (w.length < 2 || !/^[a-zà-ÿ][a-zà-ÿ-]*$/i.test(w) || NOISE.has(l) || skip.has(l)) continue;
    return w.length <= 4 || w.includes("-") ? w.toUpperCase() : w[0].toUpperCase() + w.slice(1).toLowerCase();
  }
  return "";
}
const modelCache: Record<string, Promise<string[]>> = {};
/** A make's models, read live from AutoTrader through the Worker (cached per visit). */
export function getModels(make: string): Promise<string[]> {
  if (!make) return Promise.resolve([]);
  return (modelCache[make] ||= api(`/models?make=${encodeURIComponent(slug(make))}`).then(r => r.models as string[]).catch(() => { delete modelCache[make]; return []; }));
}
/** Today's exchange rates (ECB, via our Worker); the date in Romania is the cache key, so they change every night at 00:00. */
let ratesP: Promise<{ cadEur: number; usdEur: number } | null> | null = null;
export function getRates() {
  if (MOCK) return Promise.resolve(null);
  const d = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Bucharest" }).format(new Date());
  return ratesP ??= api(`/rates?d=${d}`).then((r: any) => (r?.cadEur > 0 && r?.usdEur > 0 ? { cadEur: r.cadEur, usdEur: r.usdEur } : null)).catch(() => null);
}
/** A Worker car in the listing reader's shape, so the hub imports it like any listing (photos, equipment, price, VIN…). */
export function carToListing(c: MarketCar): ListingData {
  return { u: c.u, t: [c.y, c.make, c.model].filter(Boolean).join(" ") || c.t, p: String(c.p ?? ""), k: String(c.k ?? ""), y: String(c.y ?? ""),
    v: c.vin || "", s: c.seller || "", l: c.city || "", st: "dealer", tr: c.trim || "", i: (c.images?.length ? c.images : c.img || []).slice(0, 40),
    eq: Object.values(c.eq || {}).flat().slice(0, 200) };
}
export const getCar = (u: string): Promise<MarketCar> => api(`/car?u=${encodeURIComponent(u)}`);
/** The seller's description translated into the page language (Workers AI). */
export const translateDesc = (u: string, lang: string, full = false): Promise<{ text: string }> => api(`/tr?u=${encodeURIComponent(u)}&lang=${lang}&v=4${full ? "&full=1" : ""}`);
/** Reads a listing link into the importer's shape: AutoTrader.ca offers through our Worker; other sites aren't read. */
export async function readUrl(url: string): Promise<ListingData | null> {
  if (!/autotrader\.ca\/offers\//i.test(url) && !MOCK) return null;
  try { return carToListing(await getCar(url)); } catch { return null; }
}
