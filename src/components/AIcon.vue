<script setup lang="ts">
// Québec Auto's own line icons (drawn for this site, 24×24, currentColor). Decorative: the button or link carries the label.
import { computed } from "vue";
const P: Record<string, string> = {
  forward: "M9 5l7 7-7 7", back: "M15 5l-7 7 7 7", cancel: "M6 6l12 12M18 6L6 18", "arrow-down": "M6 9l6 6 6-6",
  search: "M10.5 17a6.5 6.5 0 1 1 0-13 6.5 6.5 0 0 1 0 13zM15.5 15.5L20 20",
  edit: "M4 20h4L19.5 8.5a2.1 2.1 0 0 0-3-3L5 17v3zM14.5 7.5l2 2",
  user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.5 20c1.4-3.6 4.2-5.5 7.5-5.5s6.1 1.9 7.5 5.5",
  calculator: "M6 3h12v18H6zM9 7h6M9 11.5h.01M12 11.5h.01M15 11.5h.01M9 15.5h.01M12 15.5h.01M15 15.5h.01",
  car: "M3.5 16v-3.2L5.6 8h12.8l2.1 4.8V16zM7.5 16v2M16.5 16v2M7.5 13h.01M16.5 13h.01",
  "car-search": "M3.5 16v-3.2L5.6 8h8.4M3.5 16h9M7.5 16v2M17 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.2 14.2L21 16",
  documents: "M7 3h7l4 4v14H7zM14 3v4h4M10 12h5M10 16h5", share: "M12 3v12M8 7l4-4 4 4M5 13v7h14v-7",
  download: "M12 4v11M8 11l4 4 4-4M5 20h14", play: "M8 5.5v13l10.5-6.5z", pause: "M9 5v14M15 5v14",
  refresh: "M19.5 12a7.5 7.5 0 1 1-2.2-5.3M19.5 4.5v4h-4",
  pin: "M12 21s-6.5-6.1-6.5-11a6.5 6.5 0 0 1 13 0c0 4.9-6.5 11-6.5 11ZM12 7.7a2.3 2.3 0 1 0 0 4.6 2.3 2.3 0 0 0 0-4.6Z",
};
export type IconName = keyof typeof P;
const props = defineProps<{ name: IconName; size?: number }>();
const s = computed(() => props.size || 24);
</script>
<template>
  <span class="aicon" aria-hidden="true"><svg :width="s" :height="s" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path :d="P[name]" :fill="name === 'play' ? 'currentColor' : 'none'" /></svg></span>
</template>
