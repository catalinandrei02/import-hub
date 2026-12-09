<script setup lang="ts">
// Account dropdown in the public headers (Dec 2026: replaces the #/cont page and the old login screen): signed out it is
// the sign-in form (Google or email); signed in it shows saved cars (price now vs when saved) and saved searches.
// Admins don't get it: their header button opens the hub. Opened from anywhere with openAccount() (hearts, hub routes).
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { fill, lang } from "../i18n";
import { ACCT } from "../i18n/account";
import { acct, removeCar, removeSearch, searchQuery, signedIn, type SavedCar } from "../data/account";
import { wantHub, resetPassword, signIn, signInEmail, signOut, signUpEmail, state } from "../data/store";
import { emailError } from "../lib/signin";
import { getCar } from "../lib/market";
import { cad, fmt } from "../lib/format";
import { acctMenu, closeAccount } from "../lib/accountMenu";

const A = computed(() => ACCT[lang.value]);
const route = useRoute(), router = useRouter();
const isIn = computed(() => signedIn());
// A hub address (acctMenu.next) opens only for the team: anyone else signed in sends an access request to the admins
// (once) and the hub opens by itself when it's approved.
const toHub = computed(() => !!acctMenu.next && !router.resolve(acctMenu.next).meta.public);
watch([isIn, () => state.auth, () => acctMenu.open], ([v]) => {
  if (!v || !acctMenu.next || !acctMenu.open) return;
  if (state.auth === "ok") { const n = acctMenu.next; closeAccount(); router.push(n); }
  else if (toHub.value && state.auth === "denied") wantHub();
  else if (!toHub.value) closeAccount();
}, { immediate: true });
const box = ref<HTMLElement | null>(null);
function outside(e: Event) { if (acctMenu.open && box.value && !box.value.contains(e.target as Node)) closeAccount(); }
function esc(e: KeyboardEvent) { if (e.key === "Escape") closeAccount(); }
onMounted(() => { document.addEventListener("pointerdown", outside); document.addEventListener("keydown", esc); });
onBeforeUnmount(() => { document.removeEventListener("pointerdown", outside); document.removeEventListener("keydown", esc); });
watch(() => route.fullPath, () => { if (!acctMenu.next) closeAccount(); });
const label = computed(() => (isIn.value ? (state.user?.name || A.value.my).split(/\s+/)[0] : A.value.login));
const tab = ref<"in" | "up">("in");
const name = ref(""), email = ref(""), pass = ref(""), msg = ref(""), msgOk = ref(false), busy = ref(false);
async function submit() {
  msg.value = ""; msgOk.value = false;
  if (tab.value === "up" && !name.value.trim()) { msg.value = A.value.needName; return; }
  busy.value = true;
  try { if (tab.value === "in") await signInEmail(email.value, pass.value); else await signUpEmail(email.value, pass.value, name.value); pass.value = ""; }
  catch (e) { msg.value = emailError(e); } finally { busy.value = false; }
}
async function forgot() {
  msg.value = ""; busy.value = true;
  try { await resetPassword(email.value); msg.value = A.value.resetSent; msgOk.value = true; }
  catch (e: any) { if (e?.code === "auth/user-not-found") { msg.value = A.value.resetSent; msgOk.value = true; } else msg.value = emailError(e); }
  finally { busy.value = false; }
}
async function google() { msg.value = ""; try { await signIn(); } catch (e) { msg.value = emailError(e); } }

// Today's price of each saved car (our Worker, cached at the edge), compared with the price when it was saved.
const now = reactive<Record<string, { p: number | null; gone: boolean }>>({});
watch(() => acct.cars.map(c => c.u).join(" "), () => {
  for (const c of acct.cars) if (!now[c.u]) getCar(c.u).then(d => (now[c.u] = { p: d.p ?? null, gone: !d.p }), () => (now[c.u] = { p: null, gone: true }));
}, { immediate: true });
function change(c: SavedCar) {
  const n = now[c.u]; if (!n || n.gone || n.p == null || c.p == null || n.p === c.p) return null;
  return n.p < c.p ? { cls: "down", text: fill(A.value.downBy, { v: cad(c.p - n.p) }) } : { cls: "up", text: fill(A.value.upBy, { v: cad(n.p - c.p) }) };
}
const carLink = (c: SavedCar) => ({ path: "/masina", query: { src: "autotrader", u: c.u } });
const searchLabel = (s: (typeof acct.searches)[number]) => [
  [s.make || A.value.allMakes, s.model].filter(Boolean).join(" "),
  s.yearMin || s.yearMax ? A.value.years + " " + [s.yearMin || "…", s.yearMax || "…"].join("–") : "",
  s.priceMin || s.priceMax ? A.value.price + " " + [s.priceMin ? fmt(+s.priceMin) : "…", s.priceMax ? fmt(+s.priceMax) : "…"].join("–") + " $" : "",
  s.cyl ? A.value.engine + " " + s.cyl : "",
].filter(Boolean).join(" · ");
</script>

<template>
  <div ref="box" class="acc-menu">
    <button class="btn lp-ghost" type="button" data-act="account" :aria-expanded="acctMenu.open" aria-haspopup="dialog" @click="acctMenu.open ? closeAccount() : (acctMenu.open = true)">
      <span aria-hidden="true">{{ isIn ? "♥" : "" }}</span> {{ label }}<span v-if="isIn && acct.cars.length" class="acc-n">{{ acct.cars.length }}</span></button>
    <div v-if="acctMenu.open" class="acc-pop" role="dialog" :aria-label="A.title">

      <p class="acc-title"><b>{{ isIn ? fill(A.hi, { n: label }) : A.title }}</b><br><small class="note">{{ A.lead }}</small></p>

      <p v-if="isIn && toHub && state.auth === 'denied'" class="note acc-req" role="status" data-sec="hub-request">{{ state.request === "failed" ? A.reqFail : A.reqSent }}</p>
      <section v-if="!isIn" class="acc-login" aria-labelledby="acc-h">
        <h2 id="acc-h" class="sr-only">{{ A.title }}</h2>
        <button class="btn acc-google" type="button" data-act="acc-google" @click="google">
          <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.3-.4-3.5z"/><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.3-.4-3.5z"/></svg>
          {{ A.google }}</button>
        <p class="note acc-or">{{ A.or }}</p>
        <form class="acc-form" novalidate @submit.prevent="submit">
          <label v-if="tab === 'up'" class="lp-field"><span>{{ A.name }}</span><input id="acc-name" v-model="name" autocomplete="given-name" maxlength="30"></label>
          <label class="lp-field"><span>{{ A.email }}</span><input id="acc-email" v-model="email" type="email" autocomplete="email" maxlength="120"></label>
          <label class="lp-field"><span>{{ A.pass }}</span><input id="acc-pass" v-model="pass" type="password" :autocomplete="tab === 'in' ? 'current-password' : 'new-password'" maxlength="100"></label>
          <p v-if="msg" class="note" :class="msgOk ? 'lp-ok' : 'lp-err'" role="status">{{ msg }}</p>
          <button class="cta" type="submit" :disabled="busy">{{ tab === "in" ? A.in : A.up }}</button>
          <div class="acc-links">
            <button class="link" type="button" @click="tab = tab === 'in' ? 'up' : 'in'; msg = ''">{{ tab === "in" ? A.toUp : A.toIn }}</button>
            <button v-if="tab === 'in'" class="link" type="button" :disabled="busy || !email" @click="forgot">{{ A.forgot }}</button>
          </div>
        </form>
      </section>

      <template v-else>
        <section class="acc-sec" data-sec="saved-cars" aria-labelledby="acc-cars">
          <h2 id="acc-cars">{{ A.cars }} <small class="note">({{ acct.cars.length }})</small></h2>
          <p v-if="!acct.cars.length" class="note">{{ A.noCars }} <RouterLink class="link" to="/masini" @click="closeAccount">{{ A.search }} →</RouterLink></p>
          <ul v-else class="acc-cars">
            <li v-for="c in acct.cars" :key="c._id">
              <RouterLink class="acc-img" :to="carLink(c)" @click="closeAccount"><img v-if="c.img" :src="c.img" alt="" loading="lazy" referrerpolicy="no-referrer"></RouterLink>
              <div class="acc-t"><RouterLink :to="carLink(c)" @click="closeAccount"><b>{{ c.t }}</b></RouterLink>
                <small class="note">{{ [c.k != null ? fmt(c.k) + " km" : "", c.city].filter(Boolean).join(" · ") }}</small>
                <small v-if="now[c.u]?.gone" class="note lp-err">{{ A.gone }}</small>
                <span class="acc-p"><b>{{ now[c.u]?.p != null ? cad(now[c.u].p!) : c.p != null ? cad(c.p) : "—" }}</b>
                  <small v-if="change(c)" :class="'acc-' + change(c)!.cls">{{ change(c)!.text }}</small>
                  <small v-if="change(c) && c.p != null" class="note">{{ fill(A.savedAt, { p: cad(c.p) }) }}</small></span></div>
              <button class="btn" type="button" data-act="unsave" @click="removeCar(c._id)">{{ A.remove }}</button>
            </li>
          </ul>
        </section>

        <section class="acc-sec" data-sec="saved-searches" aria-labelledby="acc-s">
          <h2 id="acc-s">{{ A.searches }} <small class="note">({{ acct.searches.length }})</small></h2>
          <p v-if="!acct.searches.length" class="note">{{ A.noSearches }}</p>
          <ul v-else class="acc-searches">
            <li v-for="s in acct.searches" :key="s._id"><span>{{ searchLabel(s) }}</span>
              <span class="acc-act"><RouterLink class="btn" :to="{ path: '/masini', query: searchQuery(s) }" @click="closeAccount">{{ A.open }}</RouterLink>
                <button class="btn" type="button" @click="removeSearch(s._id)">{{ A.remove }}</button></span></li>
          </ul>
          <p class="note">{{ A.alerts }}</p>
        </section>

        <div class="acc-foot">
          <button class="btn" type="button" data-act="acc-out" @click="signOut()">{{ A.out }}</button>
        </div>
      </template>
    </div>
  </div>
</template>
