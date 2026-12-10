<script setup lang="ts">
// Settings for the whole site (config/site, admins write, anyone reads): our prices, the cost calculator's figures
// (landing page, car pages, client files) and the contact shown on the site. Then the team and its roles.
import { computed, reactive, ref, watch } from "vue";
import { fill, lang } from "../i18n";
import { ADM } from "../i18n/admin";
import { admin, canWrite, isAdmin, queue, state } from "../data/store";
import type { Member } from "../data/types";
import { DEF_SITE, NUM_KEYS, site, type Site } from "../lib/site";
import { fmt } from "../lib/format";
import { toast } from "../ui";

const A = computed(() => ADM[lang.value]);
const GROUPS: { h: "sPrices" | "sCalc" | "sContact"; keys: (keyof Site)[] }[] = [
  { h: "sPrices", keys: ["feeEur", "inspectEur"] },
  { h: "sCalc", keys: ["shipUsd", "fuelUsd", "insPct", "dutyPct", "vatPct", "marlogEur", "roadEur", "rarEur"] },
  { h: "sContact", keys: ["phone", "email", "whatsapp"] },
];
const form = reactive<Record<string, string>>({});
const load = () => { for (const k of Object.keys(DEF_SITE)) form[k] = String(site[k as keyof Site] ?? ""); };
watch(() => ({ ...site }), load, { immediate: true });
const isNum = (k: string) => (NUM_KEYS as string[]).includes(k);
const bad = (k: string) => isNum(k) && !(String(form[k]).trim() !== "" && isFinite(+String(form[k]).replace(",", ".")) && +String(form[k]).replace(",", ".") >= 0);
const anyBad = computed(() => Object.keys(form).some(bad));
const busy = ref(false);
async function save() {
  if (anyBad.value) return;
  busy.value = true;
  const d: Record<string, unknown> = { updatedAt: new Date().toISOString() };
  for (const k of Object.keys(DEF_SITE)) d[k] = isNum(k) ? +String(form[k]).replace(",", ".") : String(form[k]).trim().slice(0, 120);
  try { await queue("config/site", b => b.set("config/site", d)); toast(A.value.saved); } catch { toast("Error"); } finally { busy.value = false; }
}

const me = computed(() => state.user?.uid || "");
const members = computed(() => state.members.slice().sort((a, b) => (a._id === me.value ? -1 : b._id === me.value ? 1 : 0) || (a.role === "admin" ? -1 : 1) - (b.role === "admin" ? -1 : 1) || String(a.name).localeCompare(String(b.name))));
const armed = ref("");
function remove(m: Member) { if (armed.value !== m._id) { armed.value = m._id; return; } admin.remove(m).catch(() => {}); armed.value = ""; }
</script>

<template>
  <header class="adm-head"><h1>{{ A.settings }}</h1><p class="note">{{ fill(A.sRates, { cad: fmt(state.costs.cadEur, 4), usd: fmt(state.costs.usdEur, 4) }) }}</p></header>
  <form class="adm-set" novalidate autocomplete="off" @submit.prevent="save">
    <section v-for="g in GROUPS" :key="g.h" class="adm-card" :data-sec="g.h">
      <h2>{{ A[g.h] }} <small v-if="g.h === 'sContact'" class="note">· {{ A.sEmpty }}</small></h2>
      <div class="cf-grid">
        <label v-for="k in g.keys" :key="k" class="lp-field"><span>{{ A.f[k as keyof typeof A.f] }}</span>
          <input v-model="form[k]" :inputmode="isNum(k) ? 'decimal' : k === 'email' ? 'email' : 'text'" :aria-invalid="bad(k)" :disabled="!isAdmin" maxlength="120"></label>
      </div>
    </section>
    <div class="adm-act"><button v-if="isAdmin" class="btn cta" type="submit" :disabled="!canWrite || anyBad || busy">{{ A.sSave }}</button><p v-else class="note">{{ A.sOnly }}</p></div>
  </form>

  <section v-if="isAdmin" class="adm-card" data-sec="members">
    <h2>{{ A.team }} <small class="note">{{ members.length }}</small></h2>
    <ul class="adm-rows">
      <li v-for="m in members" :key="m._id"><span><b>{{ m.name || "—" }}</b><small v-if="m._id === me" class="note"> ({{ A.you }})</small>
        <span class="cl-st" :data-st="m.role === 'admin' ? 'offer' : ''">{{ m.role === "admin" ? A.admin : A.member }}</span></span>
        <span v-if="m._id !== me" class="adm-act">
          <button class="btn" type="button" :disabled="!canWrite" @click="admin.setRole(m, m.role === 'admin' ? 'member' : 'admin')">{{ m.role === "admin" ? A.makeMember : A.makeAdmin }}</button>
          <button class="btn" :class="{ danger: armed === m._id }" type="button" :disabled="!canWrite" @click="remove(m)">{{ armed === m._id ? A.sure : A.remove }}</button></span></li>
    </ul>
  </section>
</template>
