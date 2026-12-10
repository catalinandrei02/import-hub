<script setup lang="ts">
// Public car page (#/masina?src=&u=&id=): photos, the listing's facts translated, equipment, the cost breakdown up to the
// car cleared in the EU plus our fee, and one action: contact Québec Auto. AutoTrader details come live from the Worker;
import { computed, reactive, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { fill, lang, t } from "../i18n";
import { MARKET, tw } from "../i18n/market";
import { LANDING } from "../i18n/landing";
import { site, withPrices } from "../lib/site";
import SiteContact from "../components/SiteContact.vue";
import { DEF_COSTS } from "../lib/constants";
import { landed } from "../lib/costs";
import { carToListing, getCar, marketReady, translateDesc, type MarketCar, getRates } from "../lib/market";
import { cad, fmt } from "../lib/format";
import { state, submitLead } from "../data/store";
import { ACCT } from "../i18n/account";
import { isSaved, signedIn, toggleCar } from "../data/account";
import { openAccount } from "../lib/accountMenu";

// Team members (signed in) can turn this car into a client file: the hub's add form opens filled in.
const router = useRouter();
function heart() {
  if (!signedIn()) { openAccount(); return; }
  if (car.value) toggleCar(car.value).catch(() => {});
}
function saveToHub() {
  const c = car.value; if (!c) return;
  const d = carToListing(c);
  router.push({ path: "/clients", query: { add: JSON.stringify(d) } });
}
import PublicHead from "../components/PublicHead.vue";

const M = computed(() => MARKET[lang.value]);
const route = useRoute();
const u = String(route.query.u || "");
const dealer = ref(true);
const car = ref<MarketCar | null>(null), error = ref(false), loading = ref(true), pic = ref(0), allEq = ref(false), allDesc = ref(false);
(async () => {
  try {
    if (marketReady()) car.value = await getCar(u);
    else throw new Error("off");
  } catch { error.value = true; }
  loading.value = false;
})();

const rates = ref({ ...DEF_COSTS }); // today's CAD/USD → EUR, falls back to the defaults
getRates().then(r => { if (r) rates.value = { ...DEF_COSTS, ...r }; });
const LT = computed(() => withPrices(LANDING[lang.value], lang.value));
const costs = computed(() => ({ ...rates.value, ...Object.fromEntries(Object.entries(site).filter(([k]) => k in DEF_COSTS)), cadEur: rates.value.cadEur, usdEur: rates.value.usdEur }) as typeof DEF_COSTS); // site settings + today's rates
const eur = (v: number) => new Intl.NumberFormat(lang.value === "en" ? "en-IE" : lang.value === "fr" ? "fr-FR" : "ro-RO", { style: "currency", currency: "EUR", currencyDisplay: "narrowSymbol", maximumFractionDigits: 0 }).format(v);
const cost = computed(() => {
  if (!car.value?.p) return null;
  const r = landed(car.value.p, dealer.value, costs.value);
  const co = !dealer.value; // a company pays no GST and (VAT-registered) can avoid the import VAT
  return { vals: [r.car, r.gst, r.ship, r.ins, r.duty, co ? 0 : r.vat, r.marlog, r.road, r.rar, site.feeEur], total: r.total + site.feeEur - (co ? r.vat : 0) };
});
const specRows = computed(() => {
  const c = car.value; if (!c) return [] as [string, string][];
  const s = c.specs || {}, S = M.value.sp, L = lang.value;
  const rows: [string, unknown][] = [[S.y, c.y], [S.km, s.km != null ? fmt(Number(s.km)) + " km" : ""], [S.body, tw(s.body, L)], [S.color, tw(s.color, L)], [S.trans, [tw(s.trans, L), s.gears ? s.gears + "" : ""].filter(Boolean).join(" · ")],
    [S.drive, tw(s.drive, L)], [S.fuel, tw(s.fuel, L)], [S.hp, s.hp ? `${s.hp} CP · ${s.kw} kW` : ""], [S.engine, [s.engine, s.cyl ? s.cyl + " cil." : ""].filter(Boolean).join(" · ")],
    [S.seats, s.seats], [S.doors, s.doors], [S.upholstery, tw(s.upholstery, L)], [S.vin, c.vin], [S.listed, c.listed], [S.city, c.city], [S.seller, c.st === "private" ? M.value.private : c.seller || M.value.dealer]];
  return rows.filter(([, v]) => v != null && v !== "" && v !== 0).map(([k, v]) => [k, String(v)] as [string, string]);
});
const eqList = computed(() => Object.entries(car.value?.eq || {}).filter(([, v]) => v.length));
const eqCount = computed(() => eqList.value.reduce((a, [, v]) => a + v.length, 0));
const descTr = ref(""), showOrig = ref(false);
watch([car, lang], async ([c, l]) => {
  descTr.value = "";
  if (!c?.desc) return;
  try { const u = c.u; const r = await translateDesc(u, l); if (car.value?.u === u && lang.value === l) descTr.value = r.text; } catch { /* keep the original */ }
}, { immediate: true });
// "Original listing" = the seller's whole text, translated into the page language (Worker /tr?full=1), not the raw French.
const descFull = ref("");
watch([showOrig, car, lang], async ([o, c, l]) => {
  descFull.value = "";
  if (!o || !c?.desc) return;
  try { const u = c.u; const r = await translateDesc(u, l, true); if (car.value?.u === u && lang.value === l && showOrig.value) descFull.value = r.text; } catch { /* keep the raw text */ }
});
const descText = computed(() => (showOrig.value ? descFull.value || car.value?.desc : descTr.value || car.value?.desc) || "");
const descShort = computed(() => descText.value.slice(0, 700));
const SITE: Record<string, string> = { autotrader: "AutoTrader.ca" };

const f = reactive({ name: "", phone: "", email: "", msg: "", consent: false });
watch(() => state.user?.name, n => { if (n && !f.name) f.name = n; }, { immediate: true }); // signed in: the name fills itself in
const sent = ref(false), busy = ref(false), err = ref("");
async function send() {
  err.value = "";
  if (!f.name.trim() || !(f.phone.trim() || f.email.trim()) || !f.consent) { err.value = M.value.need; return; }
  busy.value = true;
  try {
    const c = car.value!;
    await submitLead({ name: f.name, phone: f.phone, email: f.email, want: c.u.slice(0, 600), budget: "", msg: `${f.msg}\n\n${c.t} · ${c.p ? cad(c.p) : ""}`.trim().slice(0, 2000), consent: true, lang: lang.value });
    sent.value = true;
  } catch { err.value = M.value.err; } finally { busy.value = false; }
}
</script>

<template>
  <div class="lp mk">
    <PublicHead />
    <div class="mc">
      <RouterLink class="link mc-back" :to="{ path: '/masini', query: car ? { make: car.make, model: car.model } : {} }">{{ M.back }}</RouterLink>
      <p v-if="loading" class="note">{{ M.loading }}</p>
      <p v-else-if="error || !car" class="note pb-warn">{{ M.error }}</p>
      <template v-else>
        <div class="mc-grid">
          <section class="mc-gal" :aria-label="fill(M.photos, { n: car.images.length })">
            <div class="mc-main">
              <img v-if="car.images[pic]" :src="car.images[pic]" alt="" referrerpolicy="no-referrer">
              <template v-if="car.images.length > 1">
                <button class="mc-nav prev" type="button" aria-label="‹" @click="pic = (pic + car.images.length - 1) % car.images.length">‹</button>
                <button class="mc-nav next" type="button" aria-label="›" @click="pic = (pic + 1) % car.images.length">›</button>
                <span class="mc-count">{{ pic + 1 }} / {{ car.images.length }}</span>
              </template>
            </div>
            <div v-if="car.images.length > 1" class="mc-thumbs">
              <button v-for="(im, i) in car.images" :key="im" type="button" :class="{ on: i === pic }" :aria-label="String(i + 1)" @click="pic = i"><img :src="im" alt="" loading="lazy" referrerpolicy="no-referrer"></button>
            </div>
          </section>
          <section class="mc-info">
            <h1>{{ car.t }}</h1>
            <p v-if="car.trim" class="note">{{ car.trim }}</p>
            <p class="mc-price">{{ car.p ? cad(car.p) : "—" }}</p>
            <p v-if="car.median" class="note">{{ fill(M.median, { v: cad(car.median) }) }}</p>
            <p class="note">{{ [car.specs?.km != null ? fmt(Number(car.specs.km)) + " km" : "", car.city, car.d != null ? fill(M.away, { n: car.d }) : ""].filter(Boolean).join(" · ") }}</p>
            <p v-if="car.carfax" class="chip ok">{{ M.carfax }}</p>
            <a class="btn cta mc-cta" href="#mc-contact">{{ M.cta }}</a>
            <button class="btn" type="button" data-act="heart" :aria-pressed="!!car && isSaved(car.u)" @click="heart">{{ car && isSaved(car.u) ? "♥ " + ACCT[lang].saved : "♡ " + ACCT[lang].save }}</button>
            <button v-if="state.auth === 'ok'" class="btn" type="button" data-act="save-hub" @click="saveToHub">{{ t.hub.saveHub }}</button>
            <a class="link" :href="car.u" target="_blank" rel="noopener noreferrer nofollow">{{ M.original }} ({{ SITE[car.src] }}) ↗</a>
          </section>
        </div>

        <section class="mc-sec"><h2>{{ M.specs }}</h2>
          <dl class="mc-specs"><div v-for="[k, v] in specRows" :key="k"><dt>{{ k }}</dt><dd>{{ v }}</dd></div></dl></section>

        <section v-if="eqCount" class="mc-sec"><h2>{{ M.equipment }} <small class="note">({{ eqCount }})</small></h2>
          <div class="mc-eq" :class="{ short: !allEq && eqCount > 18 }">
            <div v-for="[cat, items] in eqList" :key="cat"><h3>{{ M.cats[cat] || cat }}</h3><ul><li v-for="i in items" :key="i">{{ tw(i, lang) }}</li></ul></div>
          </div>
          <button v-if="!allEq && eqCount > 18" class="link" type="button" @click="allEq = true">{{ M.showMore }}</button></section>

        <section v-if="cost" class="mc-sec mc-cost"><h2>{{ M.costH }}</h2><p class="note">{{ M.costLead }}</p>
          <div class="seg" role="group"><button type="button" :aria-pressed="dealer" @click="dealer = true">{{ LT.dealer }}</button><button type="button" :aria-pressed="!dealer" @click="dealer = false">{{ LT.priv }}</button></div>
          <p class="note">{{ LT.gstInfo }} {{ LT.calcNote.replace("{rate}", rates.cadEur.toFixed(3).replace(".", lang === "en" ? "." : ",")) }}</p>
          <dl class="mc-costs"><div v-for="(v, i) in cost.vals" v-show="v || (i !== 1 && i !== 5)" :key="i" :class="{ zero: !v }"><dt>{{ M.cost[i] }}</dt><dd>{{ eur(v) }}</dd></div>
            <div class="tot"><dt>{{ M.total }}</dt><dd>{{ eur(cost.total) }}</dd></div></dl></section>

        <section v-if="car.desc" class="mc-sec"><h2>{{ M.desc }}</h2><p v-if="descTr" class="note">{{ M.descNote }} · <button class="link" type="button" @click="showOrig = !showOrig">{{ showOrig ? M.descTr : M.descOrig }}</button></p>
          <p class="mc-desc">{{ allDesc ? descText : descShort }}<template v-if="!allDesc && descText.length > 700">…</template></p>
          <button v-if="!allDesc && descText.length > 700" class="link" type="button" @click="allDesc = true">{{ M.showMore }}</button></section>

        <section id="mc-contact" class="mc-sec mc-contact"><h2>{{ M.ctaH }}</h2><p>{{ M.ctaLead }}</p><SiteContact />
          <p v-if="sent" class="chip ok" role="status">{{ M.sent }}</p>
          <form v-else class="mc-form" novalidate @submit.prevent="send">
            <label class="lp-field"><span>{{ M.name }}</span><input id="mc-name" v-model="f.name" maxlength="80" autocomplete="name"></label>
            <label class="lp-field"><span>{{ M.phone }}</span><input v-model="f.phone" maxlength="40" autocomplete="tel" inputmode="tel"></label>
            <label class="lp-field"><span>{{ M.email }}</span><input v-model="f.email" maxlength="120" autocomplete="email" type="email"></label>
            <label class="lp-field full"><span>{{ M.msg }}</span><textarea v-model="f.msg" maxlength="1500" rows="3"></textarea></label>
            <label class="se-ck full"><input id="mc-consent" v-model="f.consent" type="checkbox"> {{ M.consent }}</label>
            <p v-if="err" class="note pb-warn full" role="alert">{{ err }}</p>
            <button class="cta full" type="submit" data-act="mc-send" :disabled="busy">{{ busy ? M.sending : M.cta }}</button>
          </form></section>
        <p class="note mc-disc">{{ M.disclaimer }}</p>
      </template>
    </div>
  </div>
</template>
