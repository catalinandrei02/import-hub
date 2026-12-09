<script setup lang="ts">
// Header of the public pages (landing, car search, car page): logo, cars, language, hub/sign-in, offer.
import { computed } from "vue";
import { lang } from "../i18n";
import { LANDING } from "../i18n/landing";
import { state } from "../data/store";
import BrandLogo from "./BrandLogo.vue";
const L = computed(() => LANDING[lang.value]);
const member = computed(() => state.auth === "ok");
const carsLabel = computed(() => ({ ro: "Mașini de vânzare", en: "Cars for sale", fr: "Véhicules à vendre" })[lang.value]);
</script>

<template>
  <header class="lp-head">
    <RouterLink class="brand" to="/"><BrandLogo /></RouterLink>
    <nav class="lp-nav" aria-label="Québec Auto"><RouterLink to="/masini">{{ carsLabel }}</RouterLink></nav>
    <div class="lp-right">
      <label class="lang"><span class="sr-only">Limba</span><select v-model="lang"><option value="ro">RO</option><option value="en">EN</option><option value="fr">FR</option></select></label>
      <RouterLink class="btn lp-ghost" to="/cars">{{ member ? L.hubOpen : L.login }}</RouterLink>
    </div>
  </header>
</template>
