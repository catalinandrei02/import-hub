<script setup lang="ts">
import { computed, reactive, ref, watch } from "vue";
import { canWrite, queue, state } from "../data/store";
import { RATE_KEYS, type Costs } from "../lib/constants";
import { parseNum } from "../lib/cars";
import { eur, fmt, fmtDT } from "../lib/format";
import { fill, t } from "../i18n";
import { toast, ui } from "../ui";

type K = keyof Costs;
const PCT: Partial<Record<K, 1>> = { insPct: 1, dutyPct: 1, vatPct: 1 };
const draft = reactive<Partial<Record<K, string>>>({});
const busy = ref(false);
const val = (k: K) => draft[k] ?? String(state.costs[k]);
const bad = (k: K) => { const v = val(k), n = parseNum(v); return v.trim() === "" || n == null || n < 0 || (!!PCT[k] && n > 100); };
const anyBad = computed(() => RATE_KEYS.some(bad));
const dirty = computed(() => RATE_KEYS.some(k => draft[k] != null && draft[k] !== String(state.costs[k])));
const used = computed(() => Object.fromEntries(RATE_KEYS.map(k => [k, bad(k) ? state.costs[k] : parseNum(val(k))!])) as Costs);
const price = computed(() => parseNum(ui.priceInput) || 0);
const insHint = computed(() => fill(t.value.costs.insH, { p: fmt(used.value.insPct, 2), v: fmt(price.value), e: eur(price.value * used.value.cadEur * used.value.insPct / 100) }));
// When someone else saves new rates, keep only the fields this viewer is still editing.
watch(() => state.costsAt, () => { for (const k of RATE_KEYS) if (draft[k] === String(state.costs[k])) delete draft[k]; });

const groups = computed(() => [
  { h: t.value.costs.gShip, rows: [{ k: "shipUsd" as K, u: "USD" }, { k: "insPct" as K, u: "%", hint: insHint.value }, { k: "fuelUsd" as K, u: "USD" }] },
  { h: t.value.costs.gCustoms, rows: [{ k: "dutyPct" as K, u: "%", hint: t.value.costs.dutyH }, { k: "vatPct" as K, u: "%", hint: t.value.costs.vatH }, { k: "marlogEur" as K, u: "€", hint: t.value.costs.marlogH }] },
  { h: t.value.costs.gRo, rows: [{ k: "roadEur" as K, u: "€", hint: t.value.costs.roadH }, { k: "rarEur" as K, u: "€" }] },
]);

async function save() {
  if (!canWrite.value || anyBad.value) return;
  busy.value = true;
  const d: Record<string, any> = { ...used.value, updatedAt: new Date().toISOString() };
  try { await queue("config/costs", b => b.set("config/costs", d)); for (const k of RATE_KEYS) delete draft[k]; toast(t.value.costs.saved); }
  catch { toast(t.value.c.error); } finally { busy.value = false; }
}
function revert() { for (const k of RATE_KEYS) delete draft[k]; }
</script>

<template>
  <!-- Settings → Rates (Dec 2026 rebuild): the form only; CAD/USD → EUR come every day from the ECB. -->
  <section class="glass pad" data-sec="rates" style="display:grid;gap:12px">
    <h2 class="label">{{ t.hub.ratesH }}</h2>
    <p class="note">{{ fill(t.hub.ratesAuto, { cad: fmt(state.costs.cadEur, 4), usd: fmt(state.costs.usdEur, 4) }) }}</p>
      <form id="rates-form" class="glass pad" novalidate autocomplete="off" style="display:grid;gap:28px;padding:0;background:none;border:0" @submit.prevent="save">
        <div class="form">
          <section v-for="g in groups" :key="g.h" class="group">
            <h2 class="label">{{ g.h }}</h2>
            <div v-for="r in g.rows" :key="r.k" class="row">
              <div class="lab"><label :for="'r-' + r.k">{{ (t.costs.lab as any)[r.k] }}</label>
                <small v-if="r.hint" :id="'r-' + r.k + '-h'">{{ r.hint }}</small></div>
              <div class="inp" :data-bad="bad(r.k) ? '' : undefined">
                <input :id="'r-' + r.k" :data-rate="r.k" :value="val(r.k)" inputmode="decimal" spellcheck="false" :aria-invalid="bad(r.k)" :aria-describedby="r.hint ? 'r-' + r.k + '-h' : undefined"
                  @input="draft[r.k] = ($event.target as HTMLInputElement).value"><span class="u">{{ r.u }}</span></div>
              <p v-if="bad(r.k)" :id="'r-' + r.k + '-e'" class="err">{{ PCT[r.k] ? t.c.errPct : t.c.errNum }}</p>
            </div>
          </section>
        </div>
        <div class="spread">
          <div class="rowx"><button class="btn primary" type="submit" :disabled="!canWrite || anyBad || busy">{{ t.costs.saveRates }}</button>
            <button v-if="dirty" class="link" type="button" @click="revert">{{ t.c.revert }}</button></div>
          <p class="note"><b v-if="dirty">{{ t.c.unsaved }} · </b>{{ t.c.lastChanged }}: {{ state.costsAt ? fmtDT(state.costsAt) : "—" }}</p>
        </div>
      </form>
  </section>
</template>
