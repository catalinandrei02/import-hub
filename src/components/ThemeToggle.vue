<script setup lang="ts">
// Day / night switch for every header (public pages and the hub).
import { computed } from "vue";
import { lang } from "../i18n";
import { theme, toggleTheme } from "../lib/theme";
const label = computed(() => ({ ro: ["Mod noapte", "Mod zi"], en: ["Night mode", "Day mode"], fr: ["Mode nuit", "Mode jour"] })[lang.value][theme.value === "day" ? 0 : 1]);
</script>

<template>
  <button class="themebtn" type="button" data-act="theme" :aria-label="label" :title="label" @click="toggleTheme">
    <svg v-if="theme === 'day'" width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" /></svg>
    <svg v-else width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="4" stroke="currentColor" stroke-width="1.6" /><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" /></svg>
  </button>
</template>
