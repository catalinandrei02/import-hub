// Québec Auto market API. Two read-only endpoints, both built from fixed URL patterns (never an open proxy):
//   GET /search?make=audi&model=q5&page=1  → AutoTrader.ca results around env.CENTER, Québec only, ≤ RADIUS_KM
//   GET /car?id=<listing uuid>&u=<autotrader.ca/offers/... url> → one listing's details for the public car page
// Responses are cached 15 min at the edge. Data read from the site is data: we only copy known fields.
export interface Env { CENTER: string; ORIGINS: string; RADIUS_KM: string; AI?: { run(model: string, input: unknown): Promise<any> } }

const UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36";
const SLUG = /^[a-z0-9-]{1,30}$/;
const OFFER = /^https:\/\/www\.autotrader\.ca\/offers\/[A-Za-z0-9_.~+%-]{10,400}$/;
const PAGES_PER_CALL = 3;

function nextData(html: string): any {
  const m = html.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);
  try { return m ? JSON.parse(m[1]) : null; } catch { return null; }
}
const size = (u: unknown, s: string) => String(u || "").replace(/\/\d{3,4}x\d{3,4}\.(webp|jpg)(\?.*)?$/, `/${s}.webp`);
const txt = (h: unknown) => String(h || "").replace(/<br\s*\/?>/gi, "\n").replace(/<[^>]+>/g, "").replace(/&#x27;/g, "'").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&nbsp;/g, " ").replace(/\n{3,}/g, "\n\n").trim();
const title = (s: unknown) => String(s || "").toLowerCase().replace(/(^|[\s-])(\S)/g, (m) => m.toUpperCase());
const prov = (code: unknown, zip: unknown) => { const c = String(code || "").toUpperCase(); if (/^[A-Z]{2}$/.test(c)) return c; return /^[GHJ]/i.test(String(zip || "").trim()) ? "QC" : ""; };

async function get(url: string): Promise<string | null> {
  const r = await fetch(url, { headers: { "user-agent": UA, "accept-language": "fr-CA,fr;q=0.9,en;q=0.8", accept: "text/html" }, redirect: "follow" });
  return r.ok ? r.text() : null;
}

function hit(x: any) {
  const ve = x.vehicle || {}, sl = x.seller || {}, lo = x.location || {}, pr = x.price || {};
  const det = Array.isArray(x.vehicleDetails) ? x.vehicleDetails : [];
  const d = (re: RegExp) => String((det.find((v: any) => re.test(String(v?.iconName || ""))) || {}).data || "");
  return {
    id: String(x.id), src: "autotrader", t: String(x.title || "").slice(0, 120), make: String(ve.make || ""), model: String(ve.model || ""),
    trim: String(ve.modelVersionInput || ve.motorTypeName || "").slice(0, 80), eng: String(ve.motorTypeName || "").trim().slice(0, 40), y: Number(ve.modelYear) || null,
    p: Number(pr.priceRaw) || null, msrp: Number(String(pr.suggestedRetailPrice || "").replace(/[^\d]/g, "")) || null, eval: typeof pr.priceEvaluation === "number" ? pr.priceEvaluation : null,
    k: Number(String(ve.mileageInKm || d(/mileage/)).replace(/[^\d]/g, "")) || null, tr: String(ve.transmission || d(/gear/)), fu: String(ve.fuel || d(/gas_pump/)), hp: /\d/.test(d(/speedometer/)) ? d(/speedometer/) : "",
    city: title(lo.city).slice(0, 60), pr: prov(lo.provinceCode, lo.zip), d: typeof lo.distanceToSearchLocationInKm === "number" ? lo.distanceToSearchLocationInKm : null,
    seller: String(sl.companyName || "").slice(0, 80), st: /priv/i.test(String(sl.type || "")) ? "private" : "dealer",
    img: (Array.isArray(x.images) ? x.images : []).slice(0, 4).map((u: unknown) => size(u, "640x480")), u: String(x.url || "").split("?")[0],
  };
}

async function search(q: URLSearchParams, env: Env) {
  const make = (q.get("make") || "").toLowerCase(), model = (q.get("model") || "").toLowerCase().replace(/\s+/g, "-");
  if ((make && !SLUG.test(make)) || (model && (!make || !SLUG.test(model)))) return { error: "bad query" };
  const cyl = q.get("cyl") || "";
  if (cyl && !/^(3|4|6|8|10plus)$/.test(cyl)) return { error: "bad query" };
  const start = Math.max(1, Math.min(50, Number(q.get("page")) || 1));
  const zip = String(env.CENTER || "").replace(/\s+/g, "").toUpperCase(), radius = Number(env.RADIUS_KM) || 100;
  const base = `https://www.autotrader.ca/cars/${make ? make + "/" : ""}${model ? model + "/" : ""}`;
  const out: any[] = []; let total: number | null = null, pages: number | null = null, last = start - 1;
  for (let page = start; page < start + PAGES_PER_CALL; page++) {
    const html = await get(`${base}?zip=${encodeURIComponent(zip)}&custtype=D${cyl ? "&cylinders=" + cyl : ""}&page=${page}`);
    const pp = html && nextData(html)?.props?.pageProps;
    if (!pp || !Array.isArray(pp.listings)) { if (page === start) return { error: "unavailable" }; break; }
    total = pp.numberOfResults ?? total; pages = pp.numberOfPages ?? pages; last = page;
    for (const x of pp.listings) { const h = hit(x); if (h.pr === "QC" && h.st === "dealer" && (h.d == null || h.d <= radius)) out.push(h); }
    // AutoTrader sorts by distance from the postal code: once a page is all beyond the radius, stop.
    if (pp.listings.every((x: any) => (x?.location?.distanceToSearchLocationInKm ?? 0) > radius)) { pages = page; break; }
    if (pages != null && page >= pages) break;
  }
  return { hits: out, total, next: pages != null && last < pages ? last + 1 : null, radiusKm: radius };
}

async function car(q: URLSearchParams) {
  const u = q.get("u") || "";
  if (!OFFER.test(u)) return { error: "bad url" };
  const html = await get(u);
  const L = html && nextData(html)?.props?.pageProps?.listingDetails;
  if (!L) return { error: "unavailable" };
  const ve = L.vehicle || {}, lo = L.location || {}, sl = L.seller || {}, pub = (L.prices && L.prices.public) || {};
  const eq: Record<string, string[]> = {};
  for (const [cat, items] of Object.entries(ve.equipment || {})) if (Array.isArray(items)) eq[cat] = items.map((i: any) => String(i?.id || "")).filter(Boolean).slice(0, 80);
  return {
    id: String(L.id), src: "autotrader", u, t: String(L.title || "").slice(0, 120), make: String(ve.make || ""), model: String(ve.model || ""), y: Number(ve.modelYear) || null,
    trim: String(ve.modelVersionInput || ve.motorTypeName || "").slice(0, 80), vin: String(ve.vin || L.vin || "").toUpperCase().slice(0, 17),
    p: Number(pub.priceRaw) || null, median: Number(pub.median) || null, cat: typeof pub.category === "number" ? pub.category : null,
    specs: { km: Number(ve.mileageInKmRaw) || null, body: ve.bodyType || "", color: ve.bodyColor || "", seats: ve.numberOfSeats || null, doors: ve.numberOfDoors || null,
      trans: ve.transmissionType || "", gears: ve.gears || null, drive: ve.driveTrain || "", fuel: ve.fuelCategory?.formatted || "", hp: ve.rawPowerInHp || null, kw: ve.rawPowerInKw || null,
      engine: ve.cylinderCapacity || "", cyl: ve.cylinders || null, upholstery: ve.upholsteryColor || "" },
    eq, desc: txt(L.description).slice(0, 6000), images: (Array.isArray(L.images) ? L.images : []).slice(0, 40).map((x: unknown) => size(x, "1280x960")),
    city: title(lo.city).slice(0, 60), seller: String(sl.companyName || sl.contactName || "").slice(0, 80), st: /priv/i.test(String(sl.type || "")) ? "private" : "dealer",
    listed: String(L.createdTimestampWithOffset || "").slice(0, 10), carfax: Boolean(L.vehicleReport?.carfax),
  };
}

// GET /models?make=audi → the make's models as AutoTrader lists them; cached 7 days.
async function models(q: URLSearchParams, env: Env) {
  const make = (q.get("make") || "").toLowerCase();
  if (!SLUG.test(make)) return { error: "bad query" };
  const html = await get(`https://www.autotrader.ca/cars/${make}/?zip=${encodeURIComponent(String(env.CENTER || "").replace(/\s+/g, ""))}`);
  const pp = html && nextData(html)?.props?.pageProps;
  const id = String(pp?.pageQuery?.mmmv || "").split("|")[0], list = pp?.taxonomy?.models?.[id];
  if (!Array.isArray(list)) return { error: "unavailable" };
  return { models: [...new Set(list.map((m: any) => String(m?.label || "")).filter(Boolean))].sort((a, b) => a.localeCompare(b, "en", { numeric: true })) };
}

const LANGS: Record<string, string> = { ro: "Romanian", en: "English", fr: "French" };
// GET /tr?u=<offer>&lang=ro → the seller's description translated by Workers AI (free daily allowance); cached 7 days.
async function tr(q: URLSearchParams, env: Env) {
  const lang = q.get("lang") || "";
  if (!LANGS[lang]) return { error: "bad lang" };
  const c: any = await car(q);
  if (c.error) return c;
  if (!c.desc || !env.AI) return { error: "unavailable" };
  const r = await env.AI.run("@cf/meta/llama-3.3-70b-instruct-fp8-fast", { max_tokens: 2500, messages: [
    { role: "system", content: q.get("full") === "1" ? `Translate the seller's listing of this used car into ${LANGS[lang]}, faithfully and completely, as a native speaker would write it. Keep every detail and the line breaks; translate equipment names too. If the listing is written twice (French and English), translate it only once. Plain text only, no comments.` : `You write the description of one used car for a car-import website, in ${LANGS[lang]}, for a buyer. Write natural, correct ${LANGS[lang]} as a native speaker would. Every word must be in ${LANGS[lang]}: translate the French and English equipment names too (for example toit panoramique, sunroof, sièges chauffants). Use only what the seller says about THIS car: what it is, its condition, history (owners, accidents, service), warranty, and its equipment. Ignore everything about the dealership itself: its name, other brands or models it sells, financing, inspections or services it offers to all customers, invitations to visit or call, addresses, phone numbers and prices. The listing is often written twice (French and English): use it once. Format: one to three short sentences, then the car's equipment as a list, one item per line starting with "• " (at most 10). Never invent anything. If the seller says almost nothing about the car, write one short sentence saying that. Plain text only, no title, no comments.` },
    { role: "user", content: `Car: ${[c.y, c.make, c.model].filter(Boolean).join(" ")}${c.specs?.km ? `, ${c.specs.km} km` : ""}.\n\nSeller's listing:\n${c.desc}` }] });
  const text = String(r?.response ?? r?.choices?.[0]?.message?.content ?? "").trim().slice(0, 8000);
  return text ? { text, lang } : { error: "unavailable" };
}

// Today's ECB rates (CAD and USD → EUR). The client sends the date in Romania as ?d=, so the 1-day cache turns over at 00:00.
async function rates() {
  const get = async (b: string) => (await (await fetch(`https://api.frankfurter.dev/v1/latest?base=${b}&symbols=EUR`)).json() as any).rates.EUR as number;
  const [cadEur, usdEur] = await Promise.all([get("CAD"), get("USD")]);
  if (!(cadEur > 0 && usdEur > 0)) return { error: "unavailable" };
  return { cadEur: Math.round(cadEur * 10000) / 10000, usdEur: Math.round(usdEur * 10000) / 10000 };
}

export default {
  async fetch(req: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(req.url), origin = req.headers.get("origin") || "";
    const allowed = String(env.ORIGINS || "").split(",").map(s => s.trim());
    const cors: Record<string, string> = { "access-control-allow-origin": allowed.includes(origin) ? origin : allowed[0], vary: "origin", "access-control-allow-methods": "GET" };
    if (req.method === "OPTIONS") return new Response(null, { headers: cors });
    if (req.method !== "GET") return new Response("method", { status: 405, headers: cors });
    const cache = caches.default, key = new Request(url.toString(), { method: "GET" });
    const hitC = await cache.match(key);
    if (hitC) { const r = new Response(hitC.body, hitC); Object.entries(cors).forEach(([k, v]) => r.headers.set(k, v)); return r; }
    let body: any;
    try {
      if (url.pathname === "/search") body = await search(url.searchParams, env);
      else if (url.pathname === "/car") body = await car(url.searchParams);
      else if (url.pathname === "/models") body = await models(url.searchParams, env);
      else if (url.pathname === "/tr") body = await tr(url.searchParams, env);
      else if (url.pathname === "/rates") body = await rates();
      else body = { error: "not found" };
    } catch { body = { error: "unavailable" }; }
    const status = body.error ? (body.error === "unavailable" ? 502 : 400) : 200;
    const res = new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": status === 200 ? `public, max-age=${url.pathname === "/tr" || url.pathname === "/models" ? 604800 : url.pathname === "/rates" ? 86400 : 900}` : "no-store", ...cors } });
    if (status === 200) ctx.waitUntil(cache.put(key, res.clone()));
    return res;
  },
};
