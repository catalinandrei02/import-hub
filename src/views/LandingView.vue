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
import heroCar from "../assets/hero-car.jpg";
import heroCarSm from "../assets/hero-car-sm.jpg";
import { useRoute, useRouter } from "vue-router";
import { ALL_MAKES, TOP_MAKES } from "../lib/makes";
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
const eur = (n: number) => new Intl.NumberFormat(lang.value === "en" ? "en-IE" : lang.value === "fr" ? "fr-FR" : "ro-RO", { style: "currency", currency: "EUR", currencyDisplay: "narrowSymbol", maximumFractionDigits: 0 }).format(n);
const calc = computed(() => {
  const p = Number(String(price.value).replace(/[^\d.]/g, "")) || 0;
  const r = landed(p, dealer.value, DEF_COSTS);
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
// Hero search like the listing sites: labelled fields, an optional max price and one-click popular makes.
const QUICK = ["Toyota", "Honda", "Audi", "BMW", "Mercedes-Benz", "Lexus", "Mazda", "Porsche"];
const priceMin = ref(""), priceMax = ref("");
const digits = (v: string) => v.replace(/\D/g, "");
function find(quick?: string) {
  const mk = quick || make.value, query: Record<string, string> = {};
  if (mk) { query.make = mk; if (!quick && model.value) query.model = model.value; }
  if (digits(priceMin.value)) query.priceMin = digits(priceMin.value);
  if (digits(priceMax.value)) query.priceMax = digits(priceMax.value);
  router.push({ path: "/masini", query });
}
const extZip = import.meta.env.BASE_URL + "import-hub-extension.zip"; // the members' Chrome extension (unpacked install)
</script>

<template>
  <div class="lp">
    <header class="lp-head">
      <a class="brand" :href="base + '#/'" @click.prevent="go('top')"><BrandLogo /></a>
      <nav class="lp-nav" aria-label="Québec Auto"><RouterLink to="/masini">{{ L.cars }}</RouterLink><button v-for="n in L.nav" :key="n[0]" type="button" @click="go(n[0].slice(1))">{{ n[1] }}</button></nav>
      <div class="lp-right">
        <label class="lang"><span class="sr-only">Limba</span><select id="lp-lang" v-model="lang"><option value="ro">RO</option><option value="en">EN</option><option value="fr">FR</option></select></label>
        <RouterLink class="btn lp-ghost" to="/cars" data-act="login">{{ member ? L.hubOpen : L.login }}</RouterLink>
        <button class="cta" type="button" data-act="lp-offer" @click="go('oferta')">{{ L.cta }}</button>
      </div>
    </header>

    <section id="top" class="lp-hero">
      <div class="lp-media" aria-hidden="true"><img :src="heroCar" :srcset="`${heroCarSm} 1100w, ${heroCar} 2000w`" sizes="100vw" alt="" fetchpriority="high"></div>
      <div class="lp-hero-in">
        <h1>{{ L.h1 }}</h1>
        <p class="lp-sub">{{ L.sub }}</p>
        <form class="lp-find" role="search" @submit.prevent="find()">
          <div class="lp-find-head"><strong>{{ L.sTitle }}</strong><span class="lp-area" :title="L.sAreaNote"><svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M12 21s-6.5-6.1-6.5-11a6.5 6.5 0 0 1 13 0c0 4.9-6.5 11-6.5 11Z" fill="none" stroke="currentColor" stroke-width="1.7"/><circle cx="12" cy="10" r="2.3" fill="none" stroke="currentColor" stroke-width="1.7"/></svg>{{ L.sArea }}</span></div>
          <div class="lp-find-row">
          <label class="lp-ff"><span>{{ L.sMake }}</span><select id="lp-make" v-model="make" @change="pickMake"><option value="">{{ MK.allMakes }}</option><optgroup :label="MK.popular"><option v-for="m in TOP_MAKES" :key="m" :value="m">{{ m }}</option></optgroup><optgroup :label="MK.allMakes"><option v-for="m in ALL_MAKES" :key="m" :value="m">{{ m }}</option></optgroup></select></label>
          <label class="lp-ff"><span>{{ L.sModel }}</span><select id="lp-model" v-model="model" :disabled="!make"><option value="">{{ MK.allModels }}</option><option v-for="m in models" :key="m" :value="m">{{ m }}</option></select></label>
          <label class="lp-ff"><span>{{ L.sPriceMin }}</span><input id="lp-pmin" v-model="priceMin" inputmode="numeric" maxlength="7" :placeholder="L.sAny"></label>
          <label class="lp-ff"><span>{{ L.sPrice }}</span><input id="lp-price" v-model="priceMax" inputmode="numeric" maxlength="7" :placeholder="L.sAny"></label>
          <button class="cta" type="submit" data-act="lp-find"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="m16 16 4.5 4.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>{{ L.sGo }}</button>
          </div>
          <div class="lp-chips"><span>{{ L.sPopular }}</span><button v-for="m in QUICK" :key="m" type="button" @click="find(m)">{{ m }}</button></div>
        </form>
        <ul class="lp-proof"><li v-for="p in L.proof" :key="p">{{ p }}</li><li class="lp-proof-link"><button class="link" type="button" @click="go('calculator')">{{ L.ctaCalc }}</button></li></ul>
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
        <p class="note">{{ L.calcNote }}</p>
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

    <section id="oferta" class="lp-band lp-alt"><div class="lp-in lp-form-wrap">
      <div><h2>{{ L.formH }}</h2><p>{{ L.formLead }}</p><p><RouterLink class="link" to="/masini">{{ L.formSearch }} →</RouterLink></p></div>
      <p v-if="sent" class="lp-sent" role="status" data-lead="sent">{{ L.sent }}</p>
      <form v-else class="lp-form" novalidate @submit.prevent="send">
        <label class="lp-field"><span>{{ L.f.name }}</span><input id="lp-name" v-model="f.name" autocomplete="name" maxlength="80"></label>
        <label class="lp-field"><span>{{ L.f.phone }}</span><input id="lp-phone" v-model="f.phone" type="tel" autocomplete="tel" maxlength="40"></label>
        <label class="lp-field"><span>{{ L.f.email }}</span><input id="lp-email" v-model="f.email" type="email" autocomplete="email" maxlength="120"></label>
        <label class="lp-field wide"><span>{{ L.f.want }}</span><input id="lp-want" v-model="f.want" type="url" inputmode="url" maxlength="200" :placeholder="L.wantPh"></label>
        <label class="lp-field wide"><span>{{ L.f.msg }}</span><textarea id="lp-msg" v-model="f.msg" rows="3" maxlength="2000"></textarea></label>
        <label class="lp-check wide"><input id="lp-consent" v-model="f.consent" type="checkbox"> <span>{{ L.f.consent }}</span></label>
        <p v-if="err" class="lp-err wide" role="alert">{{ err }}</p>
        <button class="cta wide" type="submit" data-act="lp-send" :disabled="busy">{{ L.f.send }}</button>
      </form>
    </div></section>

    <footer class="lp-foot"><p>{{ L.foot }}</p>
      <p class="lp-ext"><a :href="extZip" download>{{ L.ext }}</a></p></footer>
  </div>
</template>
