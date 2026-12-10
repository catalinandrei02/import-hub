<script setup lang="ts">
// Clients: the list on the left (search + active/finished), the open file on the right (#/clients/:id). Phones show one at a time.
// "New client" takes a name and, optionally, an AutoTrader link that our Worker reads. #/clients?add=<listing> comes from
// "Save to hub" on the public car page.
import { computed, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { lang } from "../i18n";
import { ADM } from "../i18n/admin";
import { canWrite, state } from "../data/store";
import { carName } from "../lib/cars";
import { countDone } from "../lib/cars";
import { docsFor, stepsFor } from "../i18n/content";
import { parseImport } from "../lib/importer";
import { createClient } from "./data";
import { toast } from "../ui";
import ClientFile from "./ClientFile.vue";

const A = computed(() => ADM[lang.value]);
const route = useRoute(), router = useRouter();
const id = computed(() => String(route.params.id || ""));
const open = computed(() => state.cars.find(c => c._id === id.value) || null);
const q = ref(""), tab = ref<"active" | "finished" | "all">("active");
const DONE = ["arrived", "dropped"];
const stepKeys = computed(() => stepsFor(lang.value, "dealer").map(s => s.key));
const list = computed(() => {
  const s = q.value.trim().toLowerCase();
  return state.cars
    .filter(c => tab.value === "all" || (tab.value === "finished") === DONE.includes(String(c.status)))
    .filter(c => !s || [c.client, c.phone, c.email, c.title, c.year, c.vin, c.trim].join(" ").toLowerCase().includes(s))
    .sort((a, b) => String(b.updatedAt || b.addedAt || "").localeCompare(String(a.updatedAt || a.addedAt || "")));
});
void docsFor;

const adding = ref(false), nName = ref(""), nLink = ref(""), busy = ref(false);
async function create() {
  if (!nName.value.trim() && !nLink.value.trim()) return;
  busy.value = true;
  try { const [nid, ok] = await createClient({ client: nName.value.trim(), url: nLink.value.trim() }); if (!ok) toast(A.value.readFail); adding.value = false; nName.value = nLink.value = ""; router.push("/clients/" + nid); }
  catch { toast("Error"); } finally { busy.value = false; }
}
// From the public car page ("Save to hub"): the listing as read there becomes a new client file.
watch([() => route.query.add, canWrite], async ([raw, ok]) => {
  if (typeof raw !== "string" || !ok) return;
  const p = parseImport(raw); router.replace({ query: {} });
  if (!p) return;
  const [nid] = await createClient({ url: String(p.url || ""), listing: p as Record<string, unknown> });
  router.push("/clients/" + nid);
}, { immediate: true });
</script>

<template>
  <div class="cl" :class="{ 'has-open': !!id }">
    <section class="cl-list" :aria-label="A.clients">
      <header class="cl-head">
        <h1>{{ A.clients }} <small class="note">{{ state.cars.length }}</small></h1>
        <button class="btn cta" type="button" data-act="add-client" :disabled="!canWrite" @click="adding = !adding">+ {{ A.add }}</button>
      </header>
      <form v-if="adding" class="adm-card cl-add" @submit.prevent="create">
        <label class="lp-field"><span>{{ A.addName }}</span><input v-model="nName" maxlength="80" autocomplete="off"></label>
        <label class="lp-field"><span>{{ A.addLink }}</span><input v-model="nLink" inputmode="url" placeholder="https://www.autotrader.ca/offers/…"></label>
        <button class="btn cta" type="submit" :disabled="busy">{{ busy ? A.reading : A.create }}</button>
      </form>
      <input v-model="q" class="cl-q" type="search" :placeholder="A.search" :aria-label="A.search">
      <div class="cl-tabs" role="tablist">
        <button v-for="k in (['active', 'finished', 'all'] as const)" :key="k" type="button" role="tab" :aria-selected="tab === k" @click="tab = k">{{ k === "all" ? A.all : k === "active" ? A.active : A.finished }}</button>
      </div>
      <p v-if="!list.length" class="note">{{ A.none }}</p>
      <ul class="cl-items">
        <li v-for="c in list" :key="c._id">
          <RouterLink :to="'/clients/' + c._id" :class="{ on: c._id === id }">
            <img v-if="c.photos?.[0]" :src="c.photos[0]" alt="" loading="lazy" referrerpolicy="no-referrer"><span v-else class="cl-ph" />
            <span class="cl-t"><b>{{ c.client || "—" }}</b><small>{{ carName(c) }}</small>
              <small class="cl-meta"><span class="cl-st" :data-st="c.status">{{ A.st[(c.status || 'contacted') as keyof typeof A.st] }}</span>
                {{ countDone(c.steps, stepKeys) }}/{{ stepKeys.length }}</small></span>
          </RouterLink>
        </li>
      </ul>
    </section>
    <section class="cl-file">
      <ClientFile v-if="open" :key="open._id" :car="open" />
      <p v-else-if="id && state.carsLoaded" class="note">{{ A.none }}</p>
      <p v-else class="note cl-pick">{{ A.pick }}</p>
    </section>
  </div>
</template>
