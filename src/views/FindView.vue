<script setup lang="ts">
// Search engine (members only): type any make and model, get live results from AutoTrader.ca and CarGurus.ca around a
// postal code, Québec only, with the sites' filters, as photo cards. Data is read through the Chrome extension.
// The daily auto-search settings live on #/search/settings (SearchView.vue).
import { computed, reactive, ref, watch } from "vue";
import { canWrite, state } from "../data/store";
import type { SearchSettings } from "../data/types";
import { detailUrl, postalOf, searchNeedsUpdate, searchUrls, skipReason } from "../lib/priceCheck";
import type { SearchHit } from "../lib/listingReader";
import { hasExtension, searchWithExtension } from "../lib/extension";
import { findSaved, ACC_RE, CAM_RE } from "../lib/importer";
import { cad, fmt } from "../lib/format";
import { fill, t } from "../i18n";
import { ui } from "../ui";
import HeroSection from "../components/HeroSection.vue";
import StatusBanner from "../components/StatusBanner.vue";
import AIcon from "../components/AIcon.vue";

const L = computed(() => t.value.live);
const SITE: Record<string, string> = { cargurus: "CarGurus", autotrader: "AutoTrader" };
const DEF = { q: "", postal: "", radius: "100", yearMin: "", yearMax: "", priceMin: "", priceMax: "", kmMax: "", trim: "", seller: "", trans: "", awd: false, fuel: "", color: "", maxDays: "", drop: false, eq: [] as string[], sort: "distance" };
const load = (): typeof DEF => { try { return { ...DEF, ...JSON.parse(localStorage.getItem("hub-find") || "{}") }; } catch { return { ...DEF }; } };
const f = reactive<typeof DEF>(load());
if (!f.q) f.q = state.search.model || "Audi Q5";
if (!f.postal) f.postal = state.search.center || "";
watch(f, v => { try { localStorage.setItem("hub-find", JSON.stringify(v)); } catch { /* ignore */ } }, { deep: true });
const n = (x: unknown) => Number(String(x ?? "").replace(/[^\d]/g, "")) || null;
const settings = computed<SearchSettings>(() => ({ ...state.search, enabled: true, model: f.q.trim(), center: f.postal, radiusKm: n(f.radius) || 100,
  yearMin: n(f.yearMin), yearMax: n(f.yearMax), maxPrice: n(f.priceMax), maxKm: n(f.kmMax), trims: [], mustAcc: false, must360: false,
  dealers: f.seller !== "private", privates: f.seller !== "dealer", exclude: state.search.exclude || "", sources: ["cargurus", "autotrader"] }));
const urls = computed(() => searchUrls(settings.value));
const ready = computed(() => hasExtension.value && !searchNeedsUpdate() && !!postalOf(settings.value) && urls.value.length > 0);

const hits = ref<SearchHit[]>([]), busy = ref(""), blocked = ref<string[]>([]), searched = ref(false), atPage = ref(0), atTotal = ref(0);
function merge(list: SearchHit[], src: string) {
  for (const h of list) if (!skipReason(h, settings.value) && !hits.value.some(x => (x.src === (h.src || src) && x.id === h.id) || (h.v && x.v === h.v) || detailUrl(x) === detailUrl(h))) hits.value.push({ ...h, src: h.src || src });
}
async function go() {
  if (!ready.value || busy.value) return;
  hits.value = []; blocked.value = []; searched.value = true; atPage.value = 0;
  for (const { src, url } of urls.value) {
    busy.value = SITE[src];
    const d = await searchWithExtension(url);
    if (!d || d.blocked) { blocked.value.push(SITE[src]); continue; }
    if (src === "autotrader") { atPage.value = 3; atTotal.value = d.total || 0; }
    merge(d.hits, src);
  }
  busy.value = "";
}
const canMore = computed(() => atPage.value > 0 && atPage.value * 28 < atTotal.value);
async function more() {
  const at = urls.value.find(u => u.src === "autotrader");
  if (!at || busy.value) return;
  busy.value = "AutoTrader";
  const u = new URL(at.url); u.searchParams.set("page", String(atPage.value + 1));
  const d = await searchWithExtension(u.toString());
  if (d && !d.blocked) { merge(d.hits, "autotrader"); atPage.value += 3; } else blocked.value.push("AutoTrader");
  busy.value = "";
}

// Site-style filters, applied instantly to what was found.
const EQ: Record<string, RegExp> = { acc: ACC_RE, cam: CAM_RE, heat: /heated seat|si[eè]ges? chauffants/i, vent: /ventilated|cooled seat|ventil[ée]s/i, pano: /panoram|sunroof|moonroof|toit ouvrant/i,
  nav: /navigation|gps/i, carplay: /carplay|android auto/i, bo: /bang|olufsen|b&o/i, hud: /head[- ]?up|t[êe]te haute/i, leather: /leather|cuir/i };
const AWD = /quattro|awd|all[- ]wheel|4matic|xdrive|4x4|4wd|int[ée]grale/i;
const FUEL: Record<string, RegExp> = { gas: /gas|petrol|essence/i, diesel: /diesel|tdi/i, hybrid: /hybrid|hybride|tfsi e\b|phev/i, electric: /electric|électrique|e-tron/i };
const text = (h: SearchHit) => [h.t, ...(h.o || [])].join(" ");
const shown = computed(() => {
  const list = hits.value.filter(h => {
    if (n(f.priceMin) && (h.p ?? 0) < n(f.priceMin)!) return false;
    if (f.trim && !h.t.toLowerCase().includes(f.trim.toLowerCase())) return false;
    if (f.trans && h.tr && (f.trans === "auto" ? !/auto/i.test(h.tr) : /auto/i.test(h.tr))) return false;
    if (f.awd && !AWD.test(text(h))) return false;
    if (f.fuel && h.fu && !FUEL[f.fuel].test(h.fu + " " + h.t)) return false;
    if (f.color && !(h.co || "").toLowerCase().includes(f.color.toLowerCase())) return false;
    if (n(f.maxDays) && h.dl != null && h.dl > n(f.maxDays)!) return false;
    if (f.drop && !(h.p0 && h.p && h.p0 > h.p)) return false;
    if ((h.o || []).length && f.eq.some(k => !EQ[k].test(text(h)))) return false;
    return true;
  });
  const key: Record<string, (h: SearchHit) => number> = { distance: h => h.d ?? 999, price: h => h.p ?? 1e9, km: h => h.k ?? 1e9, year: h => -(+(h.t.match(/\b(19|20)\d{2}\b/) || [0])[0]), newest: h => h.dl ?? 9999, drop: h => -((h.p0 || 0) - (h.p || 0)) };
  return list.slice().sort((a, b) => key[f.sort](a) - key[f.sort](b));
});
const reset = () => Object.assign(f, { ...DEF, q: f.q, postal: f.postal, radius: f.radius, eq: [] });
const saved = (h: SearchHit) => findSaved(state.cars, { vin: h.v, url: detailUrl(h) });
const add = (h: SearchHit) => (ui.dialog = { kind: "car", car: { url: detailUrl(h) }, autoFill: true });
const open = (id: string) => { ui.selCar = id; ui.detail = true; };
const year = (h: SearchHit) => (h.t.match(/\b(19|20)\d{2}\b/) || [""])[0];
</script>

<template>
  <HeroSection small :title="L.engineH">
    <form class="se-bar" role="search" novalidate autocomplete="off" @submit.prevent="go">
      <label class="se-q"><span class="sr-only">{{ L.qPh }}</span><AIcon name="search" /><input id="se-q" v-model="f.q" type="search" :placeholder="L.qPh"></label>
      <label class="se-pc"><span class="sr-only">{{ L.postal }}</span><input id="se-postal" v-model="f.postal" :placeholder="L.centerPh" maxlength="7"></label>
      <label class="se-r"><span class="sr-only">{{ L.radius }}</span><select id="se-radius" v-model="f.radius"><option v-for="r in ['25', '50', '100', '150', '250']" :key="r" :value="r">{{ r }} km</option></select></label>
      <button class="cta" type="submit" data-act="se-go" :disabled="!ready || !!busy">{{ busy ? fill(L.running, { s: busy }) : L.go }}</button>
    </form>
  </HeroSection>

  <div class="content solo"><div class="main">
    <StatusBanner />
    <p v-if="!hasExtension" class="note pb-warn">{{ L.needExt }}</p>
    <p v-else-if="searchNeedsUpdate()" class="note pb-warn">{{ L.update }}</p>
    <p v-if="!postalOf(settings)" class="note pb-warn">{{ L.needPostal }}</p>
    <p v-if="!urls.some(u => u.src === 'cargurus')" class="note">{{ L.cgNote }}</p>
    <p v-for="b in blocked" :key="b" class="note pb-warn">{{ fill(L.blocked, { s: b }) }}</p>

    <div class="se">
      <aside class="se-side glass pad" :aria-label="L.f.h">
        <div class="se-row"><label>{{ L.f.sort }}<select v-model="f.sort"><option v-for="(v, k) in L.f.sorts" :key="k" :value="k">{{ v }}</option></select></label></div>
        <div class="se-row two"><label>{{ L.yearMin }}<input v-model="f.yearMin" inputmode="numeric"></label><label>{{ L.yearMax }}<input v-model="f.yearMax" inputmode="numeric"></label></div>
        <div class="se-row two"><label>{{ L.f.priceMin }}<input v-model="f.priceMin" inputmode="numeric" placeholder="CAD"></label><label>{{ L.priceMax }}<input v-model="f.priceMax" inputmode="numeric" placeholder="CAD"></label></div>
        <div class="se-row"><label>{{ L.kmMax }}<input v-model="f.kmMax" inputmode="numeric" placeholder="km"></label></div>
        <div class="se-row"><label>{{ L.trim }}<input v-model="f.trim" :placeholder="L.trimPh"></label></div>
        <div class="se-row"><label>{{ L.seller }}<select v-model="f.seller"><option value="">{{ L.f.any }}</option><option value="dealer">{{ L.dealer }}</option><option value="private">{{ L.private }}</option></select></label></div>
        <div class="se-row"><label>{{ L.f.trans }}<select v-model="f.trans"><option value="">{{ L.f.any }}</option><option value="auto">{{ L.f.auto }}</option><option value="manual">{{ L.f.manual }}</option></select></label></div>
        <div class="se-row"><label>{{ L.f.fuel }}<select v-model="f.fuel"><option value="">{{ L.f.any }}</option><option v-for="(v, k) in L.f.fuels" :key="k" :value="k">{{ v }}</option></select></label></div>
        <div class="se-row two"><label>{{ L.f.color }}<input v-model="f.color" :placeholder="L.f.colorPh"></label><label>{{ L.f.maxDays }}<input v-model="f.maxDays" inputmode="numeric"></label></div>
        <label class="se-ck"><input v-model="f.awd" type="checkbox"> {{ L.f.awd }}</label>
        <label class="se-ck"><input v-model="f.drop" type="checkbox"> {{ L.f.drop }}</label>
        <div class="se-eq"><span class="note">{{ L.f.eq }}</span>
          <button v-for="(v, k) in L.f.eqs" :key="k" type="button" class="chip" :class="{ on: f.eq.includes(k) }" :aria-pressed="f.eq.includes(k)" @click="f.eq = f.eq.includes(k) ? f.eq.filter((x: string) => x !== k) : [...f.eq, k]">{{ v }}</button></div>
        <button class="link" type="button" @click="reset">{{ L.f.reset }}</button>
        <RouterLink class="link" to="/search/settings">{{ L.settings }} →</RouterLink>
      </aside>

      <section class="se-res" aria-live="polite">
        <p v-if="searched" class="note"><b>{{ fill(L.results, { n: shown.length }) }}</b><template v-if="shown.length !== hits.length"> · {{ fill(L.f.of, { n: hits.length }) }}</template></p>
        <p v-else class="note">{{ L.engineLead }}</p>
        <p v-if="searched && !busy && !shown.length" class="note">{{ L.none }}</p>
        <div class="se-grid">
          <article v-for="h in shown" :key="(h.src || '') + h.id" class="se-card" :data-src="h.src">
            <a class="se-img" :href="detailUrl(h)" target="_blank" rel="noopener noreferrer">
              <img v-if="h.i" :src="h.i" alt="" loading="lazy" referrerpolicy="no-referrer"><span class="se-src">{{ SITE[h.src || ''] }}</span>
              <span v-if="h.p0 && h.p && h.p0 > h.p" class="se-drop">▼ {{ cad(h.p0 - h.p) }}</span></a>
            <div class="se-body">
              <a class="se-t" :href="detailUrl(h)" target="_blank" rel="noopener noreferrer">{{ h.t }}</a>
              <p class="se-p">{{ h.p ? cad(h.p) : "—" }}</p>
              <p class="note">{{ [year(h), h.k ? fmt(h.k) + " km" : "", h.tr].filter(Boolean).join(" · ") }}</p>
              <p class="note">{{ [h.s, h.l, h.d != null ? fill(L.km, { n: h.d }) : ""].filter(Boolean).join(" · ") }}</p>
              <p v-if="f.eq.length && !(h.o || []).length" class="note lv-unk">{{ L.f.unknown }}</p>
              <button v-if="saved(h)" class="btn" type="button" @click="open(saved(h)!._id)">{{ L.saved }}</button>
              <button v-else class="btn primary" type="button" data-act="se-add" :disabled="!canWrite" @click="add(h)">{{ L.add }}</button>
            </div>
          </article>
        </div>
        <button v-if="canMore" class="btn se-more" type="button" data-act="se-more" :disabled="!!busy" @click="more">{{ busy ? fill(L.running, { s: busy }) : L.more }}</button>
      </section>
    </div>
  </div></div>
</template>
