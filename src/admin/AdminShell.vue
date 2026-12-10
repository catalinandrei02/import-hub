<script setup lang="ts">
// Admin panel frame (Dec 2026 rebuild): side menu on desktop (Requests · Clients · Settings), a top bar with tabs on phones.
import { computed } from "vue";
import { lang } from "../i18n";
import { ADM } from "../i18n/admin";
import { signOut, state } from "../data/store";
import BrandLogo from "../components/BrandLogo.vue";

const A = computed(() => ADM[lang.value]);
const newLeads = computed(() => state.leads.filter(l => l.status !== "contacted").length);
const nav = computed(() => [
  { to: "/cereri", label: A.value.requests, n: newLeads.value + state.requests.length },
  { to: "/clients", label: A.value.clients, n: 0 },
  { to: "/admin", label: A.value.settings, n: 0 },
]);
</script>

<template>
  <div class="adm">
    <aside class="adm-side">
      <RouterLink class="adm-brand" to="/" :aria-label="A.site"><BrandLogo /></RouterLink>
      <nav class="adm-nav" aria-label="Admin">
        <RouterLink v-for="n in nav" :key="n.to" :to="n.to">{{ n.label }}<span v-if="n.n" class="adm-badge">{{ n.n }}</span></RouterLink>
      </nav>
      <div class="adm-me">
        <label class="lang"><span class="sr-only">Limba</span><select v-model="lang"><option value="ro">RO</option><option value="en">EN</option><option value="fr">FR</option></select></label>
        <span class="adm-who">{{ (state.user?.name || "").split(/\s+/)[0] }}</span>
        <RouterLink class="link" to="/">{{ A.site }}</RouterLink>
        <button class="link" type="button" @click="signOut()">{{ A.out }}</button>
      </div>
    </aside>
    <main id="main" class="adm-main" tabindex="-1"><RouterView /></main>
  </div>
</template>
