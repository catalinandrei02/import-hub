<script setup lang="ts">
import AIcon from "./AIcon.vue";
import { computed, onMounted, reactive, ref } from "vue";
import type { Car } from "../data/types";
import { COL, addDoc, admin, canWrite, isAdmin, queue } from "../data/store";
import { FLAGS, STATUSES } from "../lib/constants";
import { carGst } from "../lib/costs";
import { decodeVin } from "../lib/vin";
import { parseNum } from "../lib/cars";
import { t } from "../i18n";
import { toast, ui } from "../ui";
import VinInfo from "./VinInfo.vue";
import ImportBookmark from "./ImportBookmark.vue";
import { deletePdf } from "../data/files";
import { hasExtension, readWithExtension } from "../lib/extension";
import { MAX_PHOTOS, findSaved, mergeHistory, parseImport } from "../lib/importer";
import { state } from "../data/store";

const props = defineProps<{ car: Partial<Car> | null; imported?: boolean; autoFill?: boolean }>();
const dlg = ref<HTMLDialogElement | null>(null);
const old = props.car || {};
const isNew = !old._id;
const str = (v: unknown) => (v == null ? "" : String(v));
const f = reactive({
  client: str(old.client), phone: str(old.phone), email: str(old.email),
  title: str(old.title), vin: str(old.vin), year: str(old.year), trim: str(old.trim), km: str(old.km), url: str(old.url),
  seller: str(old.seller), sellerType: old.sellerType || "dealer", contact: str(old.contact), stock: str(old.stock), location: str(old.location),
  status: old.status || "watching", price: str(old.price), offer: str(old.offer),
  gst: carGst({ gst: old.gst, sellerType: old.sellerType || "dealer" }), gstTouched: typeof old.gst === "boolean",
  acc: old.acc || "", cam: old.cam || "", flags: [...(old.flags || [])] as string[], notes: str(old.notes),
  photos: (old.photos || []).join("\n"),
});
const armed = ref(false);
const photoList = computed(() => f.photos.split(/\s+/).filter(u => /^https?:\/\//i.test(u)).slice(0, MAX_PHOTOS));
const busy = ref(false);
const F = computed(() => t.value.f);
function onVin() {
  const d = decodeVin(f.vin);
  if (!d.err) { if (!f.trim && d.trim !== "?") f.trim = d.trim; if (!f.year && d.year !== "?") f.year = String(d.year); }
}
// "Just give it the link": the Chrome extension reads the listing in the user's Chrome and fills the form.
const isLink = (u: string) => /^https?:\/\/\S+\.\S+/i.test(u.trim());
const extra = ref<Partial<Car>>({}); // equipment, Carfax links, history read from the link (no form fields for them)
const fillState = ref<"" | "busy" | "done" | "fail" | "noext">("");
const dup = ref<Car | undefined>(isNew ? findSaved(state.cars, { url: old.url }) : undefined);
const base = import.meta.env.BASE_URL;
async function fillFromLink() {
  const url = f.url.trim();
  if (!isLink(url) || fillState.value === "busy") return;
  dup.value = findSaved(state.cars, { url });
  if (!hasExtension.value) { fillState.value = "noext"; return; }
  fillState.value = "busy";
  const d = await readWithExtension(url);
  const c = d ? parseImport(JSON.stringify(d)) : null;
  if (!c || (!c.price && !c.vin && !c.photos?.length)) { fillState.value = "fail"; return; }
  const put = (k: "title" | "vin" | "year" | "trim" | "price" | "km" | "seller" | "location", v: unknown) => { if (v != null && v !== "") f[k] = String(v); };
  put("title", c.title); put("vin", c.vin); put("year", c.year); put("trim", c.trim); put("price", c.price); put("km", c.km); put("seller", c.seller); put("location", c.location);
  if (c.photos?.length) f.photos = c.photos.join("\n");
  if (c.sellerType) { f.sellerType = c.sellerType; onSellerType(); }
  if (c.acc === "yes") f.acc = "yes";
  if (c.cam === "yes") f.cam = "yes";
  if (c.flags?.length) f.flags = [...new Set([...f.flags, ...c.flags])];
  extra.value = { equipment: c.equipment, carfax: c.carfax, history: c.history, priceHistory: c.priceHistory, listedSince: c.listedSince };
  onVin();
  dup.value = findSaved(state.cars, { vin: c.vin, url });
  fillState.value = "done";
}
const onPaste = () => setTimeout(() => { if (isLink(f.url)) fillFromLink(); });
function openDup() { if (!dup.value) return; ui.selCar = dup.value._id; ui.detail = true; ui.dialog = null; }
function onSellerType() { if (!f.gstTouched) f.gst = f.sellerType === "dealer"; }
async function save() {
  if (!canWrite.value || busy.value) return;
  busy.value = true;
  const now = new Date().toISOString(), price = parseNum(f.price);
  const base: Record<string, any> = {};
  for (const [k, v] of Object.entries(old)) if (k !== "_id") base[k] = v;
  const data: Record<string, any> = Object.assign(base, {
    client: f.client.trim(), phone: f.phone.trim(), email: f.email.trim(), title: f.title.trim(), year: parseNum(f.year), trim: f.trim, price, km: parseNum(f.km), status: f.status, seller: f.seller,
    sellerType: f.sellerType, contact: f.contact, stock: f.stock, location: f.location, offer: parseNum(f.offer),
    gst: f.gst, acc: f.acc, cam: f.cam, vin: f.vin.toUpperCase().replace(/\s/g, ""), url: f.url, flags: f.flags, notes: f.notes, updatedAt: now,
    photos: f.photos.split(/\s+/).filter(u => /^https?:\/\//i.test(u)).slice(0, MAX_PHOTOS),
  });
  // Price changes are appended to the history, never rewritten.
  const h = Array.isArray(old.priceHistory) ? [...old.priceHistory] : [];
  if (price != null && (!h.length || h[h.length - 1].price !== price)) h.push({ date: now.slice(0, 10), price });
  data.priceHistory = h;
  try {
    if (isNew) {
      Object.assign(data, { steps: {}, docs: {}, addedBy: "manual", addedAt: now });
      for (const [k, v] of Object.entries(extra.value)) if (v != null && k !== "priceHistory" && data[k] == null) data[k] = v;
      if (extra.value.priceHistory?.length) data.priceHistory = mergeHistory(extra.value.priceHistory as any, data.priceHistory); // the site's dated prices
      ui.selCar = await addDoc(COL, data);
      if (data.leadId && isAdmin.value) admin.leadStatus(data.leadId, "contacted").catch(() => {}); // the site request is now a client file
    } else await queue(COL + "/" + old._id, b => b.set(COL + "/" + old._id, data));
    toast(t.value.costs.saved); ui.dialog = null;
  } catch { toast(t.value.c.error); } finally { busy.value = false; }
}
async function del() {
  if (!armed.value) { armed.value = true; return; }
  const id = old._id!;
  try {
    await queue(COL + "/" + id, b => b.remove(COL + "/" + id));
    // Its Carfax PDFs go too (best effort).
    for (const it of old.carfax || []) if (it.kind === "pdf" && it.fileId) deletePdf(it.fileId).catch(() => {});
    if (ui.selCar === id) { ui.selCar = ""; ui.detail = false; }
    ui.cmp = ui.cmp.filter(x => x !== id); ui.dialog = null;
  } catch { toast(t.value.c.error); }
}
onMounted(() => { dlg.value?.showModal(); onVin(); if (props.autoFill) fillFromLink(); });
</script>

<template>
  <dialog ref="dlg" @close="ui.dialog = null" @cancel.prevent="ui.dialog = null">
    <form id="car-form" class="dlg" novalidate autocomplete="off" @submit.prevent="save">
      <div class="spread"><h2>{{ isNew ? t.cars.add : t.cars.edit }}</h2>
        <button class="closex" type="button" :aria-label="t.c.close" @click="ui.dialog = null"><AIcon name="cancel" /></button></div>
      <div v-if="imported" class="banner"><span class="msg"><span>{{ t.imp.got }}</span></span></div>
      <section v-else-if="isNew" class="linkbox">
        <div class="lab"><label class="t" for="d-link">{{ t.imp.linkL }}</label><small>{{ t.imp.linkH }}</small></div>
        <div class="linkrow">
          <div class="inp txt"><input id="d-link" v-model="f.url" type="url" inputmode="url" spellcheck="false" placeholder="https://www.cargurus.ca/…" @paste="onPaste" @keydown.enter.prevent="fillFromLink"></div>
          <button class="btn primary" type="button" data-act="fill" :disabled="!isLink(f.url) || fillState === 'busy'" @click="fillFromLink">{{ t.imp.fill }}</button>
        </div>
        <p v-if="fillState" class="note fillmsg" :class="fillState" role="status">{{ { busy: t.imp.filling, done: t.imp.filled, fail: t.imp.fillFail, noext: t.imp.needExt }[fillState] }}</p>
        <template v-if="!hasExtension">
          <p v-if="fillState !== 'noext'" class="note">{{ t.imp.needExt }}</p>
          <a class="btn" :href="base + 'import-hub-extension.zip'" download><AIcon name="download" :size="20" />{{ t.show.extDl }}</a>
          <ImportBookmark />
        </template>
      </section>
      <div v-if="dup" class="banner dupbanner"><span class="msg"><span>{{ t.imp.dup }}</span></span><button class="btn" type="button" data-act="open-dup" @click="openDup">{{ t.imp.openDup }}</button></div>
      <div class="form">
        <section class="group"><h3 class="label">{{ t.hub.client }}</h3>
          <div class="row full"><div class="lab"><label for="d-client">{{ t.hub.clientName }}</label></div><div class="inp txt"><input id="d-client" v-model="f.client" maxlength="80" autocomplete="off"></div></div>
          <div class="row"><div class="lab"><label for="d-phone">{{ t.hub.clientPhone }}</label></div><div class="inp txt"><input id="d-phone" v-model="f.phone" type="tel" maxlength="30" autocomplete="off"></div></div>
          <div class="row"><div class="lab"><label for="d-email">Email</label></div><div class="inp txt"><input id="d-email" v-model="f.email" type="email" maxlength="120" autocomplete="off"></div></div>
        </section>
        <section class="group"><h3 class="label">{{ F.gCar }}</h3>
          <div class="row full"><div class="lab"><label for="d-title">{{ F.title }}</label></div><div class="inp txt"><input id="d-title" v-model="f.title"></div></div>
          <div class="row full"><div class="lab"><label for="d-vin">{{ F.vin }}</label></div><div class="inp txt"><input id="d-vin" v-model="f.vin" class="mono" maxlength="17" spellcheck="false" @input="onVin"></div><VinInfo :vin="f.vin" /></div>
          <div class="row"><div class="lab"><label for="d-year">{{ F.year }}</label></div><div class="inp"><input id="d-year" v-model="f.year" inputmode="numeric"></div></div>
          <div class="row full"><div class="lab"><label for="d-trim">{{ F.trim }}</label></div><div class="inp txt"><input id="d-trim" v-model="f.trim"></div></div>
          <div class="row"><div class="lab"><label for="d-km">{{ F.km }}</label></div><div class="inp"><input id="d-km" v-model="f.km" inputmode="numeric"><span class="u">KM</span></div></div>
          <div v-if="!isNew || imported" class="row full"><div class="lab"><label for="d-url">{{ F.url }}</label></div><div class="inp txt"><input id="d-url" v-model="f.url" type="url"></div></div>
        </section>
        <section class="group"><h3 class="label">{{ F.gSeller }}</h3>
          <div class="row full"><div class="lab"><label for="d-seller">{{ F.seller }}</label></div><div class="inp txt"><input id="d-seller" v-model="f.seller"></div></div>
          <div class="row full"><div class="lab"><label for="d-contact">{{ F.contact }}</label></div><div class="inp txt"><input id="d-contact" v-model="f.contact"></div></div>
          <div class="row full"><div class="lab"><label for="d-stock">{{ F.stock }}</label></div><div class="inp txt"><input id="d-stock" v-model="f.stock"></div></div>
          <div class="row full"><div class="lab"><label for="d-location">{{ F.location }}</label></div><div class="inp txt"><input id="d-location" v-model="f.location"></div></div>
          <div class="row full"><div class="lab"><label for="d-status">{{ F.status }}</label></div><div class="inp"><select id="d-status" v-model="f.status"><option v-for="s in STATUSES" :key="s" :value="s">{{ (t.st as any)[s] }}</option></select><span class="u" aria-hidden="true">▾</span></div></div>
        </section>
        <section class="group"><h3 class="label">{{ F.gPrice }}</h3>
          <div class="row"><div class="lab"><label for="d-price">{{ F.price.replace(/\s*\(.*\)/, "") }}</label></div><div class="inp"><input id="d-price" v-model="f.price" inputmode="decimal"><span class="u">CAD</span></div></div>
          <div class="row"><div class="lab"><label for="d-offer">{{ F.offer }}</label></div><div class="inp"><input id="d-offer" v-model="f.offer" inputmode="decimal"><span class="u">CAD</span></div></div>
          <label class="row sw" for="d-gst"><span class="lab"><span class="t">{{ F.gst }}</span><small>{{ F.gstH }}</small></span>
            <input id="d-gst" v-model="f.gst" class="switch" type="checkbox" role="switch" @change="f.gstTouched = true"></label>
        </section>
        <section class="group"><h3 class="label">{{ F.gEquip }}</h3>
          <label v-for="fl in FLAGS" :key="fl" class="row sw" :for="'d-flag-' + fl"><span class="lab"><span class="t">{{ (F.flagList as any)[fl] }}</span></span>
            <input :id="'d-flag-' + fl" v-model="f.flags" class="switch" type="checkbox" role="switch" :value="fl"></label>
        </section>
        <section class="group wide"><h3 class="label">{{ t.imp.photos }}</h3>
          <p class="note">{{ t.imp.photosH }}</p>
          <div v-if="photoList.length" class="thumbs"><img v-for="u in photoList" :key="u" :src="u" alt="" loading="lazy" referrerpolicy="no-referrer" @error="($event.target as HTMLImageElement).classList.add('broken')"></div>
          <div class="inp area"><textarea id="d-photos" v-model="f.photos" spellcheck="false" :aria-label="t.imp.photos"></textarea></div>
        </section>
        <section class="group wide"><h3 class="label">{{ F.notes }}</h3><div class="inp area"><textarea id="d-notes" v-model="f.notes" :aria-label="F.notes"></textarea></div></section>
      </div>
      <div v-if="!canWrite" class="banner glass warn"><span class="msg"><span>{{ t.c.readOnly }}</span></span></div>
      <div class="spread">
        <div class="rowx"><button class="btn primary" type="submit" :disabled="!canWrite || busy">{{ F.save }}</button><button class="btn" type="button" @click="ui.dialog = null">{{ F.cancel }}</button></div>
        <button v-if="!isNew" class="btn danger" type="button" data-act="del-car" :disabled="!canWrite" @click="del">{{ armed ? F.delConfirm : F.del }}</button>
      </div>
    </form>
  </dialog>
</template>
