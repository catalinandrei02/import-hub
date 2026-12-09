<script setup lang="ts">
// Hub page head (Dec 2026 rebuild): just the title, an optional line under it and the page's bar (add a client, a picker…).
// The big illustrated heroes are gone from the hub; the public pages have their own.
defineProps<{ title: string; lead?: string; photo?: string; barTitle?: string; barNote?: string; small?: boolean }>();
</script>

<template>
  <div class="phead">
    <div class="phead-t">
      <h1 id="hero-h">{{ title }}</h1>
      <p v-if="$slots.proof" class="note"><slot name="proof" /></p>
      <p v-else-if="lead" class="note">{{ lead }}</p>
    </div>
    <div v-if="$slots.default" class="phead-bar"><slot /></div>
  </div>
</template>
