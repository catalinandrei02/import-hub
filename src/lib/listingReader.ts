// Reads a car listing page: details and photo links. Used by the "Add to Import Hub" bookmark and by the Chrome
// extension (extension/reader.js is generated from this file by `npm run build:ext`). No imports on purpose.
/** eq equipment, cf Carfax links, h history (CarGurus), tr version text (trim hint), u link, t title, p price, k km, y year, v VIN, s seller, l city, st seller type ("dealer"|"private"|""), i photo links. */
export interface ListingData {
  u: string; t: string; p: string; k: string; y: string; v: string; s: string; l: string; st?: string; tr?: string; i: string[];
  /** equipment ("dotări"), Carfax report links, CarGurus vehicle history flags */
  eq?: string[]; cf?: string[]; h?: { damaged?: boolean; accidents?: boolean; scrapped?: boolean; imported?: boolean; exported?: boolean };
  /** price history from the site ([date, price] pairs, CarGurus) and days listed there */
  ph?: [string, string | number][]; dl?: number;
}

/**
 * Self-contained on purpose: its source text becomes the bookmark, so it must not use anything from outside the function.
 * With `base` it opens Import Hub; without, it returns what it found (used by the tests).
 */
export function readListing(base?: string): ListingData | void {
  const doc = document;
  const text = (doc.body && doc.body.innerText) || "";
  const flat = (x: any): any[] => (Array.isArray(x) ? x.flatMap(flat) : x && x["@graph"] ? flat(x["@graph"]) : x ? [x] : []);
  const ld: any[] = [];
  doc.querySelectorAll('script[type="application/ld+json"]').forEach(s => { try { ld.push(...flat(JSON.parse(s.textContent || ""))); } catch { /* skip broken blocks */ } });
  const isCar = (o: any) => /Car|Vehicle|Product|Offer/i.test(String([].concat(o && o["@type"]).join(" ")));
  const v: any = ld.find(o => /Car|Vehicle/i.test(String([].concat(o["@type"]).join(" ")))) || ld.find(isCar) || {};
  const offer: any = [].concat(v.offers || (/Offer/.test(String(v["@type"])) ? v : []))[0] || {};
  const meta = (p: string) => { const m = doc.querySelector(`meta[property="${p}"],meta[name="${p}"]`); return (m && m.getAttribute("content")) || ""; };
  // Photos: every size variant of one picture counts once (the largest wins). Sources, best first: the listing's
  // structured data, og:image, the gallery on the page (lazy-loaded pictures too), then the gallery array that
  // listing sites embed in their page scripts, read only around the main photo so "similar cars" are left out.
  const found: { k: string; u: string; w: number; o: number }[] = [];
  const bad = /logo|icon|sprite|avatar|badge|placeholder|favicon|banner|flag|staticmap|maps\.|\.svg|\.gif|pixel|tracking|1x1/i;
  const sizeOf = (u: string) => { const m = u.match(/(\d{3,4})x\d{3,4}/) || u.match(/[?&](?:w|width|size|imwidth)=(\d+)/i) || u.match(/[/_-][sw]-?l?(\d{3,4})\b/i); return m ? +m[1] : 0; };
  const keyOf = (u: string) => u.replace(/^https?:/, "").split(/[?#]/)[0].replace(/[-_]?\d{3,4}x\d{3,4}/g, "").replace(/[/_-][sw]-?l?\d{3,4}(?=[._/])/gi, "").toLowerCase();
  const add = (raw: any, w = 0) => {
    let u = typeof raw === "string" ? raw : raw && (raw.url || raw.contentUrl);
    if (!u) return;
    u = String(u).replace(/\\u002F/gi, "/").replace(/\\\//g, "/").replace(/&amp;/g, "&").trim();
    if (u.startsWith("//")) u = "https:" + u;
    if (!/^https?:\/\//.test(u) || bad.test(u)) return;
    const k = keyOf(u), sz = Math.max(w, sizeOf(u)), have = found.find(f => f.k === k);
    if (!have) found.push({ k, u, w: sz, o: found.length });
    else if (sz > have.w) { have.u = u; have.w = sz; }
  };
  const best = (set: string) => { let u = "", w = -1; set.split(/,\s+/).forEach(part => { const [src, d] = part.trim().split(/\s+/); const n = parseFloat(d || "1") * (/x$/.test(d || "") ? 1000 : 1); if (src && n > w) { u = src; w = n; } }); return { u, w }; };
  [].concat(v.image || []).forEach(x => add(x, 1000));
  add(meta("og:image"), 900); add(meta("twitter:image"), 800);
  const all = Array.from(doc.querySelectorAll("img, picture source")) as any[];
  const gallery = new Set<Element>();
  const up = (el: Element | null, n: number, fn: (e: Element) => void) => { for (let i = 0; el && i < n; i++, el = el.parentElement) fn(el); };
  const src = (im: any) => { const set = im.getAttribute("srcset") || im.getAttribute("data-srcset") || ""; const b = set ? best(set) : { u: "", w: 0 }; return { u: b.u || im.currentSrc || im.getAttribute("data-src") || im.getAttribute("data-lazy-src") || im.getAttribute("data-original") || im.src || "", w: b.w > 10 ? b.w : 0 }; };
  all.filter(im => im.tagName === "IMG" && (im.naturalWidth || im.width) >= 480 && (im.naturalHeight || im.height) >= 300)
    .sort((a, b) => (b.naturalWidth || b.width) - (a.naturalWidth || a.width))
    .forEach(im => { const s = src(im); add(s.u, Math.max(s.w, im.naturalWidth || im.width)); up(im.parentElement, 5, e => gallery.add(e)); });
  // Pictures that have not loaded yet (carousels) count when they sit in the same gallery as a large photo.
  all.forEach(im => { let inG = false; up(im.parentElement, 5, e => { if (gallery.has(e)) inG = true; }); if (inG) { const s = src(im); add(s.u, s.w); } });
  doc.querySelectorAll('link[rel="preload"][as="image"]').forEach(l => add(l.getAttribute("href") || best(l.getAttribute("imagesrcset") || "").u, 600));
  const main = found[0];
  if (main && found.length < 40) {
    const urlRe = /https?:(?:\\?\/){2}[^"'\s<>()]+?\.(?:jpe?g|webp|png)(?:\?[^"'\s<>]*)?/gi;
    const host = main.u.split("/")[2];
    doc.querySelectorAll("script:not([src])").forEach(sc => {
      const txt = sc.textContent || "";
      if (txt.length < 200 || !txt.includes(host)) return;
      const hits: { u: string; i: number }[] = []; let m: RegExpExecArray | null;
      urlRe.lastIndex = 0;
      while ((m = urlRe.exec(txt))) hits.push({ u: m[0], i: m.index });
      const at = hits.findIndex(h => keyOf(h.u.replace(/\\\//g, "/")) === main.k);
      if (at < 0) return;
      // Walk out from the main photo while the links stay close together (one gallery array) and on the same host.
      const near = (a: { u: string; i: number }, b: { u: string; i: number }) => Math.abs(a.i - b.i) < 5000 && b.u.replace(/\\\//g, "/").split("/")[2] === host;
      let lo = at, hi = at;
      while (lo > 0 && near(hits[lo], hits[lo - 1])) lo--;
      while (hi < hits.length - 1 && near(hits[hi], hits[hi + 1])) hi++;
      hits.slice(lo, hi + 1).forEach(h => add(h.u));
    });
  }
  // Sites that name sizes in the link (…-152x114.jpg / …-1024x768.jpg) have every size of every photo: use the largest
  // size seen on that host for all its photos, so thumbnails don't end up as blurry main photos.
  // Sizes as "-1024x768.jpg" (CarGurus) or as a path part "/1120x630/123.JPG" (HGregoire) both count.
  const dim = /([-/])(\d{2,4})x(\d{2,4})(\.(?:jpe?g|webp|png)\b|\/)/i;
  const top: Record<string, [number, number]> = {};
  found.forEach(f => { const m = f.u.match(dim), h = f.u.split("/")[2]; if (m && (!top[h] || +m[2] > top[h][0])) top[h] = [+m[2], +m[3]]; });
  found.forEach(f => { const m = f.u.match(dim), h = f.u.split("/")[2]; if (m && top[h]) f.u = f.u.replace(dim, m[1] + top[h][0] + "x" + top[h][1] + m[4]); });
  const imgs = found.sort((a, b) => a.o - b.o).map(f => f.u);
  const vinRe = /\b([A-HJ-NPR-Z0-9]{17})\b/;
  const near = text.match(/(?:VIN|NIV|Vehicle Identification)[^A-Z0-9]{0,12}([A-HJ-NPR-Z0-9]{17})/i);
  const vin = String(v.vehicleIdentificationNumber || (near && near[1]) || (text.match(/\bWA1[A-HJ-NPR-Z0-9]{14}\b/) || [])[0] || (text.match(vinRe) || [])[1] || "").toUpperCase();
  const odo = v.mileageFromOdometer || {};
  // km: next to a "Mileage" label, else in the page title (sites put it there), else the first "… km" in the text.
  const kmText = text.match(/(?:mileage|kilom[eé]trage|odometer|odom[eè]tre)[^\d]{0,30}(\d[\d\s.,]{0,9})\s*km/i)
    || String(doc.title).match(/(\d[\d\s.,]{2,9})\s*km/i) || text.match(/(\d[\d\s.,]{2,9})\s*(?:km|kilom)/i);
  const title = String(v.name || meta("og:title") || doc.title || "").trim();
  const year = String(v.vehicleModelDate || v.modelDate || v.productionDate || (title.match(/\b(19|20)\d{2}\b/) || [""])[0]);
  const seller = offer.seller || v.seller || {};
  const addr = (seller.address && (seller.address.addressLocality || seller.address.addressRegion)) || "";
  // Sites whose own page data is better than anything above (checked on real listings, Nov 2026).
  const site: any = {};
  const json = (start: string) => { const sc = Array.from(doc.querySelectorAll("script:not([src])")).find(x => (x.textContent || "").startsWith(start)); if (!sc) return null; try { return JSON.parse((sc.textContent || "").slice(start.length).replace(/^\s*=\s*/, "").replace(/;\s*$/, "")); } catch { return null; } };
  const titleCase = (x: any) => String(x || "").toLowerCase().replace(/(^|[\s-])(\S)/g, (m: string) => m.toUpperCase());
  try { // CarGurus (Remix): listingImages has every photo at its largest size (1024x768)
    const ctx: any = (window as any).__remixContext || json("window.__remixContext");
    const rd: any = Object.values((ctx && ctx.state && ctx.state.loaderData) || {}).find((x: any) => x && x.listingImages && x.data && x.data.listing);
    if (rd) {
      const L = rd.data.listing, lf = (rd.leadForm && rd.leadForm.listing) || {}, sl = rd.data.seller || {};
      Object.assign(site, { t: lf.yearMakeModelTrim || rd.listingTitle, p: lf.price, k: (L.mileage && L.mileage.value) || lf.mileage, v: L.vin && L.vin.value,
        s: sl.name, l: (sl.address && sl.address.city) || lf.city, st: /priv/i.test(String(sl.sellerType || "")) ? "private" : sl.name ? "dealer" : "",
        i: rd.listingImages.map((x: any) => x && x.url).filter(Boolean),
        eq: Array.isArray(L.options) ? L.options.map((o: any) => (o && typeof o === "object" ? o.label : o)).filter(Boolean) : undefined });
      // Price history with dates (checked Nov 2026): loaderData[...].history = { priceHistory: [["2026-05-06","$33,974"], …], daysOnCarGurus }
      if (rd.history && Array.isArray(rd.history.priceHistory)) site.ph = rd.history.priceHistory.filter((x: any) => Array.isArray(x) && x.length >= 2).slice(0, 60);
      if (rd.history && typeof rd.history.daysOnCarGurus === "number") site.dl = rd.history.daysOnCarGurus;
      const vh = L.vehicleHistory;
      if (vh && typeof vh === "object") site.h = { damaged: !!vh.damaged, accidents: !!vh.hasMultipleAccident, scrapped: !!vh.scrapped, imported: !!vh.imported, exported: !!vh.exported };
      site.y = (String(site.t || "").match(/\b(19|20)\d{2}\b/) || [""])[0];
    }
  } catch { /* page changed: fall back to the generic reading */ }
  try { // AutoTrader.ca (Next.js): listingDetails.images, served up to 1920 px
    const nd: any = JSON.parse((doc.getElementById("__NEXT_DATA__") || {} as any).textContent || "null");
    const L: any = nd && nd.props && nd.props.pageProps && nd.props.pageProps.listingDetails;
    if (L && Array.isArray(L.images) && L.images.length) {
      const ve = L.vehicle || {}, sl = L.seller || {};
      Object.assign(site, { t: L.title || [ve.modelYear, ve.make, ve.model, ve.modelVersionInput].filter(Boolean).join(" "), p: (L.prices && L.prices.public && L.prices.public.price) || (L.price && L.price.priceFormatted),
        k: ve.mileageInKmRaw, y: ve.modelYear, tr: ve.modelVersionInput, v: ve.vin, s: sl.companyName || sl.contactName, l: titleCase(L.location && L.location.city),
        st: sl.isDealer === false ? "private" : "dealer", i: L.images.map((u: any) => String(u).replace(/\d{3,4}x\d{3,4}(\.\w+)$/, "1920x1440$1")) });
    }
  } catch { /* fall back */ }
  // Equipment ("dotări"): CarGurus options above, else the lists under equipment-like headings on dealer sites
  // (checked on HGregoire: h4 "Confort" / "Sécurité" / "Divertissement" … each followed by a <ul>).
  const eq: string[] = [];
  const addEq = (x: any) => { const s = String(x || "").replace(/\s+/g, " ").trim(); if (s && s.length <= 80 && !eq.some(e => e.toLowerCase() === s.toLowerCase())) eq.push(s); };
  if (site.eq && site.eq.length) site.eq.forEach(addEq);
  else {
    const EQH = /[ée]quipement|equipment|options?\b|caract[ée]ristiques|features|confort|comfort|s[ée]curit[ée]|safety|divertissement|entertainment|technolog|ext[ée]rieur|int[ée]rieur|exterior|interior|\bextra\b|toit|roof|commodit|convenience|audio/i;
    Array.from(doc.querySelectorAll("h2,h3,h4,h5,h6,dt,strong,[class*=title],[class*=heading]")).forEach(hd => {
      const txt = (hd.textContent || "").trim();
      if (!txt || txt.length > 40 || !EQH.test(txt)) return;
      let box: Element | null = hd.parentElement;
      for (let i = 0; i < 3 && box && !box.querySelector("li"); i++) box = box.parentElement;
      if (!box) return;
      const lis = Array.from(box.querySelectorAll("li"));
      if (lis.length > 150) return; // that's a whole page, not one list
      lis.forEach(li => { if (!li.querySelector("a[href], button, input")) addEq(li.textContent); });
    });
  }
  // Carfax report links anywhere on the page (dealer sites often have one; CarGurus doesn't).
  const cf: string[] = [];
  Array.from(doc.querySelectorAll("a[href], iframe[src]")).forEach((a: any) => {
    const u = String(a.href || a.src || "");
    try { const x = new URL(u); if (/(^|\.)carfax\.(ca|com)$/i.test(x.hostname) && (x.pathname.length > 1 || x.search) && !/\.(png|jpe?g|svg|gif)$/i.test(x.pathname) && !cf.includes(u)) cf.push(u); } catch { /* not a URL */ }
  });
  // Price written on the page ("27 992 $", "$27,992") when there's no structured price (HGregoire).
  const priceEl = Array.from(doc.querySelectorAll("h1,h2,h3,h4,strong,[class*=price]")).map(e => (e.textContent || "").trim()).find(x => /^(\$\s?)?\d{1,3}([\s\u202f\u00a0.,]\d{3})+(\s?\$)?$/.test(x));
  const pickS = (a: any, b: any) => String(a != null && a !== "" ? a : b != null ? b : "");
  const svin = String(site.v || "").toUpperCase();
  const data = {
    u: location.href.split("#")[0], t: pickS(site.t, title).slice(0, 120), p: pickS(site.p, offer.price || v.price || meta("product:price:amount") || priceEl || ""),
    k: pickS(site.k, odo.value || (kmText ? kmText[1] : "")), y: pickS(site.y, year), v: svin.length === 17 ? svin : vin.length === 17 ? vin : "",
    s: pickS(site.s, seller.name || meta("og:site_name") || "").slice(0, 80), l: pickS(site.l, addr).slice(0, 60), st: String(site.st || ""), tr: String(site.tr || "").slice(0, 80),
    i: (site.i && site.i.length ? site.i : imgs).slice(0, 40), eq: eq.slice(0, 150), cf: cf.slice(0, 5), h: site.h, ph: site.ph, dl: site.dl,
  };
  if (!base) return data;
  window.open(base + "#/clients?add=" + encodeURIComponent(JSON.stringify(data)), "_blank");
}


/** One result on a listing site's search page (CarGurus.ca: window.__remixContext → loaderData[...] .search.tiles). */
/** d = distance from the search centre in km; u = the listing link; src = the site; tr transmission, fu fuel, co colour,
 *  dl days listed, p0 original price (a drop when above p) — each "" / null when the site doesn't say. */
export interface SearchHit { id: string; t: string; v: string; p: number | null; k: number | null; d: number | null; s: string; st: string; l: string; o: string[]; i: string; u?: string; src?: string;
  tr?: string; fu?: string; co?: string; dl?: number | null; p0?: number | null;
  /** province code ("QC") from the site, or from the postal code's first letter (G, H, J = Québec); "" if unknown */
  pr?: string }
export interface SearchData { u: string; total: number | null; hits: SearchHit[]; blocked?: boolean }

/**
 * Reads a search results page. Self-contained like readListing (its source text runs in the extension's tab).
 * Checked on a real CarGurus.ca page, Nov 2026. `blocked` = the page has no results data (e.g. an anti-bot check).
 */
export async function readSearch(): Promise<SearchData> {
  const doc = document;
  const out: SearchData = { u: location.href.split("#")[0], total: null, hits: [] };
  const json = (start: string) => { const sc = Array.from(doc.querySelectorAll("script:not([src])")).find(x => (x.textContent || "").startsWith(start)); if (!sc) return null; try { return JSON.parse((sc.textContent || "").slice(start.length).replace(/^\s*=\s*/, "").replace(/;\s*$/, "")); } catch { return null; } };
  const num = (x: any) => { const n = Number(String(x ?? "").replace(/[^\d]/g, "")); return n || null; };
  const titleCase = (x: any) => String(x || "").toLowerCase().replace(/(^|[\s-])(\S)/g, (m: string) => m.toUpperCase());
  const prov = (code: any, zip: any) => { const c = String(code || "").toUpperCase(); if (/^[A-Z]{2}$/.test(c)) return c; const z = String(zip || "").trim().toUpperCase()[0] || ""; return /[GHJ]/.test(z) ? "QC" : z ? "OUT" : ""; };
  // AutoTrader.ca (Next.js, checked Dec 2026): __NEXT_DATA__ → props.pageProps.listings[], each with
  // location.distanceToSearchLocationInKm from the ?zip= postal code; pages 2–3 are read with fetch from this page.
  const atList = (nd: any) => (nd && nd.props && nd.props.pageProps && Array.isArray(nd.props.pageProps.listings) ? nd.props.pageProps : null);
  const ndEl = doc.getElementById("__NEXT_DATA__");
  let at: any = null; try { at = atList(JSON.parse((ndEl && ndEl.textContent) || "null")); } catch { at = null; }
  if (at) {
    out.total = typeof at.numberOfResults === "number" ? at.numberOfResults : null;
    let all: any[] = at.listings.slice();
    const first = Number(new URL(location.href).searchParams.get("page")) || 1;
    for (const page of [first + 1, first + 2]) {
      if (out.total != null && all.length >= out.total) break;
      try {
        const u = new URL(location.href); u.searchParams.set("page", String(page));
        const html = await (await fetch(u.toString(), { credentials: "include" })).text();
        const m = html.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);
        const more = m ? atList(JSON.parse(m[1])) : null;
        if (!more || !more.listings.length) break;
        all = all.concat(more.listings);
      } catch { break; }
    }
    const seen: Record<string, boolean> = {};
    for (const x of all) {
      if (!x || !x.id || seen[x.id]) continue; seen[x.id] = true;
      const ve = x.vehicle || {}, sl = x.seller || {}, lo = x.location || {};
      const det = (Array.isArray(x.vehicleDetails) ? x.vehicleDetails : []) as any[];
      const km = det.map((v: any) => String(v && v.data || "")).find((v: string) => /km/i.test(v));
      const detOf = (re: RegExp) => String((det.find((v: any) => re.test(String(v && (v.iconName || v.ariaLabel) || ""))) || {}).data || "");
      const img = (Array.isArray(x.images) ? x.images : [])[0];
      out.hits.push({
        id: String(x.id), t: String(x.title || [ve.modelYear, ve.make, ve.model, ve.motorTypeName].filter(Boolean).join(" ")).slice(0, 120), v: String(ve.vin || x.vin || "").toUpperCase(),
        p: (x.price && (x.price.priceRaw || num(x.price.priceFormatted))) || null, k: num(km), d: typeof lo.distanceToSearchLocationInKm === "number" ? lo.distanceToSearchLocationInKm : null,
        s: String((sl.dealer && sl.dealer.companyName) || sl.companyName || "").slice(0, 80), st: /priv/i.test(String(sl.type || "")) ? "private" : "dealer",
        l: titleCase(lo.city).slice(0, 60), o: [], i: img ? String(img).replace(/\d{3,4}x\d{3,4}(\.\w+)$/, "1920x1440$1") : "", u: String(x.url || "").split("?")[0], src: "autotrader",
        pr: prov(lo.provinceCode, lo.zip),
        tr: String(ve.transmission || detOf(/gear/i)), fu: String(ve.fuel || detOf(/gas_pump|fuel/i)), co: String(ve.bodyColor || ve.color || ""), dl: null, p0: null,
      });
    }
    return out;
  }
  // CarGurus.ca (Remix): window.__remixContext → loaderData[...].search.tiles; distance in km from ?zip=.
  const ctx: any = (window as any).__remixContext || json("window.__remixContext");
  const r: any = Object.values((ctx && ctx.state && ctx.state.loaderData) || {}).find((x: any) => x && x.search && Array.isArray(x.search.tiles));
  if (!r) { out.blocked = true; return out; }
  out.total = typeof r.search.totalListings === "number" ? r.search.totalListings : null;
  for (const tile of r.search.tiles) {
    const x: any = tile && /LISTING/.test(String(tile.type)) ? tile.data : null;
    if (!x || !x.id) continue;
    const m = x.mileage || {}, sd = x.sellerDto || {}, pr = x.priceDto || {};
    const km = typeof m.value === "number" ? (/MILE/i.test(String(m.unit)) ? Math.round(m.value * 1.609) : m.value) : null;
    out.hits.push({
      id: String(x.id), t: String(x.yearMakeModelTrim || x.listingTitle || "").slice(0, 120), v: String(x.vin || "").toUpperCase(),
      p: typeof pr.current === "number" ? pr.current : null, k: km, d: typeof x.distance === "number" ? Math.round(x.distance) : null, // cargurus.ca: km (the page shows "21 km away")
      s: String(sd.serviceProviderName || sd.name || "").slice(0, 80),
      st: /priv/i.test(String(sd.sellerType || sd.type || "")) || sd.privateSeller === true || sd.isPrivate === true ? "private" : "dealer",
      l: String((sd.address && sd.address.city) || sd.city || "").slice(0, 60), pr: prov(sd.region, sd.postalCode),
      o: Array.isArray(x.options) ? x.options.map(String).slice(0, 60) : [], i: String((x.pictureData && x.pictureData.url) || ""),
      u: location.origin + "/details/" + x.id, src: "cargurus",
      tr: String(x.localizedTransmission || x.transmission || ""), fu: String(x.fuelType || (x.engine && x.engine.fuelType) || ""), // fuelDto is consumption only
      co: String((x.exteriorColor && typeof x.exteriorColor === "object" ? x.exteriorColor.normalized || x.exteriorColor.name : x.exteriorColor) || ""), dl: typeof x.daysOnMarket === "number" ? x.daysOnMarket : null, p0: typeof pr.original === "number" ? pr.original : null,
    });
  }
  return out;
}
