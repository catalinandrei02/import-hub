<script setup lang="ts">
// One client file: client details, stage, the car (from the listing), estimated cost in Cluj, steps and documents
// (ticked with the date), notes and Carfax. Every field saves by itself when you leave it.
import { computed, ref } from "vue";
import { useRouter } from "vue-router";
import { lang } from "../i18n";
import { ADM } from "../i18n/admin";
import { canWrite, state } from "../data/store";
import type { Car } from "../data/types";
import { STATUSES } from "../lib/constants";
import { carName, parseNum, safeUrl } from "../lib/cars";
import { carLanded } from "../lib/costs";
import { cad, eur } from "../lib/format";
import { docsFor, stepsFor } from "../i18n/content";
import { tick } from "../lib/tick";
import { deleteClient, patch, setPrice } from "./data";
import { toast } from "../ui";
import CarfaxSection from "../components/CarfaxSection.vue";

const props = defineProps<{ car: Car }>();
const A = computed(() => ADM[lang.value]);
const router = useRouter();
const c = computed(() => props.car);

async function save(k: string, raw: string) {
  const v = raw.trim();
  if (String(c.value[k] ?? "") === v) return;
  try {
    if (k === "price") await setPrice(c.value, parseNum(v));
    else await patch(c.value._id, { [k]: k === "year" || k === "km" ? parseNum(v) : v.slice(0, k === "notes" ? 4000 : 600) });
    toast(A.value.saved);
  } catch { toast("Error"); }
}
const on = (e: Event) => (e.target as HTMLInputElement).value;
const steps = computed(() => stepsFor(lang.value, "dealer"));
// Notes in the document lists ("originals aren't needed", "what the Q7 needed…") aren't documents: left out here.
const NOTE = /^(Originalele|Originals|Les originaux|Ce s-a cerut|What was asked|Ce qui a été demandé)/i;
const docs = computed(() => docsFor(lang.value, "dealer").map(g => ({ ...g, items: g.items.filter(i => !NOTE.test(i.text)) })));
const done = (m: unknown, k: string) => !!(m as Record<string, unknown> | undefined)?.[k];
const dateOf = (m: unknown, k: string) => { const v = (m as Record<string, unknown> | undefined)?.[k]; return typeof v === "string" ? v : ""; };
const nSteps = computed(() => steps.value.filter(s => done(c.value.steps, s.key)).length);
const nDocs = computed(() => docs.value.reduce((n, g) => n + g.items.filter(i => done(c.value.docs, i.key)).length, 0));
const allDocs = computed(() => docs.value.reduce((n, g) => n + g.items.length, 0));
const gst = computed(() => c.value.gst !== false);
const land = computed(() => carLanded(c.value, state.costs));
const photo = ref(0);
const armed = ref(false);
async function del() {
  if (!armed.value) { armed.value = true; setTimeout(() => (armed.value = false), 4000); return; }
  try { await deleteClient(c.value); router.push("/clients"); } catch { toast("Error"); }
}
</script>

<template>
  <article class="cf">
    <RouterLink class="link cf-back" to="/clients">← {{ A.back }}</RouterLink>
    <header class="cf-head">
      <div><h1>{{ c.client || "—" }}</h1><p class="note">{{ carName(c) }}{{ c.trim ? " · " + c.trim : "" }}</p></div>
      <label class="cf-st"><span class="sr-only">{{ A.status }}</span>
        <select :value="c.status || 'contacted'" :data-st="c.status" :disabled="!canWrite" @change="save('status', on($event))">
          <option v-for="s in STATUSES" :key="s" :value="s">{{ A.st[s] }}</option></select></label>
    </header>

    <section class="adm-card cf-grid" data-sec="client">
      <h2>{{ A.client }}</h2>
      <label class="lp-field"><span>{{ A.name }}</span><input :value="c.client" maxlength="80" :disabled="!canWrite" @change="save('client', on($event))"></label>
      <label class="lp-field"><span>{{ A.phone }} <a v-if="c.phone" :href="'tel:' + c.phone" class="link">↗</a></span><input :value="c.phone" type="tel" maxlength="30" :disabled="!canWrite" @change="save('phone', on($event))"></label>
      <label class="lp-field"><span>{{ A.email }} <a v-if="c.email" :href="'mailto:' + c.email" class="link">↗</a></span><input :value="c.email" type="email" maxlength="120" :disabled="!canWrite" @change="save('email', on($event))"></label>
    </section>

    <section class="adm-card" data-sec="car">
      <h2>{{ A.title }}</h2>
      <div class="cf-car">
        <div v-if="c.photos?.length" class="cf-gal">
          <img :src="c.photos[photo]" alt="" referrerpolicy="no-referrer">
          <div class="cf-thumbs"><button v-for="(p, i) in c.photos.slice(0, 12)" :key="p" type="button" :class="{ on: i === photo }" @click="photo = i"><img :src="p" alt="" loading="lazy" referrerpolicy="no-referrer"></button></div>
        </div>
        <div class="cf-grid">
          <label class="lp-field full"><span>{{ A.title }}</span><input :value="c.title" maxlength="80" :disabled="!canWrite" @change="save('title', on($event))"></label>
          <label class="lp-field"><span>{{ A.year }}</span><input :value="c.year ?? ''" inputmode="numeric" :disabled="!canWrite" @change="save('year', on($event))"></label>
          <label class="lp-field"><span>{{ A.price }}</span><input :value="c.price ?? ''" inputmode="numeric" :disabled="!canWrite" @change="save('price', on($event))"></label>
          <label class="lp-field"><span>{{ A.km }}</span><input :value="c.km ?? ''" inputmode="numeric" :disabled="!canWrite" @change="save('km', on($event))"></label>
          <label class="lp-field"><span>{{ A.vin }}</span><input :value="c.vin" maxlength="17" class="mono" :disabled="!canWrite" @change="save('vin', on($event).toUpperCase())"></label>
          <label class="lp-field full"><span>{{ A.url }} <a v-if="safeUrl(c.url)" :href="safeUrl(c.url)" target="_blank" rel="noopener noreferrer" class="link">{{ A.open }} ↗</a></span><input :value="c.url" inputmode="url" :disabled="!canWrite" @change="save('url', on($event))"></label>
        </div>
      </div>
      <div v-if="land" class="cf-cost">
        <span>{{ A.landed }}: <b>{{ eur(land.total) }}</b> <small class="note">({{ c.price ? cad(c.price) : "" }})</small></span>
        <label class="se-ck"><input type="checkbox" :checked="gst" :disabled="!canWrite" @change="patch(c._id, { gst: ($event.target as HTMLInputElement).checked })"> {{ gst ? A.gstOn : A.gstOff }}</label>
      </div>
    </section>

    <section class="adm-card" data-sec="steps">
      <h2>{{ A.steps }} <small class="note">{{ nSteps }}/{{ steps.length }}</small></h2>
      <div class="cf-group">
        <label v-for="s in steps" :key="s.key" class="cf-check" :class="{ done: done(c.steps, s.key) }">
          <input type="checkbox" :checked="done(c.steps, s.key)" :disabled="!canWrite" @change="tick(c._id, 'steps', s.key, ($event.target as HTMLInputElement).checked)">
          <span>{{ s.title }}</span><small class="note">{{ dateOf(c.steps, s.key) }}</small></label>
      </div>
    </section>

    <section class="adm-card" data-sec="docs">
      <h2>{{ A.docs }} <small class="note">{{ nDocs }}/{{ allDocs }}</small></h2>
      <div v-for="g in docs" :key="g.gi" class="cf-group"><h3>{{ g.title }}</h3>
        <label v-for="i in g.items" :key="i.key" class="cf-check" :class="{ done: done(c.docs, i.key) }">
          <input type="checkbox" :checked="done(c.docs, i.key)" :disabled="!canWrite" @change="tick(c._id, 'docs', i.key, ($event.target as HTMLInputElement).checked)">
          <span>{{ i.text }}</span><small class="note">{{ dateOf(c.docs, i.key) }}</small></label>
      </div>
    </section>

    <section class="adm-card" data-sec="notes">
      <h2>{{ A.notes }}</h2>
      <label class="lp-field"><span class="sr-only">{{ A.notes }}</span><textarea :value="c.notes" rows="5" maxlength="4000" :disabled="!canWrite" @change="save('notes', on($event))" /></label>
    </section>

    <section class="adm-card" data-sec="carfax"><h2>{{ A.carfax }}</h2><CarfaxSection :car="c" /></section>

    <button class="btn" :class="{ danger: armed }" type="button" data-act="del-client" :disabled="!canWrite" @click="del">{{ armed ? A.sure : A.delClient }}</button>
  </article>
</template>
