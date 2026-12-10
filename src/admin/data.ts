// Writes of the admin panel: one client file = one clients/{id} document (client + car + steps + documents).
import { COL, addDoc, admin, queue, state } from "../data/store";
import { deletePdf } from "../data/files";
import type { Car } from "../data/types";
import { getCar, carToListing } from "../lib/market";
import { mergeExtras, parseImport } from "../lib/importer";
import { leadCarUrl } from "../lib/autoClient";

const now = () => new Date().toISOString();
export const patch = (id: string, p: Record<string, unknown>) => queue(COL + "/" + id, b => b.update(COL + "/" + id, { ...p, updatedAt: now() }));

/** Price edits append to priceHistory (never rewrite old entries). */
export function setPrice(c: Car, price: number | null) {
  const h = Array.isArray(c.priceHistory) ? c.priceHistory.slice() : [];
  if (price != null && price !== c.price) h.push({ date: now().slice(0, 10), price });
  return patch(c._id, { price, priceHistory: h });
}

/** New client, with the car read from an AutoTrader link through our Worker when there is one. Returns [id, read ok]. */
export async function createClient(d: { client?: string; phone?: string; email?: string; notes?: string; url?: string; leadId?: string; addedBy?: string; listing?: Record<string, unknown> }): Promise<[string, boolean]> {
  let car: Record<string, unknown> = {}, ok = true;
  const url = (d.url || "").trim();
  if (d.listing) car = d.listing;
  else if (/autotrader\.ca\/offers\//i.test(url)) {
    try { const p = parseImport(JSON.stringify(carToListing(await getCar(url)))); if (p) car = { ...p, ...mergeExtras({ _id: "" } as Car, p) }; else ok = false; } catch { ok = false; }
  }
  const t = now(), price = typeof car.price === "number" ? car.price : null;
  const doc = {
    ...car, url: url || car.url || "", status: "contacted", sellerType: "dealer", gst: true,
    client: (d.client || "").slice(0, 80), phone: (d.phone || "").slice(0, 30), email: (d.email || "").slice(0, 120), notes: (d.notes || "").slice(0, 4000),
    ...(d.leadId ? { leadId: d.leadId } : {}), addedBy: d.addedBy || "manual", addedAt: t, updatedAt: t,
    priceHistory: price ? [{ date: t.slice(0, 10), price }] : [],
  };
  const id = await addDoc(COL, JSON.parse(JSON.stringify(doc)));
  return [id, ok];
}

export async function leadToClient(l: Record<string, any>): Promise<[string, boolean]> {
  const url = leadCarUrl(l);
  const r = await createClient({ client: l.name, phone: l.phone, email: l.email, notes: String(l.msg || "").replace(url, "").trim(), url, leadId: l._id, addedBy: "site" });
  await admin.leadStatus(l._id, "contacted");
  return r;
}

export async function deleteClient(c: Car) {
  await queue(COL + "/" + c._id, b => b.remove(COL + "/" + c._id));
  for (const it of c.carfax || []) if (it.kind === "pdf" && it.fileId) deletePdf(it.fileId).catch(() => {});
}
export const clientOfLead = (id: string) => state.cars.find(c => c.leadId === id);
