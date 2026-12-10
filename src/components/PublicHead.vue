<script setup lang="ts">
// Header of the car search and car pages: logo, cars + the landing sections (#/?s=<id>), language, hub/sign-in, offer.
import { computed } from "vue";
import { lang } from "../i18n";
import { withPrices } from "../lib/site";
import { LANDING } from "../i18n/landing";
import { isAdmin } from "../data/store";
import BrandLogo from "./BrandLogo.vue";
import AccountMenu from "./AccountMenu.vue";
const L = computed(() => withPrices(LANDING[lang.value], lang.value));
const member = isAdmin; // admins: the account button opens the hub directly, labelled "Admin"
</script>

<template>
  <header class="lp-head">
    <RouterLink class="brand" to="/"><BrandLogo /></RouterLink>
    <nav class="lp-nav" aria-label="Québec Auto"><RouterLink to="/masini">{{ L.cars }}</RouterLink><RouterLink v-for="n in L.nav" :key="n[0]" :to="{ path: '/', query: { s: n[0].slice(1) } }">{{ n[1] }}</RouterLink></nav>
    <div class="lp-right"><label class="lang"><span class="sr-only">Limba</span><select v-model="lang"><option value="ro">RO</option><option value="en">EN</option><option value="fr">FR</option></select></label>
      <RouterLink v-if="member" class="btn lp-ghost" to="/clients" data-act="account">Admin</RouterLink>
        <AccountMenu v-else />
      <RouterLink class="cta" :to="{ path: '/', query: { s: 'oferta' } }">{{ L.cta }}</RouterLink>
    </div>
  </header>
</template>
