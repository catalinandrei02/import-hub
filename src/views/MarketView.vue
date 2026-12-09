<script setup lang="ts">
// Public car search (#/masini): live AutoTrader.ca + the synced CarGurus catalog, around Montréal (the exact postal
// code stays on the server), Québec only, ≤ 100 km. Filters run instantly on what was loaded.
import { computed, reactive, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { fill, lang } from "../i18n";
import { MARKET, tw } from "../i18n/market";
import { MAKES } from "../lib/makes";
import { catalog, marketReady, searchMarket, type MarketHit } from "../lib/market";
import { cad, fmt } from "../lib/format";
import PublicHead from "../components/PublicHead.vue";

const M = computed(() => MARKET[lang.value]);
const route = useRoute(), router = useRouter();
const q = (k: string) => (typeof route.query[k] === "string" ? String(route.query[k]) : "");
const make = ref(MAKES[q("make")] ? q("make") : "Audi");
const model = ref(q("model") || (MAKES[make.value] || [])[0] || "");
const models = computed(() => MAKES[make.value] || []);
const f = reactive({ sort: "d", yearMin: "", priceMax: "", kmMax: "", trans: "", fuel: "", seller: "" });
const hits = ref<MarketHit[]>([]), next = ref<number | null>(null), busy = ref(false), error = ref(false), searched = ref(false);

async function run(page = 1) {
  if (!marketReady() || busy.value) return;
  busy.value = true; error.value = false;
  if (page === 1) { hits.value = []; router.replace({ query: { make: make.value, model: model.value } }); }
  try {
    const [r, cg] = await Promise.all([searchMarket(make.value, model.value, page), page === 1 ? catalog(make.value, model.value) : Promise.resolve([])]);
    const seen = new Set(hits.value.map(h => h.src + h.id));
    for (const h of [...r.hits, ...cg]) if (!seen.has(h.src + h.id)) { seen.add(h.src + h.id); hits.value.push(h); }
    next.value = r.next;
  } catch { error.value = true; }
  busy.value = false; searched.value = true;
}
watch(make, () => { if (!models.value.includes(model.value)) model.value = models.value[0] || ""; });
run();

const n = (x: string) => Number(String(x).replace(/[^\d]/g, "")) || 0;
const FUEL: Record<string, RegExp> = { gas: /^gas(oline)?$|essence|petrol/i, hybrid: /hybrid/i, diesel: /diesel/i, electric: /^electric/i };
const shown = computed(() => {
  const list = hits.value.filter(h =>
    (!n(f.yearMin) || (h.y || 0) >= n(f.yearMin)) && (!n(f.priceMax) || (h.p || 0) <= n(f.priceMax)) && (!n(f.kmMax) || (h.k ?? 0) <= n(f.kmMax))
    && (!f.trans || !h.tr || (f.trans === "auto") === /auto/i.test(h.tr)) && (!f.fuel || !h.fu || FUEL[f.fuel].test(h.fu)) && (!f.seller || h.st === f.seller));
  const key: Record<string, (h: MarketHit) => number> = { d: h => h.d ?? 999, p: h => h.p ?? 1e9, pd: h => -(h.p ?? 0), k: h => h.k ?? 1e9, y: h => -(h.y ?? 0) };
  return list.sort((a, b) => key[f.sort](a) - key[f.sort](b));
});
const SITE: Record<string, string> = { autotrader: "AutoTrader", cargurus: "CarGurus" };
const open = (h: MarketHit) => router.push({ path: "/masina", query: { src: h.src, u: h.u, id: h.id } });
</script>

<template>
  <div class="lp mk">
    <PublicHead />
    <section class="mk-top">
      <h1>{{ M.h }}</h1>
      <p class="lp-sub">{{ M.lead }}</p>
      <form class="lp-find" role="search" @submit.prevent="run()">
        <label><span class="sr-only">{{ M.make }}</span><select id="mk-make" v-model="make"><option v-for="(_, m) in MAKES" :key="m" :value="m">{{ m }}</option></select></label>
        <label><span class="sr-only">{{ M.model }}</span><select id="mk-model" v-model="model"><option v-for="m in models" :key="m" :value="m">{{ m }}</option></select></label>
        <span class="lp-area">📍 Montréal + 100 km</span>
        <button class="cta" type="submit" data-act="mk-go" :disabled="busy">{{ M.go }}</button>
      </form>
    </section>
    <div class="mk-body">
      <aside class="mk-side" :aria-label="M.sort">
        <label>{{ M.sort }}<select v-model="f.sort"><option v-for="(v, k) in M.sorts" :key="k" :value="k">{{ v }}</option></select></label>
        <label>{{ M.yearMin }}<input v-model="f.yearMin" inputmode="numeric"></label>
        <label>{{ M.priceMax }}<input v-model="f.priceMax" inputmode="numeric"></label>
        <label>{{ M.kmMax }}<input v-model="f.kmMax" inputmode="numeric"></label>
        <label>{{ M.trans }}<select v-model="f.trans"><option value="">{{ M.any }}</option><option value="auto">{{ M.auto }}</option><option value="manual">{{ M.manual }}</option></select></label>
        <label>{{ M.fuel }}<select v-model="f.fuel"><option value="">{{ M.any }}</option><option v-for="(v, k) in M.fuels" :key="k" :value="k">{{ v }}</option></select></label>
        <label>{{ M.seller }}<select v-model="f.seller"><option value="">{{ M.any }}</option><option value="dealer">{{ M.dealer }}</option><option value="private">{{ M.private }}</option></select></label>
      </aside>
      <section class="mk-res" aria-live="polite">
        <p v-if="!marketReady()" class="note pb-warn">{{ M.notReady }}</p>
        <p v-else-if="error" class="note pb-warn">{{ M.error }}</p>
        <p v-else-if="busy && !hits.length" class="note">{{ M.loading }}</p>
        <p v-else-if="searched" class="note"><b>{{ fill(M.results, { n: shown.length }) }}</b></p>
        <p v-if="searched && !busy && !error && !shown.length" class="note">{{ M.none }}</p>
        <div class="se-grid">
          <article v-for="h in shown" :key="h.src + h.id" class="se-card mk-card" :data-src="h.src">
            <button class="se-img" type="button" :aria-label="M.view + ': ' + h.t" @click="open(h)">
              <img v-if="h.img && h.img[0]" :src="h.img[0]" alt="" loading="lazy" referrerpolicy="no-referrer">
              <span class="se-src">{{ SITE[h.src] }}</span>
              <span v-if="h.eval != null && h.eval <= 2" class="se-drop">{{ M.deal[h.eval] }}</span>
            </button>
            <div class="se-body">
              <button class="se-t mk-t" type="button" @click="open(h)">{{ h.t }}</button>
              <p v-if="h.trim" class="note">{{ h.trim }}</p>
              <p class="se-p">{{ h.p ? cad(h.p) : "—" }}</p>
              <p class="note">{{ [h.k != null ? fmt(h.k) + " km" : "", tw(h.tr, lang), tw(h.fu, lang)].filter(Boolean).join(" · ") }}</p>
              <p class="note">{{ [h.city, h.d != null ? fill(M.away, { n: h.d }) : ""].filter(Boolean).join(" · ") }}</p>
            </div>
          </article>
        </div>
        <button v-if="next && !error" class="btn se-more" type="button" data-act="mk-more" :disabled="busy" @click="run(next!)">{{ busy ? M.loading : M.more }}</button>
      </section>
    </div>
  </div>
</template>
