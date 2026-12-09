// Site requests → client files (Dec 2026). When a client sends the form on a public car page, the request carries the
// AutoTrader link; the first admin with the hub open turns it into a client file with the car exactly as listed
// (photos, price, km, VIN, equipment, dealer), then marks the request handled. Requests without a car link stay in the list.
import { watch } from "vue";
import { COL, addDoc, admin, canWrite, isAdmin, state } from "../data/store";
import { readWithExtension } from "./extension";
import { findSaved, mergeExtras, parseImport } from "./importer";

const AT = /https:\/\/www\.autotrader\.ca\/offers\/[A-Za-z0-9_.~+%-]{10,400}/i;
const busy = new Set<string>();

export const leadCarUrl = (l: Record<string, any>) => (String(l.want || "").match(AT) || String(l.msg || "").match(AT))?.[0] || "";

async function convert(l: Record<string, any>) {
  const url = leadCarUrl(l);
  if (!url || busy.has(l._id) || state.cars.some(c => c.leadId === l._id)) return;
  busy.add(l._id);
  try {
    const d = await readWithExtension(url);
    const p = d ? parseImport(JSON.stringify(d)) : null;
    if (!p) return; // the Worker didn't answer: try again next time the hub is opened
    const now = new Date().toISOString();
    const msg = String(l.msg || "").replace(AT, "").trim();
    const car: Record<string, any> = {
      ...p, ...mergeExtras({ _id: "" } as any, p), url, status: "contacted", sellerType: "dealer", gst: true,
      client: String(l.name || "").slice(0, 80), phone: String(l.phone || "").slice(0, 30), email: String(l.email || "").slice(0, 120),
      notes: msg, leadId: l._id, addedBy: "site", addedAt: now, updatedAt: now,
      priceHistory: p.price ? [{ date: now.slice(0, 10), price: p.price }] : [],
    };
    if (!findSaved(state.cars, car) || !state.cars.some(c => c.client === car.client)) await addDoc(COL, JSON.parse(JSON.stringify(car)));
    await admin.leadStatus(l._id, "contacted");
  } catch { /* left for next time */ } finally { busy.delete(l._id); }
}

export function startAutoClients() {
  watch(() => [isAdmin.value, canWrite.value, state.carsLoaded, state.leads.length], () => {
    if (!isAdmin.value || !canWrite.value || !state.carsLoaded) return;
    state.leads.filter(l => l.status === "new" && leadCarUrl(l)).forEach(convert);
  }, { immediate: true });
}
