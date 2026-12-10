<script setup lang="ts">
// The contact set in Admin → Settings (phone, email, WhatsApp); nothing is shown for empty fields.
import { site } from "../lib/site";
const wa = (n: string) => "https://wa.me/" + n.replace(/[^\d]/g, "");
</script>
<template>
  <p v-if="site.phone || site.email || site.whatsapp" class="site-contact">
    <a v-if="site.phone" :href="'tel:' + site.phone.replace(/\s+/g, '')">☎ {{ site.phone }}</a>
    <a v-if="site.whatsapp" :href="wa(site.whatsapp)" target="_blank" rel="noopener noreferrer">WhatsApp</a>
    <a v-if="site.email" :href="'mailto:' + site.email">✉ {{ site.email }}</a>
  </p>
</template>
