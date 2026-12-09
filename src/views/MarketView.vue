<script lang="ts">
import type { MarketHit as Hit } from "../lib/market";
// Kept between visits of the search page (module scope), so Back from a car page restores the list and scroll.
let cache = null as null | { key: string; hits: Hit[]; next: number | null; limit: number; y: number; at: number };
</script>
<script setup lang="ts">
// Public car search (#/masini): live AutoTrader.ca, around Montréal (the exact postal
// code stays on the server), Québec only, ≤ 100 km. Filters run instantly on what was loaded.
import { computed, nextTick, onBeforeUnmount, reactive, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { fill, lang } from "../i18n";
import { MARKET, tw } from "../i18n/market";
import { ALL_MAKES, TOP_MAKES } from "../lib/makes";
import { getModels, marketReady, searchMarket, trimOf, type MarketHit } from "../lib/market";
import { cad, fmt } from "../lib/format";
import PublicHead from "../components/PublicHead.vue";
import { ACCT } from "../i18n/account";
import { isSaved, saveSearch, signedIn, toggleCar } from "../data/account";
import { toast } from "../ui";
import { openAccount } from "../lib/accountMenu";

const M = computed(() => MARKET[lang.value]);
const route = useRoute(), router = useRouter();
const q = (k: string) => (typeof route.query[k] === "string" ? String(route.query[k]) : "");
// No make = every car around Montréal (Québec, ≤ 100 km). Models come live from AutoTrader for the chosen make.
const make = ref(ALL_MAKES.includes(q("make")) ? q("make") : "");
const model = ref(make.value ? q("model") : "");
const models = ref<string[]>([]);
watch(make, async m => { const list = await getModels(m); if (make.value === m) models.value = list; }, { immediate: true });
const f = reactive({ sort: "d", yearMin: q("yearMin").replace(/\D/g, ""), yearMax: q("yearMax").replace(/\D/g, ""), cyl: q("cyl").replace(/[^\d+]/g, ""), trim: "", priceMin: q("priceMin").replace(/\D/g, ""), priceMax: q("priceMax").replace(/\D/g, ""), kmMax: q("kmMax").replace(/\D/g, ""), trans: q("trans"), fuel: q("fuel") });
if (["d", "p", "pd", "k", "y"].includes(q("sort"))) f.sort = q("sort");
if (q("trim")) f.trim = q("trim").slice(0, 40);
// Every choice is in the address (replace, no history entries), so Back from a car page or a reload gives the same search.
const query = () => Object.fromEntries(Object.entries({ make: make.value, model: model.value, ...f, sort: f.sort === "d" ? "" : f.sort }).filter(([, v]) => v));
watch([make, model, f], () => router.replace({ query: query() }), { deep: true });
const A = computed(() => ACCT[lang.value]);
// Hearts and saved searches need a customer account; signed out, the account page opens and comes back here after.
function needIn() { openAccount(); }
async function heart(h: MarketHit) { if (!signedIn()) return needIn(); try { await toggleCar(h); } catch { toast(M.value.error); } }
async function keepSearch() {
  if (!signedIn()) return needIn();
  try { await saveSearch({ make: make.value, model: model.value, yearMin: f.yearMin, yearMax: f.yearMax, priceMin: f.priceMin, priceMax: f.priceMax, cyl: f.cyl }); toast(A.value.savedSearch); }
  catch { toast(M.value.error); }
}
const PAGE = 12; // 3 rows × 4 columns, then more on scroll
const limit = ref(PAGE);
const hits = ref<MarketHit[]>([]), next = ref<number | null>(null), busy = ref(false), error = ref(false), searched = ref(false);

async function run(page = 1) {
  if (!marketReady() || busy.value) return;
  busy.value = true; error.value = false;
  if (page === 1) { hits.value = []; limit.value = PAGE; }
  try {
    const r = await searchMarket(make.value, model.value, page, f.cyl);
    const seen = new Set(hits.value.map(h => h.src + h.id));
    for (const h of r.hits) if (!seen.has(h.src + h.id)) { seen.add(h.src + h.id); hits.value.push(h); }
    next.value = r.next;
  } catch { error.value = true; }
  busy.value = false; searched.value = true;
}
watch(make, (m, old) => { if (old !== undefined && !restoring) model.value = ""; });
let restoring = false;
// Back from a car page: the results already loaded, how many were shown and the scroll position come back as they were.
const key = () => [make.value, model.value, f.cyl].join("|");
if (cache && cache.key === key() && Date.now() - cache.at < 30 * 60_000) {
  restoring = true;
  hits.value = cache.hits; next.value = cache.next; limit.value = cache.limit; searched.value = true;
  const y = cache.y; nextTick(() => { restoring = false; requestAnimationFrame(() => window.scrollTo(0, y)); });
} else run();
onBeforeUnmount(() => { cache = { key: key(), hits: hits.value, next: next.value, limit: limit.value, y: window.scrollY, at: Date.now() }; });

const n = (x: string) => Number(String(x).replace(/[^\d]/g, "")) || 0;
const FUEL: Record<string, RegExp> = { gas: /^gas(oline)?$|essence|petrol/i, hybrid: /hybrid/i, diesel: /diesel/i, electric: /^electric/i };
const shown = computed(() => {
  const list = hits.value.filter(h =>
    (!n(f.yearMin) || (h.y || 0) >= n(f.yearMin)) && (!n(f.yearMax) || (h.y || 0) <= n(f.yearMax)) && (!f.trim || trimOf(h) === f.trim) && (!n(f.priceMin) || (h.p || 0) >= n(f.priceMin)) && (!n(f.priceMax) || (h.p || 0) <= n(f.priceMax)) && (!n(f.kmMax) || (h.k ?? 0) <= n(f.kmMax))
    && (!f.trans || !h.tr || (f.trans === "auto") === /auto/i.test(h.tr)) && (!f.fuel || !h.fu || FUEL[f.fuel].test(h.fu)));
  const key: Record<string, (h: MarketHit) => number> = { d: h => h.d ?? 999, p: h => h.p ?? 1e9, pd: h => -(h.p ?? 0), k: h => h.k ?? 1e9, y: h => -(h.y ?? 0) };
  return list.sort((a, b) => key[f.sort](a) - key[f.sort](b));
});
// Trim choices: the trims found in the current results (see trimOf), most common first.
const trims = computed(() => {
  const c: Record<string, number> = {};
  for (const h of hits.value) { const t = trimOf(h); if (t) c[t] = (c[t] || 0) + 1; }
  return Object.entries(c).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([k, v]) => ({ k, v }));
});
watch(trims, l => { if (f.trim && !l.some(t => t.k === f.trim)) f.trim = ""; });
// Engine = number of cylinders, filtered by AutoTrader itself (like its own "Cylinders" filter), so a change searches again.
watch(() => f.cyl, () => { if (!restoring) run(); });
const visible = computed(() => shown.value.slice(0, limit.value));
watch(f, () => { if (!restoring) limit.value = PAGE; });
// Infinite scroll: when the end of the grid comes into view, show 12 more (fetching the next page when needed); stops when nothing is left.
async function more() {
  if (busy.value || error.value) return;
  if (limit.value >= shown.value.length && next.value) await run(next.value);
  if (limit.value < shown.value.length) limit.value += PAGE;
}
const io = typeof IntersectionObserver !== "undefined" ? new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) more(); }, { rootMargin: "400px" }) : null;
const sentinel = (el: unknown) => { io?.disconnect(); if (el) io?.observe(el as Element); };
onBeforeUnmount(() => io?.disconnect());
const SITE: Record<string, string> = { autotrader: "AutoTrader" };
const open = (h: MarketHit) => router.push({ path: "/masina", query: { src: h.src, u: h.u, id: h.id } });
</script>

<template>
  <div class="lp mk">
    <PublicHead />
    <section class="mk-top">
      <h1>{{ M.h }}</h1>
      <p class="lp-sub">{{ M.lead }}</p>
      <form class="lp-find" role="search" @submit.prevent="run()">
        <label><span class="sr-only">{{ M.make }}</span><select id="mk-make" v-model="make"><option value="">{{ M.allMakes }}</option><optgroup :label="M.popular"><option v-for="m in TOP_MAKES" :key="m" :value="m">{{ m }}</option></optgroup><optgroup :label="M.allMakes"><option v-for="m in ALL_MAKES" :key="m" :value="m">{{ m }}</option></optgroup></select></label>
        <label><span class="sr-only">{{ M.model }}</span><select id="mk-model" v-model="model" :disabled="!make"><option value="">{{ M.allModels }}</option><option v-for="m in models" :key="m" :value="m">{{ m }}</option></select></label>
        <span class="lp-area">📍 Montréal + 100 km</span>
        <button class="cta" type="submit" data-act="mk-go" :disabled="busy">{{ M.go }}</button>
      </form>
    </section>
    <div class="mk-body">
      <aside class="mk-side" :aria-label="M.sort">
        <label>{{ M.sort }}<select v-model="f.sort"><option v-for="(v, k) in M.sorts" :key="k" :value="k">{{ v }}</option></select></label>
        <label>{{ M.engine }}<select v-model="f.cyl"><option value="">{{ M.any }}</option><option v-for="(v, k) in M.cyls" :key="k" :value="k">{{ v }}</option></select></label>
        <label>{{ M.trim }}<select v-model="f.trim" :disabled="!trims.length"><option value="">{{ M.any }}</option><option v-for="t in trims" :key="t.k" :value="t.k">{{ t.k }} ({{ t.v }})</option></select></label>
        <label>{{ M.yearMin }}<input v-model="f.yearMin" inputmode="numeric" maxlength="4"></label>
        <label>{{ M.yearMax }}<input v-model="f.yearMax" inputmode="numeric" maxlength="4"></label>
        <label>{{ M.priceMin }}<input v-model="f.priceMin" inputmode="numeric"></label>
        <label>{{ M.priceMax }}<input v-model="f.priceMax" inputmode="numeric"></label>
        <label>{{ M.kmMax }}<input v-model="f.kmMax" inputmode="numeric"></label>
        <label>{{ M.trans }}<select v-model="f.trans"><option value="">{{ M.any }}</option><option value="auto">{{ M.auto }}</option><option value="manual">{{ M.manual }}</option></select></label>
        <label>{{ M.fuel }}<select v-model="f.fuel"><option value="">{{ M.any }}</option><option v-for="(v, k) in M.fuels" :key="k" :value="k">{{ v }}</option></select></label>
      </aside>
      <section class="mk-res" aria-live="polite">
        <p v-if="!marketReady()" class="note pb-warn">{{ M.notReady }}</p>
        <p v-else-if="error" class="note pb-warn">{{ M.error }}</p>
        <p v-else-if="busy && !hits.length" class="note">{{ M.loading }}</p>
        <p v-else-if="searched" class="note mk-count"><b>{{ fill(M.results, { n: shown.length }) }}</b>
          <button class="btn mk-savesearch" type="button" data-act="save-search" @click="keepSearch">♡ {{ A.saveSearch }}</button></p>
        <p v-if="searched && !busy && !error && !shown.length" class="note">{{ M.none }}</p>
        <div class="se-grid">
          <article v-for="h in visible" :key="h.src + h.id" class="se-card mk-card" :data-src="h.src">
            <button class="se-img" type="button" :aria-label="M.view + ': ' + h.t" @click="open(h)">
              <img v-if="h.img && h.img[0]" :src="h.img[0]" alt="" loading="lazy" referrerpolicy="no-referrer">
              <span class="se-src">{{ SITE[h.src] }}</span>
              <span v-if="h.eval != null && h.eval <= 2" class="se-drop">{{ M.deal[h.eval] }}</span>
            </button>
            <button class="heart" type="button" data-act="heart" :aria-pressed="isSaved(h.u)" :aria-label="isSaved(h.u) ? A.saved : A.save" :title="isSaved(h.u) ? A.saved : A.save" @click="heart(h)">{{ isSaved(h.u) ? "♥" : "♡" }}</button>
            <div class="se-body">
              <button class="se-t mk-t" type="button" @click="open(h)">{{ h.t }}</button>
              <p v-if="h.trim" class="note">{{ h.trim }}</p>
              <p class="se-p">{{ h.p ? cad(h.p) : "—" }}</p>
              <p class="note">{{ [h.k != null ? fmt(h.k) + " km" : "", tw(h.tr, lang), tw(h.fu, lang)].filter(Boolean).join(" · ") }}</p>
              <p class="note">{{ [h.city, h.d != null ? fill(M.away, { n: h.d }) : ""].filter(Boolean).join(" · ") }}</p>
            </div>
          </article>
        </div>
        <div v-if="searched && !error && (limit < shown.length || next)" :ref="sentinel" class="mk-end note" data-act="mk-more">{{ M.loading }}</div>
      </section>
    </div>
  </div>
</template>
