<script setup lang="ts">
import { useRoute, useRouter } from "vue-router";
const route = useRoute(), router = useRouter();
import { t } from "./i18n";
import { ui } from "./ui";
import AppHeader from "./components/AppHeader.vue";
import CarDetail from "./components/CarDetail.vue";
import CarDialog from "./components/CarDialog.vue";
import { state, canWrite } from "./data/store";
import { watch } from "vue";
import { hasExtension } from "./lib/extension";
import { isDue, runDaily } from "./lib/priceCheck";
import { startAutoClients } from "./lib/autoClient";
import { openAccount } from "./lib/accountMenu";
startAutoClients(); // site requests with a car link become client files
// The hub is for the team: anyone else (signed out, or signed in without a members doc) goes to the account page,
// which signs them in and, for a hub address, sends the access request. The real protection is firestore.rules.
watch(() => [state.auth, route.fullPath] as const, ([a]) => {
  if (route.meta.public || a === "ok" || a === "loading") return;
  const next = route.fullPath; router.replace("/").then(() => openAccount(next));
}, { immediate: true });

// Daily price check: starts by itself once per visit when the last one is over 20 h old and this Chrome has the extension.
let tried = false;
watch(() => [hasExtension.value, canWrite.value, state.carsLoaded, state.pricesLoaded], () => {
  if (tried || !hasExtension.value || !canWrite.value || !state.carsLoaded || !state.pricesLoaded) return;
  if (!isDue(state.prices)) return; // price check of the clients' cars only; the old automatic search is off (CarGurus dropped)
  tried = true; runDaily({ prices: true, search: false });
}, { immediate: true });
</script>

<template>
  <RouterView v-if="route.meta.public" />
  <template v-else-if="state.auth === 'ok'">
  <a class="skip" href="#main">{{ t.c.skip }}</a>
  <div class="app">
    <AppHeader />
    <main id="main" tabindex="-1"><RouterView /></main>
  </div>
  <CarDetail v-if="ui.detail" />
  <CarDialog v-if="ui.dialog?.kind === 'car'" :car="ui.dialog.car" :imported="ui.dialog.imported" :auto-fill="ui.dialog.autoFill" />
  </template>
  <div v-if="ui.toast" class="toast" role="status">{{ ui.toast }}</div>
</template>
