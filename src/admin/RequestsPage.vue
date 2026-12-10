<script setup lang="ts">
// Requests: messages from the site (newest first) and, for admins, team access requests. A message with an AutoTrader
// link becomes a client by itself (lib/autoClient.ts); "Make client" does it by hand for the rest.
import { computed, ref } from "vue";
import { useRouter } from "vue-router";
import { fill, lang } from "../i18n";
import { ADM } from "../i18n/admin";
import { admin, canWrite, state } from "../data/store";
import { fmtDT } from "../lib/format";
import { leadCarUrl } from "../lib/autoClient";
import { clientOfLead, leadToClient } from "./data";
import { toast } from "../ui";

const A = computed(() => ADM[lang.value]);
const router = useRouter();
const leads = computed(() => state.leads.slice().sort((a, b) => (a.status === "contacted" ? 1 : 0) - (b.status === "contacted" ? 1 : 0) || String(b.at || "").localeCompare(String(a.at || ""))));
const armed = ref(""), busy = ref("");
async function make(l: Record<string, any>) {
  busy.value = l._id;
  try { const [id, ok] = await leadToClient(l); if (!ok) toast(A.value.readFail); router.push("/clients/" + id); } catch { toast("Error"); } finally { busy.value = ""; }
}
function del(l: Record<string, any>) { if (armed.value !== l._id) { armed.value = l._id; return; } admin.leadRemove(l._id).catch(() => {}); armed.value = ""; }
void fill;
</script>

<template>
  <header class="adm-head"><h1>{{ A.requests }}</h1><p class="note">{{ A.reqLead }}</p></header>

  <section v-if="state.requests.length" class="adm-card" data-sec="access">
    <h2>{{ A.access }}</h2>
    <ul class="adm-rows">
      <li v-for="r in state.requests" :key="r._id"><span><b>{{ r.name || "—" }}</b> <small class="note">{{ fmtDT(r.at) }}</small></span>
        <span class="adm-act"><button class="btn cta" type="button" :disabled="!canWrite" @click="admin.approve(r)">{{ A.approve }}</button>
          <button class="btn" type="button" :disabled="!canWrite" @click="admin.reject(r)">{{ A.reject }}</button></span></li>
    </ul>
  </section>

  <p v-if="!leads.length" class="note">{{ A.reqNone }}</p>
  <ul class="adm-leads">
    <li v-for="l in leads" :key="l._id" class="adm-card" :class="{ dim: l.status === 'contacted' }" data-sec="lead">
      <div class="adm-lead-top"><b>{{ l.name || "—" }}</b><small class="note">{{ fmtDT(l.at) }}</small></div>
      <p class="adm-contact"><a v-if="l.phone" :href="'tel:' + l.phone">{{ l.phone }}</a><a v-if="l.email" :href="'mailto:' + l.email">{{ l.email }}</a></p>
      <p v-if="l.msg" class="adm-msg">{{ l.msg }}</p>
      <p class="note">{{ A.car }}: <a v-if="leadCarUrl(l)" :href="leadCarUrl(l)" target="_blank" rel="noopener noreferrer">AutoTrader ↗</a><template v-else>{{ A.noCar }}</template>
        <template v-if="clientOfLead(l._id)"> · <RouterLink :to="'/clients/' + clientOfLead(l._id)!._id">{{ A.isClient }} →</RouterLink></template></p>
      <div class="adm-act">
        <button v-if="!clientOfLead(l._id)" class="btn cta" type="button" data-act="lead-client" :disabled="!canWrite || busy === l._id" @click="make(l)">{{ busy === l._id ? A.reading : A.toClient }}</button>
        <button v-if="l.status !== 'contacted'" class="btn" type="button" :disabled="!canWrite" @click="admin.leadStatus(l._id, 'contacted')">{{ A.done }}</button>
        <button class="btn" :class="{ danger: armed === l._id }" type="button" :disabled="!canWrite" @click="del(l)">{{ armed === l._id ? A.sure : A.del }}</button>
      </div>
    </li>
  </ul>
</template>
