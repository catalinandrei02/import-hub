<script setup lang="ts">
// Public Québec Auto page (no sign-in): what we do, why it's different, a cost calculator, prices, FAQ and a request form.
// The family/partner hub stays behind the login at #/cars. Texts: src/i18n/landing.ts (RO/EN/FR).
import { computed, nextTick, reactive, ref, watch } from "vue";
import { lang } from "../i18n";
import { FEE_EUR, LANDING, ROAD_CLUJ_EUR } from "../i18n/landing";
import { DEF_COSTS } from "../lib/constants";
import { landed } from "../lib/costs";
import { state, submitLead } from "../data/store";
import BrandLogo from "../components/BrandLogo.vue";
import ThemeToggle from "../components/ThemeToggle.vue";
import heroCar from "../assets/hero-car.jpg";
import heroCarSm from "../assets/hero-car-sm.jpg";
import { useRoute, useRouter } from "vue-router";
import { ALL_MAKES, TOP_MAKES } from "../lib/makes";
import { getRates } from "../lib/market";
import viamarLogo from "../assets/partners/viamar.png";
import marlogLogo from "../assets/partners/marlog.png";
const LOGOS: Record<string, string> = { Viamar: viamarLogo, Marlog: marlogLogo };
import { MARKET } from "../i18n/market";
import { getModels } from "../lib/market";

const L = computed(() => LANDING[lang.value]);
const base = import.meta.env.BASE_URL;
const go = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
// The other public pages link to a section here as #/?s=<id>.
const route = useRoute();
watch(() => route.query.s, async s => { if (typeof s === "string" && s) { await nextTick(); setTimeout(() => go(s), 60); } }, { immediate: true });

// Calculator: the hub's formula, up to the car cleared in NL (no RO transport, no RAR), plus our fee.
const price = ref("30000"), dealer = ref(true);
const rates = ref({ ...DEF_COSTS }); // today's CAD/USD → EUR, falls back to the defaults
getRates().then(r => { if (r) rates.value = { ...DEF_COSTS, ...r }; });
const eur = (n: number) => new Intl.NumberFormat(lang.value === "en" ? "en-IE" : lang.value === "fr" ? "fr-FR" : "ro-RO", { style: "currency", currency: "EUR", currencyDisplay: "narrowSymbol", maximumFractionDigits: 0 }).format(n);
const calc = computed(() => {
  const p = Number(String(price.value).replace(/[^\d.]/g, "")) || 0;
  const r = landed(p, dealer.value, rates.value);
  const vals = [r.car, r.gst, r.ship, r.ins, r.duty, r.vat, r.marlog, ROAD_CLUJ_EUR, r.rar, FEE_EUR];
  return { vals, total: r.total - r.road + ROAD_CLUJ_EUR + FEE_EUR };
});

// Request form → leads/{autoId} (anyone may create one; only admins read them).
const f = reactive({ name: "", phone: "", email: "", want: "", budget: "", msg: "", consent: false });
const sent = ref(false), busy = ref(false), err = ref("");
async function send() {
  err.value = "";
  if (!f.name.trim() || !(f.phone.trim() || f.email.trim()) || !f.consent) { err.value = L.value.need; return; }
  busy.value = true;
  try { await submitLead({ ...f, lang: lang.value }); sent.value = true; } catch { err.value = L.value.err; } finally { busy.value = false; }
}
const member = computed(() => state.auth === "ok");
// Hero search (like the listing sites): make + model; the area is fixed (Montréal region, our partner's radius) and
// the exact postal code never appears on this public page. Members go to the live search, visitors to the request form.
const router = useRouter();
const make = ref(""), model = ref(""), models = ref<string[]>([]);
const MK = computed(() => MARKET[lang.value]);
async function pickMake() { model.value = ""; models.value = []; const m = make.value, list = await getModels(m); if (make.value === m) models.value = list; }
// Hero search: one row (make, model, year and price min/max); the area is fixed and only named in the note below.
const priceMin = ref(""), priceMax = ref(""), yearMin = ref(""), yearMax = ref("");
const digits = (v: string) => v.replace(/\D/g, "");
function find() {
  const query: Record<string, string> = {};
  if (make.value) { query.make = make.value; if (model.value) query.model = model.value; }
  for (const [k, v] of [["yearMin", yearMin.value], ["yearMax", yearMax.value]] as const) if (digits(v)) query[k] = digits(v);
  if (digits(priceMin.value)) query.priceMin = digits(priceMin.value);
  if (digits(priceMax.value)) query.priceMax = digits(priceMax.value);
  router.push({ path: "/masini", query });
}
</script>

<template>
  <div class="lp">
    <header class="lp-head">
      <a class="brand" :href="base + '#/'" @click.prevent="go('top')"><BrandLogo /></a>
      <nav class="lp-nav" aria-label="Québec Auto"><RouterLink to="/masini">{{ L.cars }}</RouterLink><button v-for="n in L.nav" :key="n[0]" type="button" @click="go(n[0].slice(1))">{{ n[1] }}</button></nav>
      <div class="lp-right">
        <ThemeToggle /><label class="lang"><span class="sr-only">Limba</span><select id="lp-lang" v-model="lang"><option value="ro">RO</option><option value="en">EN</option><option value="fr">FR</option></select></label>
        <RouterLink class="btn lp-ghost" to="/clients" data-act="login">{{ member ? L.hubOpen : L.login }}</RouterLink>
        <button class="cta" type="button" data-act="lp-offer" @click="go('oferta')">{{ L.cta }}</button>
      </div>
    </header>

    <section id="top" class="lp-hero">
      <div class="lp-media" aria-hidden="true"><img :src="heroCar" :srcset="`${heroCarSm} 1100w, ${heroCar} 2000w`" sizes="100vw" alt="" fetchpriority="high"></div>
      <div class="lp-hero-in">
        <h1>{{ L.h1 }}</h1>
        <p class="lp-sub">{{ L.sub }}</p>
        <form class="lp-find" role="search" @submit.prevent="find()">
          <label><span class="sr-only">{{ L.sMake }}</span><select id="lp-make" v-model="make" @change="pickMake"><option value="">{{ MK.allMakes }}</option><optgroup :label="MK.popular"><option v-for="m in TOP_MAKES" :key="m" :value="m">{{ m }}</option></optgroup><optgroup :label="MK.allMakes"><option v-for="m in ALL_MAKES" :key="m" :value="m">{{ m }}</option></optgroup></select></label>
          <label><span class="sr-only">{{ L.sModel }}</span><select id="lp-model" v-model="model" :disabled="!make"><option value="">{{ MK.allModels }}</option><option v-for="m in models" :key="m" :value="m">{{ m }}</option></select></label>
          <label><span class="sr-only">{{ L.phYearMin }}</span><input id="lp-ymin" v-model="yearMin" inputmode="numeric" maxlength="4" :placeholder="L.phYearMin"></label>
          <label><span class="sr-only">{{ L.phYearMax }}</span><input id="lp-ymax" v-model="yearMax" inputmode="numeric" maxlength="4" :placeholder="L.phYearMax"></label>
          <label><span class="sr-only">{{ L.sPriceMin }}</span><input id="lp-pmin" v-model="priceMin" inputmode="numeric" maxlength="7" :placeholder="L.phPriceMin"></label>
          <label><span class="sr-only">{{ L.sPrice }}</span><input id="lp-price" v-model="priceMax" inputmode="numeric" maxlength="7" :placeholder="L.phPriceMax"></label>
          <button class="cta" type="submit" data-act="lp-find">{{ L.sGo }}</button>
        </form>
      </div>
    </section>

    <section class="lp-band"><div class="lp-in">
      <h2>{{ L.whyH }}</h2>
      <div class="lp-why"><article v-for="w in L.why" :key="w[0]"><h3>{{ w[0] }}</h3><p>{{ w[1] }}</p></article></div>
    </div></section>

    <section id="cum" class="lp-band lp-alt"><div class="lp-in">
      <h2>{{ L.howH }}</h2>
      <ol class="lp-how"><li v-for="(s, i) in L.how" :key="s[0]"><span class="n">{{ i + 1 }}</span><div><h3>{{ s[0] }}</h3><p>{{ s[1] }}</p></div></li></ol>
    </div></section>

    <section id="calculator" class="lp-band"><div class="lp-in lp-calc">
      <div>
        <h2>{{ L.calcH }}</h2>
        <p>{{ L.calcLead }}</p>
        <label class="lp-field"><span>{{ L.price }}</span><input id="lp-price" v-model="price" inputmode="decimal"></label>
        <div class="seg" role="group" :aria-label="L.seller">
          <button type="button" :aria-pressed="dealer" data-seller="dealer" @click="dealer = true">{{ L.dealer }}</button>
          <button type="button" :aria-pressed="!dealer" data-seller="private" @click="dealer = false">{{ L.priv }}</button>
        </div>
        <p class="note lp-gst">{{ L.gstInfo }}</p>
        <p class="lp-big" id="lp-total">{{ eur(calc.total) }}</p>
        <p class="note">{{ L.total }}</p>
      </div>
      <div>
        <table class="lp-table"><tbody>
          <tr v-for="(r, i) in L.rows" :key="r" v-show="i !== 1 || dealer"><td>{{ r }}</td><td class="n">{{ eur(calc.vals[i]) }}</td></tr>
          <tr class="tot"><td>{{ L.total }}</td><td class="n">{{ eur(calc.total) }}</td></tr>
        </tbody></table>
        <p class="note">{{ L.calcNote.replace("{rate}", rates.cadEur.toFixed(3).replace(".", lang === "en" ? "." : ",")) }}</p>
      </div>
    </div></section>

    <section id="preturi" class="lp-band lp-alt"><div class="lp-in">
      <h2>{{ L.priceH }}</h2>
      <div class="lp-packs"><article v-for="(p, i) in L.packs" :key="p[0]" :class="{ featured: i === 0 }"><h3>{{ p[0] }}</h3><p class="lp-big">{{ p[1] }}</p><p>{{ p[2] }}</p></article></div>
      <p class="note">{{ L.priceNote }}</p>
    </div></section>

    <section id="intrebari" class="lp-band"><div class="lp-in">
      <h2>{{ L.faqH }}</h2>
      <details v-for="q in L.faq" :key="q[0]" class="lp-faq"><summary>{{ q[0] }}</summary><p>{{ q[1] }}</p></details>
    </div></section>

    <section id="colaborari" class="lp-band"><div class="lp-in">
      <h2>{{ L.partH }}</h2>
      <div class="lp-partners"><a v-for="p in L.part" :key="p[0]" :href="p[2]" target="_blank" rel="noopener"><span class="lp-logo"><img :src="LOGOS[p[0]]" :alt="p[0]" loading="lazy"></span><strong class="sr-only">{{ p[0] }}</strong><span>{{ p[1] }}</span></a></div>
    </div></section>
    <section id="oferta" class="lp-band lp-alt"><div class="lp-in lp-form-wrap">
      <div><h2>{{ L.formH }}</h2><p>{{ L.formLead }}</p></div>
      <p v-if="sent" class="lp-sent" role="status" data-lead="sent">{{ L.sent }}</p>
      <form v-else class="lp-form" novalidate @submit.prevent="send">
        <label class="lp-field"><span>{{ L.f.name }}</span><input id="lp-name" v-model="f.name" autocomplete="name" maxlength="80"></label>
        <label class="lp-field"><span>{{ L.f.phone }}</span><input id="lp-phone" v-model="f.phone" type="tel" autocomplete="tel" maxlength="40"></label>
        <label class="lp-field"><span>{{ L.f.email }}</span><input id="lp-email" v-model="f.email" type="email" autocomplete="email" maxlength="120"></label>
        <label class="lp-field wide"><span>{{ L.f.msg }}</span><textarea id="lp-msg" v-model="f.msg" rows="5" maxlength="2000"></textarea></label>
        <label class="lp-check wide"><input id="lp-consent" v-model="f.consent" type="checkbox"> <span>{{ L.f.consent }}</span></label>
        <p v-if="err" class="lp-err wide" role="alert">{{ err }}</p>
        <button class="cta wide" type="submit" data-act="lp-send" :disabled="busy">{{ L.f.send }}</button>
      </form>
    </div></section>

  </div>
</template>
