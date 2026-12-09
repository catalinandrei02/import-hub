<script setup lang="ts">
// QuébecAuto.ro logo: half the Canadian flag (red band, half maple leaf) meeting half the Québec flag (blue, half
// fleur-de-lis) in one tile, plus the wordmark. Our own drawing; flags are public symbols.
defineProps<{ noText?: boolean }>(); // a missing boolean prop is false in Vue, so the default must be "show"
</script>

<template>
  <span class="qa-logo">
    <svg class="qa-mark" viewBox="0 0 64 64" aria-hidden="true">
  <defs>
    <clipPath id="qa-c"><rect width="64" height="64" rx="12"/></clipPath>
    <clipPath id="qa-L"><rect width="32" height="64"/></clipPath><clipPath id="qa-R"><rect x="32" width="32" height="64"/></clipPath>
    <path id="qa-lys" d="M0-5C1.7-3.2 1.7-.6 0 1.1-1.7-.6-1.7-3.2 0-5ZM.9 1.2C1.2-1.6 3.9-2.8 4.5-.6 4.9.9 3.6 1.9 2.8 1.3 3.6.9 3.4-.4 2.7-.2 1.9 0 1.7.8 1.6 1.2ZM-.9 1.2C-1.2-1.6-3.9-2.8-4.5-.6-4.9.9-3.6 1.9-2.8 1.3-3.6.9-3.4-.4-2.7-.2-1.9 0-1.7.8-1.6 1.2ZM-2.4 1.3H2.4V2.3H-2.4ZM-.7 2.3H.7L1.7 4.8H-1.7Z"/>
  </defs>
  <g clip-path="url(#qa-c)">
    <rect width="32" height="64" fill="#fff"/><rect width="10" height="64" fill="#D52B1E"/>
    <g clip-path="url(#qa-L)"><g transform="translate(32 33.5) scale(.021)"><path fill="#D52B1E" d="m-36 1036 22-424c1-15 15-26 30-23l422 74-57-157c-5-12-1-26 9-34l462-374-104-48c-13-6-19-21-15-35l91-280-266 57c-15 3-29-5-34-18l-52-121-207 223c-13 14-37 2-33-17l100-516-160 92c-14 8-32 3-40-11l-162-318-162 318c-8 14-26 19-40 11l-160-92 100 516c4 19-20 31-33 17l-207-223-52 121c-5 13-19 21-34 18l-266-57 91 280c4 14-2 29-15 35l-104 48 462 374c10 8 14 22 9 34l-57 157 422-74c15-3 29 8 30 23l22 424z"/></g></g>
    <rect x="32" width="32" height="64" fill="#1c46c4"/>
    <g clip-path="url(#qa-R)"><use href="#qa-lys" transform="translate(32 31) scale(4.6)" fill="#fff"/></g>
  </g>
</svg>
    <span v-if="!noText" class="qa-word">Québec<b>Auto</b><small>.ro</small></span>
  </span>
</template>
