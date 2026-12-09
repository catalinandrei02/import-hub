// Public car search ("Mașini"): live AutoTrader.ca results through our Cloudflare Worker (worker/), plus the CarGurus.ca
// catalog that the members' Chrome extension syncs into Firestore `catalog/` (CarGurus refuses server requests).
import { listCatalog } from "../data/store";

export interface MarketHit {
  id: string; src: "autotrader" | "cargurus"; t: string; make?: string; model?: string; trim?: string; y: number | null;
  p: number | null; k: number | null; tr?: string; fu?: string; city?: string; d: number | null; seller?: string; st?: string;
  img: string[]; u: string; eval?: number | null;
}
export interface MarketCar extends MarketHit {
  vin?: string; median?: number | null; cat?: number | null; desc?: string; images: string[]; listed?: string; carfax?: boolean;
  specs: Record<string, string | number | null>; eq: Record<string, string[]>;
}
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
export async function searchMarket(make: string, model: string, page = 1): Promise<{ hits: MarketHit[]; total: number | null; next: number | null }> {
  return api(`/search?make=${encodeURIComponent(slug(make))}&model=${encodeURIComponent(slug(model))}&page=${page}`);
}
const modelCache: Record<string, Promise<string[]>> = {};
/** A make's models, read live from AutoTrader through the Worker (cached per visit). */
export function getModels(make: string): Promise<string[]> {
  if (!make) return Promise.resolve([]);
  return (modelCache[make] ||= api(`/models?make=${encodeURIComponent(slug(make))}`).then(r => r.models as string[]).catch(() => { delete modelCache[make]; return []; }));
}
export const getCar = (u: string): Promise<MarketCar> => api(`/car?u=${encodeURIComponent(u)}`);
/** The seller's description translated into the page language (Workers AI). */
export const translateDesc = (u: string, lang: string): Promise<{ text: string }> => api(`/tr?u=${encodeURIComponent(u)}&lang=${lang}`);

/** CarGurus cars synced by the extension (public read). Matches make + model in the title. */
export async function catalog(make: string, model: string): Promise<MarketHit[]> {
  try {
    if (!make) return (await listCatalog()).map(d => ({ ...(d.data as MarketHit), id: d.id }));
    const re = new RegExp(`\\b${make.replace(/[^\w-]/g, "")}\\b.*\\b${model.replace(/[^\w -]/g, "").replace(/\s+/g, "\\s*")}\\b`, "i");
    return (await listCatalog()).map(d => ({ ...(d.data as MarketHit), id: d.id })).filter(h => re.test(h.t));
  } catch { return []; }
}
