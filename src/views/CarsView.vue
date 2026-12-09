<script setup lang="ts">
import AIcon from "../components/AIcon.vue";
import { computed, onMounted, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { MAX_PHOTOS, findSaved, mergeExtras, parseImport } from "../lib/importer";
import { COL, admin, canWrite, isAdmin, queue, state } from "../data/store";
import { sortCars } from "../lib/cars";
import { fmtDate } from "../lib/format";
import { fill, t } from "../i18n";
import { toast, ui } from "../ui";
import HeroSection from "../components/HeroSection.vue";
import StatusBanner from "../components/StatusBanner.vue";
import CarCard from "../components/CarCard.vue";
import PriceCheckBar from "../components/PriceCheckBar.vue";

// Opens on "All" every time (owner's choice).
const filter = ref<"active" | "dropped" | "all">("all");
const vin = ref("");

const list = computed(() => state.cars.filter(c => filter.value === "all" || (filter.value === "dropped" ? c.status === "dropped" : c.status !== "dropped")).slice().sort(sortCars));
// New requests from the public page (admins read them): each one can become a client file.
const leads = computed(() => (isAdmin.value ? state.leads.filter(l => l.status === "new") : []));
const armedLead = ref("");
function leadToClient(l: Record<string, any>) {
  const url = /^https?:\/\/\S+$/i.test(String(l.want || "").trim()) ? String(l.want).trim() : "";
  ui.dialog = { kind: "car", car: { client: l.name || "", phone: l.phone || "", email: l.email || "", notes: l.msg || "", url, leadId: l._id, status: "contacted", sellerType: "dealer" }, imported: true, autoFill: !!url };
}
function leadDone(id: string) { admin.leadStatus(id, "contacted").catch(() => toast(t.value.c.error)); }
function leadDel(id: string) { if (armedLead.value !== id) { armedLead.value = id; return; } admin.leadRemove(id).catch(() => toast(t.value.c.error)); }
const loading = computed(() => !state.carsLoaded && (state.data === "loading" || state.data === "stale"));

// The bar adds cars by listing link only (owner's request): the form opens and fills itself in (Chrome extension).
// A car without a link is still added with "Add car" in the header.
function addFromVin() {
  const v = vin.value.trim();
  if (!/^https?:\/\/\S+\.\S+/i.test(v)) { toast(t.value.hero.linkOnly); return; }
  ui.dialog = { kind: "car", car: { url: v }, autoFill: true }; vin.value = "";
}
// Arriving from the "Add to Import Hub" bookmark: #/cars?add=<listing data>
const route = useRoute(), router = useRouter();
let pending = "";
function takeImport() {
  const raw = route.query.add;
  if (typeof raw === "string" && raw) { pending = raw; router.replace({ query: {} }); }
  if (!pending) return;
  // Wait for the saved cars, so an already-saved listing is recognised instead of added twice.
  if (state.auth === "loading" || (state.auth === "ok" && !state.carsLoaded)) return;
  const car = parseImport(pending); pending = "";
  if (!car) return;
  const old = findSaved(state.cars, car);
  if (!old) { ui.dialog = { kind: "car", car: { status: "watching", sellerType: "dealer", ...car }, imported: true }; return; }
  // Already saved: add the listing's photos on their own. A new price still goes through the form (price history).
  const have = old.photos || [];
  const photos = [...have, ...(car.photos || []).filter(u => !have.includes(u))].slice(0, MAX_PHOTOS);
  const added = photos.length - have.length;
  ui.selCar = old._id;
  const more = mergeExtras(old, car); // equipment, Carfax links, history the car didn't have yet
  if (car.price && old.price !== car.price) { ui.dialog = { kind: "car", car: { ...old, ...more, photos, price: car.price }, imported: true }; return; }
  if ((!added && !Object.keys(more).length) || !canWrite.value) { toast(t.value.imp.same); return; }
  queue(COL + "/" + old._id, b => b.update(COL + "/" + old._id, { ...more, photos, updatedAt: new Date().toISOString() }))
    .then(() => toast(fill(t.value.imp.added, { n: added })), () => toast(t.value.c.error));
}
watch(() => [state.auth, state.carsLoaded], takeImport);
onMounted(takeImport);
watch(() => route.query.add, takeImport);
</script>

<template>
  <HeroSection :title="t.hub.clients">
    <div class="addrowbar">
      <form class="pillform" novalidate autocomplete="off" @submit.prevent="addFromVin">
        <label class="sr-only" for="hero-vin">{{ t.hero.vinL }}</label>
        <input id="hero-vin" v-model="vin" type="url" inputmode="url" maxlength="600" spellcheck="false" :placeholder="t.hero.vinPh" :title="t.hero.vinPh">
        <button class="cta" type="submit" :disabled="!canWrite"><span class="btxt">{{ t.hub.add }}</span> <AIcon name="forward" /></button>
      </form>
      <div class="seg" role="group" :aria-label="t.f.status">
        <button v-for="f in ([['active', t.cars.all], ['dropped', t.cars.dropped], ['all', t.cars.allAll]] as const)" :key="f[0]" type="button" :data-filter="f[0]" :aria-pressed="filter === f[0]" @click="filter = f[0]">{{ f[1] }}</button>
      </div>
    </div>
  </HeroSection>

  <div class="content solo">
    <div class="main">
      <StatusBanner />

      <section v-if="leads.length" class="glass pad" data-sec="leads" style="display:grid;gap:12px">
        <h2 class="label">{{ t.hub.newReq }}<span class="ucount">{{ leads.length }}</span></h2>
        <ul class="arows">
          <li v-for="l in leads" :key="l._id" class="arow" :data-lead="l._id">
            <span class="who"><b>{{ l.name }}</b>
              <small>{{ [l.phone, l.email].filter(Boolean).join(" · ") }} · {{ fmtDate(l.at) }}</small>
              <small v-if="l.want">{{ l.want }}</small>
              <small v-if="l.msg" style="white-space:pre-wrap">{{ l.msg }}</small></span>
            <span class="aact">
              <button class="btn primary" type="button" data-act="lead-client" :disabled="!canWrite" @click="leadToClient(l)">{{ t.hub.toCar }}</button>
              <button class="btn" type="button" data-act="lead-status" :disabled="!canWrite" @click="leadDone(l._id)">{{ t.admin.leadMark }}</button>
              <button class="btn" :class="{ primary: armedLead === l._id }" type="button" data-act="lead-del" :disabled="!canWrite" @click="leadDel(l._id)">{{ armedLead === l._id ? t.admin.sure : t.admin.remove }}</button>
            </span>
          </li>
        </ul>
      </section>

      <div v-if="loading" class="glass empty"><p class="big">{{ t.cars.loadingCars }}</p></div>
      <div v-else-if="!list.length" class="glass empty">
        <p class="big">{{ t.hub.clients }}</p><p>{{ t.cars.empty }}</p>
        <button v-if="canWrite" class="btn primary" type="button" @click="ui.dialog = { kind: 'car', car: null }">+ {{ t.hub.add }}</button>
      </div>
      <div v-else class="cars"><CarCard v-for="c in list" :key="c._id" :car="c" /></div>
      <PriceCheckBar v-if="state.auth === 'ok'" />
    </div>
  </div>
</template>
