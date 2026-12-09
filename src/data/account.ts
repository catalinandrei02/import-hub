// Customer accounts (Dec 2026, "like AutoTrader"): anyone can sign in on the public pages (Google or email) and keep
// saved cars and saved searches. Stored under accounts/{uid}/cars and accounts/{uid}/searches; only the owner can read
// or write them (firestore.rules). Separate from the team: signing in here never sends an access request.
import { reactive, watch } from "vue";
import type { Unsub } from "./backend";
import { getBackend, state } from "./store";
import type { MarketHit } from "../lib/market";

export interface SavedCar { _id: string; u: string; t: string; img: string; p: number | null; y: number | null; k: number | null; city: string; at: string }
export interface SavedSearch { _id: string; make: string; model: string; yearMin: string; yearMax: string; priceMin: string; priceMax: string; cyl: string; at: string }

export const acct = reactive({ cars: [] as SavedCar[], searches: [] as SavedSearch[], loaded: false });
export const signedIn = () => !!state.user && state.auth !== "signedOut" && state.auth !== "none";

/** A stable document id for a listing link (Firestore ids can't hold "/"). */
export function carKey(u: string) {
  let h = 5381; for (let i = 0; i < u.length; i++) h = ((h << 5) + h + u.charCodeAt(i)) >>> 0;
  return "c" + h.toString(36) + u.length.toString(36);
}
export const isSaved = (u: string) => acct.cars.some(c => c.u === u);

let unsubs: Unsub[] = [];
watch(() => state.user?.uid, uid => {
  unsubs.forEach(u => u()); unsubs = [];
  Object.assign(acct, { cars: [], searches: [], loaded: false });
  const b = getBackend();
  if (!uid || !b) return;
  const base = "accounts/" + uid;
  unsubs.push(
    b.watchCollection(base + "/cars", docs => { acct.cars = docs.map(d => ({ _id: d.id, ...d.data }) as SavedCar).sort((a, z) => z.at.localeCompare(a.at)); acct.loaded = true; }, () => { acct.loaded = true; }),
    b.watchCollection(base + "/searches", docs => { acct.searches = docs.map(d => ({ _id: d.id, ...d.data }) as SavedSearch).sort((a, z) => z.at.localeCompare(a.at)); }, () => {}),
  );
}, { immediate: true });

const path = (sub: string, id: string) => `accounts/${state.user!.uid}/${sub}/${id}`;

/** Heart button: saves the listing as it is now (its price is the reference for price drops), or removes it. */
export async function toggleCar(h: Pick<MarketHit, "u" | "t" | "p" | "y" | "k" | "city"> & { img?: string[]; images?: string[] }) {
  const b = getBackend(); if (!b || !state.user) return;
  const id = carKey(h.u);
  if (isSaved(h.u)) return b.remove(path("cars", id));
  const img = (h.images?.[0] || h.img?.[0] || "").slice(0, 600);
  await b.set(path("cars", id), { u: h.u.slice(0, 600), t: String(h.t || "").slice(0, 160), img, p: h.p ?? null, y: h.y ?? null, k: h.k ?? null, city: String(h.city || "").slice(0, 60), at: new Date().toISOString() });
}
export const removeCar = (id: string) => getBackend()?.remove(path("cars", id));

export async function saveSearch(q: Omit<SavedSearch, "_id" | "at">) {
  const b = getBackend(); if (!b || !state.user) return;
  const clean = Object.fromEntries(Object.entries(q).map(([k, v]) => [k, String(v || "").slice(0, 40)])) as Omit<SavedSearch, "_id" | "at">;
  const same = acct.searches.find(s => (Object.keys(clean) as (keyof typeof clean)[]).every(k => (s[k] || "") === clean[k]));
  if (same) return;
  await b.add(`accounts/${state.user.uid}/searches`, { ...clean, at: new Date().toISOString() });
}
export const removeSearch = (id: string) => getBackend()?.remove(path("searches", id));
/** The search page address for a saved search. */
export const searchQuery = (s: SavedSearch) => Object.fromEntries(Object.entries({ make: s.make, model: s.model, yearMin: s.yearMin, yearMax: s.yearMax, priceMin: s.priceMin, priceMax: s.priceMax, cyl: s.cyl }).filter(([, v]) => v));
