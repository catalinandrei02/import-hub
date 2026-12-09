<script setup lang="ts">
import AIcon from "./AIcon.vue";
// A car as a testimonial-style card: status source line, the car and its price, then seller and cost in Romania.
import { computed, ref } from "vue";
import type { Car } from "../data/types";
import { state } from "../data/store";
import { carGst, carLanded } from "../lib/costs";
import { carName, carTrim, history, initials, priceDelta, safeUrl, statusClass } from "../lib/cars";
import { cad, eur, fmt } from "../lib/format";
import { docsFor, sellerOf, stepsFor } from "../i18n/content";
import { countLabel, fill, lang, t } from "../i18n";
import { ui } from "../ui";
import SparkLine from "./SparkLine.vue";
import CarArt from "./CarArt.vue";

const props = defineProps<{ car: Car }>();
const c = computed(() => props.car);
const lc = computed(() => carLanded(c.value, state.costs));
const dl = computed(() => priceDelta(c.value));
const first = computed(() => history(c.value)[0]?.price);
const mySteps = computed(() => stepsFor(lang.value, sellerOf(c.value)));
const done = computed(() => mySteps.value.filter(s => c.value.steps?.[s.key]).length);
const docKeys = computed(() => docsFor(lang.value, "dealer").flatMap(g => g.items.map(x => x.key)));
const docsDone = computed(() => docKeys.value.filter(k => c.value.docs?.[k]).length);
const hue = computed(() => [...String(c.value.client || c.value._id)].reduce((a, ch) => a + ch.charCodeAt(0), 0) % 360);
const broken = ref(false);
const photo = computed(() => (!broken.value && c.value.photos?.[0]) || "");
function open() { ui.selCar = c.value._id; ui.detail = true; }
</script>

<template>
  <article class="car" :class="{ sel: ui.detail && ui.selCar === car._id, dropped: car.status === 'dropped' }">
    <div class="cimg">
      <img v-if="photo" class="cphoto" :src="photo" :alt="carName(car)" loading="lazy" referrerpolicy="no-referrer" @error="broken = true">
      <CarArt v-else :label="carName(car)" />
      <span class="badge" :class="statusClass(car.status)">{{ (t.st as any)[car.status || ''] || car.status }}</span>
      <span v-if="car.addedBy === 'claude'" class="badge auto">{{ t.cars.byClaude }}</span>
    </div>
    <div class="cin">
      <button class="cbody" type="button" data-act="details" :data-id="car._id" @click="open">
        <span class="ctt">{{ car.client || t.hub.noClient }}</span>
        <span class="cs">{{ [carName(car) + (carTrim(car) ? " · " + carTrim(car) : ""), car.km ? fmt(car.km) + " km" : "", car.seller].filter(Boolean).join(" · ") }}</span>
        <span class="cp">
          <span>
            <span class="lbl">{{ t.cars.price }}</span>
            <span class="price">{{ car.price ? fmt(car.price) : "—" }}<span v-if="car.price" class="cur">CAD</span></span>
            <span v-if="dl" class="delta" :class="dl < 0 ? 'down' : 'up'">{{ dl < 0 ? "▼" : "▲" }} {{ cad(Math.abs(dl)) }} {{ fill(t.cars.dropFrom, { v: cad(first!) }) }}</span>
          </span>
          <SparkLine :car="car" />
        </span>
      </button>
      <div class="chips">
        <!-- ACC / 360° only when known to be there (from the listing's equipment or the trim); no "?" noise. -->
        <span v-if="car.acc === 'yes'" class="chip ok">{{ t.cars.acc }} ✓</span>
        <span v-if="car.cam === 'yes'" class="chip ok">{{ t.cars.cam }} ✓</span>
        <span class="chip" data-chip="steps">{{ t.hub.stepsH }} {{ done }}/{{ mySteps.length }}</span>
        <span class="chip" data-chip="docs">{{ t.hub.docsH }} {{ docsDone }}/{{ docKeys.length }}</span>
        <span v-if="car.gone" class="chip bad" :title="car.gone">{{ t.prices.gone }}</span>
        <span v-if="car.carfax?.length" class="chip info">{{ t.carfax.chip }} ✓</span>
        <span v-if="state.viewsOn && state.views[car._id]?.total" class="chip views">{{ countLabel(state.views[car._id].total!, t.views) }}</span>
        <span v-for="f in car.flags || []" :key="f" class="chip bad">{{ (t.f.flagList as any)[f] || f }}</span>
      </div>
      <div class="cfoot">
        <span class="ini" :style="{ background: `hsl(${hue} 8% 32%)` }" aria-hidden="true">{{ initials(car.client) }}</span>
        <span class="who"><b>{{ car.client || "—" }}</b><small><a v-if="car.phone" class="link" :href="'tel:' + car.phone.replace(/[^\d+]/g, '')">{{ car.phone }}</a><template v-else>{{ car.email || "—" }}</template></small></span>
        <span class="rate"><span class="lbl">{{ t.cars.landed }}</span><b class="hl">{{ lc ? eur(lc.total) : "—" }}</b><small>{{ carGst(car) ? t.cars.withGst : t.cars.noGst }}</small></span>
      </div>
      <div class="acts">
        <button class="btn primary" type="button" @click="open">{{ t.c.details }} <AIcon name="forward" :size="20" /></button>
        <button class="btn" type="button" data-act="edit-car" :data-id="car._id" @click="ui.dialog = { kind: 'car', car }"><AIcon name="edit" :size="20" />{{ t.cars.edit }}</button>
        <a v-if="safeUrl(car.url)" class="link" :href="safeUrl(car.url)" target="_blank" rel="noopener">{{ t.cars.open }} ↗</a>
      </div>
    </div>
  </article>
</template>
