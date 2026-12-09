<script setup lang="ts">
// "Search now": reads CarGurus.ca and AutoTrader.ca through the extension, around the postal code in the Search
// settings (members-only data, never in the code), keeps cars within the radius that pass the filters, nearest first.
import { computed, reactive, ref, watch } from "vue";
import type { SearchSettings } from "../data/types";
import { canWrite, state } from "../data/store";
import { findCars, detailUrl, postalOf, searchNeedsUpdate, searchUrls } from "../lib/priceCheck";
import type { SearchHit } from "../lib/listingReader";
import { hasExtension } from "../lib/extension";
import { findSaved } from "../lib/importer";
import { cad, fmt } from "../lib/format";
import { fill, t } from "../i18n";
import { ui } from "../ui";

const props = defineProps<{ settings: SearchSettings }>();
const L = computed(() => t.value.live);
const busy = ref(""), hits = ref<SearchHit[] | null>(null), blocked = ref<string[]>([]);
const SITE: Record<string, string> = { cargurus: "CarGurus", autotrader: "AutoTrader" };
const ready = computed(() => hasExtension.value && !searchNeedsUpdate() && searchUrls(props.settings).length > 0);
async function go() {
  if (busy.value) return;
  busy.value = "…"; hits.value = null; blocked.value = [];
  try { const r = await findCars(props.settings, src => (busy.value = SITE[src] || src)); hits.value = r.hits; blocked.value = r.blocked.map(x => SITE[x] || x); }
  finally { busy.value = ""; }
}
const saved = (h: SearchHit) => findSaved(state.cars, { vin: h.v, url: detailUrl(h) });
// Site-style filters on the results (instant, no new search). Remembered in this browser only.
const EQ: Record<string, RegExp> = {
  acc: /adaptive cruise|r[ée]gulateur.*adaptatif/i, cam: /360|surround|top[- ]?view|bird/i, heat: /heated seat|si[eè]ges? chauffants/i,
  vent: /ventilated|cooled seat|ventil[ée]s/i, pano: /panoram|sunroof|moonroof|toit ouvrant/i, nav: /navigation|gps/i,
  carplay: /carplay|android auto/i, bo: /bang|olufsen|b&o/i, hud: /head[- ]?up|affichage t[êe]te haute/i, leather: /leather|cuir/i,
};
const AWD = /quattro|awd|all[- ]wheel|4matic|xdrive|4x4|4wd|int[ée]grale/i;
const FUEL: Record<string, RegExp> = { gas: /gas|petrol|essence|benz/i, diesel: /diesel|tdi/i, hybrid: /hybrid|hybride|tfsi e\b|phev/i, electric: /electric|électrique|e-tron|ev\b/i };
const DEF = { sort: "distance", priceMin: "", trans: "", awd: false, fuel: "", color: "", maxDays: "", drop: false, eq: [] as string[] };
const load = (): typeof DEF => { try { return { ...DEF, ...JSON.parse(localStorage.getItem("hub-live-filters") || "{}") }; } catch { return { ...DEF }; } };
const fl = reactive<typeof DEF>(load());
watch(fl, v => { try { localStorage.setItem("hub-live-filters", JSON.stringify(v)); } catch { /* ignore */ } }, { deep: true });
const text = (h: SearchHit) => [h.t, ...(h.o || [])].join(" ");
const unknownEq = (h: SearchHit) => fl.eq.length > 0 && !(h.o || []).length;
const shown = computed(() => {
  const n = (x: unknown) => Number(String(x ?? "").replace(/[^\d]/g, "")) || 0;
  const list = (hits.value || []).filter(h => {
    if (n(fl.priceMin) && (h.p ?? 0) < n(fl.priceMin)) return false;
    if (fl.trans && h.tr && (fl.trans === "auto" ? !/auto/i.test(h.tr) : /auto/i.test(h.tr))) return false;
    if (fl.awd && !AWD.test(text(h))) return false;
    if (fl.fuel && !FUEL[fl.fuel].test((h.fu || "") + " " + h.t) && !(fl.fuel === "gas" && !h.fu)) return false;
    if (fl.color && !(h.co || "").toLowerCase().includes(fl.color.toLowerCase())) return false;
    if (n(fl.maxDays) && h.dl != null && h.dl > n(fl.maxDays)) return false;
    if (fl.drop && !(h.p0 && h.p && h.p0 > h.p)) return false;
    if ((h.o || []).length && fl.eq.some(k => !EQ[k].test(text(h)))) return false;
    return true;
  });
  const key: Record<string, (h: SearchHit) => number> = { distance: h => h.d ?? 999, price: h => h.p ?? 1e9, km: h => h.k ?? 1e9, year: h => -(+(h.t.match(/\b(19|20)\d{2}\b/) || [0])[0]), newest: h => h.dl ?? 9999, drop: h => -((h.p0 || 0) - (h.p || 0)) };
  return list.slice().sort((a, b) => key[fl.sort](a) - key[fl.sort](b));
});
const reset = () => Object.assign(fl, { ...DEF, eq: [] });
function add(h: SearchHit) { ui.dialog = { kind: "car", car: { url: detailUrl(h) }, autoFill: true }; }
function open(id: string) { ui.selCar = id; ui.detail = true; }
</script>

<template>
  <section class="glass pad live" data-sec="live">
    <div class="spread"><h2 class="label" style="flex:1">{{ L.h }}</h2>
      <button class="btn primary" type="button" data-act="live-go" :disabled="!ready || !!busy" @click="go">{{ busy ? fill(L.running, { s: busy }) : L.go }}</button></div>
    <p class="note">{{ L.lead }}</p>
    <p v-if="!hasExtension" class="note pb-warn">{{ L.needExt }}</p>
    <p v-else-if="searchNeedsUpdate()" class="note pb-warn">{{ L.update }}</p>
    <p v-if="!postalOf(settings)" class="note pb-warn">{{ L.needPostal }}</p>
    <p v-for="b in blocked" :key="b" class="note pb-warn">{{ fill(L.blocked, { s: b }) }}</p>
    <template v-if="hits">
      <div class="lvf" :aria-label="L.f.h">
        <label>{{ L.f.sort }}<select v-model="fl.sort"><option v-for="(v, k) in L.f.sorts" :key="k" :value="k">{{ v }}</option></select></label>
        <label>{{ L.f.priceMin }}<input v-model="fl.priceMin" inputmode="numeric" placeholder="CAD"></label>
        <label>{{ L.f.trans }}<select v-model="fl.trans"><option value="">{{ L.f.any }}</option><option value="auto">{{ L.f.auto }}</option><option value="manual">{{ L.f.manual }}</option></select></label>
        <label>{{ L.f.fuel }}<select v-model="fl.fuel"><option value="">{{ L.f.any }}</option><option v-for="(v, k) in L.f.fuels" :key="k" :value="k">{{ v }}</option></select></label>
        <label>{{ L.f.color }}<input v-model="fl.color" :placeholder="L.f.colorPh"></label>
        <label>{{ L.f.maxDays }}<input v-model="fl.maxDays" inputmode="numeric"></label>
        <label class="lvck"><input v-model="fl.awd" type="checkbox"> {{ L.f.awd }}</label>
        <label class="lvck"><input v-model="fl.drop" type="checkbox"> {{ L.f.drop }}</label>
      </div>
      <div class="lveq" role="group" :aria-label="L.f.eq"><span class="note">{{ L.f.eq }}:</span>
        <button v-for="(v, k) in L.f.eqs" :key="k" type="button" class="chip" :class="{ on: fl.eq.includes(k) }" :aria-pressed="fl.eq.includes(k)" :data-eq="k" @click="fl.eq = fl.eq.includes(k) ? fl.eq.filter(x => x !== k) : [...fl.eq, k]">{{ v }}</button>
        <button class="link" type="button" @click="reset">{{ L.f.reset }}</button>
      </div>
      <p class="note"><b>{{ fill(L.results, { n: shown.length }) }}</b><template v-if="shown.length !== hits.length"> · {{ fill(L.f.of, { n: hits.length }) }}</template></p>
      <p v-if="!shown.length" class="note">{{ L.none }}</p>
      <ul class="livelist">
        <li v-for="h in shown" :key="(h.src || '') + h.id" :data-src="h.src">
          <img v-if="h.i" :src="h.i" alt="" loading="lazy" referrerpolicy="no-referrer">
          <span class="lv-t"><a :href="detailUrl(h)" target="_blank" rel="noopener noreferrer"><b>{{ h.t }}</b></a>
            <small>{{ [h.k ? fmt(h.k) + " km" : "", h.s, h.l, h.d != null ? fill(L.km, { n: h.d }) : "", fill(L.from, { s: SITE[h.src || ''] || h.src || '' })].filter(Boolean).join(" · ") }}</small>
            <small v-if="h.p0 && h.p && h.p0 > h.p" class="lv-drop">▼ {{ cad(h.p0 - h.p) }} · {{ fill(L.f.wasAt, { v: cad(h.p0) }) }}</small>
            <small v-if="unknownEq(h)" class="lv-unk">{{ L.f.unknown }}</small></span>
          <span class="lv-p">{{ h.p ? cad(h.p) : "—" }}</span>
          <button v-if="saved(h)" class="btn" type="button" @click="open(saved(h)!._id)">{{ L.saved }}</button>
          <button v-else class="btn primary" type="button" data-act="live-add" :disabled="!canWrite" @click="add(h)">{{ L.add }}</button>
        </li>
      </ul>
    </template>
  </section>
</template>
