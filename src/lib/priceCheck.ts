// Daily price check of the active client files (Dec 2026: no extension, no auto-search). Started once a day by whoever
// has the hub open: re-reads every active car with an AutoTrader link through our Worker, appends price changes to
// priceHistory (never rewritten), flags listings with no price as `gone`, adds photos if missing. Status and steps are
// never touched. Results go to config/prices.
import { reactive } from "vue";
import { COL, canWrite, queue, state } from "../data/store";
import type { Car, PriceRun } from "../data/types";
import { mergeExtras, mergeHistory, parseImport, MAX_PHOTOS } from "./importer";
import { carName, safeUrl } from "./cars";
import { readUrl } from "./market";

export const DUE_MS = 20 * 3600 * 1000;
const ACTIVE = new Set(["watching", "contacted", "offer", "inspection", "bought"]);
export const run = reactive({ running: false, phase: "" as "" | "prices", done: 0, total: 0 });

export const checkable = (cars: Car[]) => cars.filter(c => ACTIVE.has(c.status || "watching") && !!safeUrl(c.url));
export function isDue(p: PriceRun | null, now = Date.now()) { return !p?.lastRun || now - Date.parse(p.lastRun) > DUE_MS; }

// ---- the daily run --------------------------------------------------------------------------------
export async function runDaily(): Promise<PriceRun | null> {
  if (run.running || !canWrite.value) return null;
  const by = (state.user?.name || "").trim().split(/\s+/)[0].slice(0, 30);
  const now = new Date().toISOString(), today = now.slice(0, 10);
  const res: PriceRun = { ...(state.prices || {}), by };
  run.running = true;
  try {
    // Claim the run first, so someone else opening the site now doesn't start a second one.
    await queue("config/prices", b => b.set("config/prices", { ...res, lastRun: now }));
    {
      const cars = checkable(state.cars);
      Object.assign(run, { phase: "prices", done: 0, total: cars.length });
      Object.assign(res, { lastRun: now, checked: 0, errors: 0, changes: [], gone: [] });
      for (const c of cars) {
        const d = await readUrl(safeUrl(c.url)!);
        run.done++;
        if (!d) { res.errors!++; continue; }
        res.checked!++;
        const p = parseImport(JSON.stringify(d));
        const upd: Record<string, unknown> = {};
        if (!p?.price) {
          if (!c.gone) { upd.gone = today; res.gone!.push({ id: c._id, title: carName(c) }); }
        } else {
          if (c.gone) upd.gone = "";
          if (p.price !== c.price) {
            const h0 = Array.isArray(c.priceHistory) ? [...c.priceHistory] : [];
            if (!h0.length && c.price) h0.push({ date: (c.addedAt || now).slice(0, 10), price: c.price }); // keep the old price on record
            const h = mergeHistory(h0, (p.priceHistory || []) as { date: string; price: number }[]); // the site's dated prices first
            if (!h.length || h[h.length - 1].price !== p.price) h.push({ date: today, price: p.price });
            Object.assign(upd, { price: p.price, priceHistory: h });
            res.changes!.push({ id: c._id, title: carName(c), from: c.price ?? null, to: p.price });
          }
          if (!c.photos?.length && p.photos?.length) upd.photos = p.photos.slice(0, MAX_PHOTOS);
          Object.assign(upd, mergeExtras({ ...c, ...upd } as Car, p)); // equipment, Carfax links, the site's dated prices (after today's)
        }
        if (Object.keys(upd).length) await queue(COL + "/" + c._id, b => b.update(COL + "/" + c._id, { ...upd, updatedAt: new Date().toISOString() }));
      }
    }
    await queue("config/prices", b => b.set("config/prices", JSON.parse(JSON.stringify(res))));
    return res;
  } finally { Object.assign(run, { running: false, phase: "" }); }
}
