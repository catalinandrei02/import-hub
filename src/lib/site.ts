// Site settings (Dec 2026, owner's direction: "settings for the whole website"), edited in Admin → Settings and stored in
// config/site (anyone may read it, admins write it). Our prices, the cost calculator's figures and the contact details
// shown on the public pages. CAD/USD → EUR are not here: they come every day from the ECB through our Worker.
import { reactive } from "vue";
import type { Backend } from "../data/backend";

export const DEF_SITE = {
  feeEur: 1500, inspectEur: 150,            // our prices (VAT included)
  shipUsd: 1450, fuelUsd: 0, insPct: 1.5,   // Montréal → Rotterdam container, marine insurance
  dutyPct: 10, vatPct: 21, marlogEur: 1030, // customs in the Netherlands
  roadEur: 1000, rarEur: 800,               // Netherlands → Cluj, RAR approval
  phone: "", email: "", whatsapp: "",       // contact shown on the site (empty = not shown)
};
export type Site = typeof DEF_SITE;
export const NUM_KEYS = (Object.keys(DEF_SITE) as (keyof Site)[]).filter(k => typeof DEF_SITE[k] === "number");
export const site = reactive<Site>({ ...DEF_SITE });

export function watchSite(b: Backend) {
  return b.watchDoc("config/site", d => {
    const o: Record<string, unknown> = { ...DEF_SITE };
    for (const k of Object.keys(DEF_SITE) as (keyof Site)[]) {
      const v = d?.[k];
      if (typeof DEF_SITE[k] === "number" ? typeof v === "number" && isFinite(v) && v >= 0 : typeof v === "string") o[k] = v;
    }
    Object.assign(site, o);
  }, () => {});
}
/** Euro amount as the page language writes it (1.500 € / 1,500 € / 1 500 €). */
export const euro = (n: number, lang: string) => new Intl.NumberFormat(lang === "en" ? "en-IE" : lang === "fr" ? "fr-FR" : "ro-RO", { maximumFractionDigits: 0 }).format(n) + " €";
/** Fills {fee} / {insp} in any string, array or object of strings (the landing texts). */
export function withPrices<T>(x: T, lang: string): T {
  const f = (v: unknown): unknown => typeof v === "string" ? v.replace(/\{fee\}/g, euro(site.feeEur, lang)).replace(/\{insp\}/g, euro(site.inspectEur, lang))
    : Array.isArray(v) ? v.map(f) : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, w]) => [k, f(w)])) : v;
  return f(x) as T;
}
