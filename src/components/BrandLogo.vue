<script setup lang="ts">
// Québec Auto logo: a fleur-de-lis whose foot becomes a road (dashed centre line) on a blue tile, plus the wordmark.
defineProps<{ text?: boolean }>();
</script>

<template>
  <span class="qa-logo">
    <svg class="qa-mark" viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <linearGradient id="qa-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4d8bff" /><stop offset="1" stop-color="#1c46c4" /></linearGradient>
        <path id="qa-lys" d="M0-5C1.7-3.2 1.7-.6 0 1.1-1.7-.6-1.7-3.2 0-5ZM.9 1.2C1.2-1.6 3.9-2.8 4.5-.6 4.9.9 3.6 1.9 2.8 1.3 3.6.9 3.4-.4 2.7-.2 1.9 0 1.7.8 1.6 1.2ZM-.9 1.2C-1.2-1.6-3.9-2.8-4.5-.6-4.9.9-3.6 1.9-2.8 1.3-3.6.9-3.4-.4-2.7-.2-1.9 0-1.7.8-1.6 1.2ZM-2.4 1.3H2.4V2.3H-2.4Z" />
      </defs>
      <rect width="64" height="64" rx="14" fill="url(#qa-g)" />
      <use href="#qa-lys" transform="translate(32 27) scale(4.1)" fill="#fff" />
      <path d="M27.2 37.8 H36.8 L45 56 H19 Z" fill="#fff" />
      <path d="M32 40.5 V43.5 M32 46.5 V49.5 M32 52.5 V55.5" stroke="#1c46c4" stroke-width="1.8" stroke-linecap="round" />
    </svg>
    <span v-if="text !== false" class="qa-word">QUÉBEC <b>AUTO</b></span>
  </span>
</template>
