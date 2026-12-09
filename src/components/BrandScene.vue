<script setup lang="ts">
// Québec Auto's own hero picture (no car brand, no photos): night over Montréal's skyline and Mont-Royal, the route to
// Romania as a dashed arc, the Québec fleur-de-lis as a watermark, a generic SUV with its lights on. Scales to cover.
const stars = Array.from({ length: 70 }, (_, i) => ({ x: (i * 397) % 1600, y: (i * 211) % 420, r: i % 7 === 0 ? 1.6 : 0.9, o: 0.25 + ((i * 37) % 60) / 100 }));
const towers = [[60, 120], [120, 210], [190, 150], [250, 280], [320, 190], [380, 330], [440, 230], [500, 170], [560, 260], [630, 140], [690, 200]];
</script>

<template>
  <svg class="scene" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>
      <linearGradient id="sc-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#071022" /><stop offset=".55" stop-color="#0f2450" /><stop offset="1" stop-color="#1b3f86" /></linearGradient>
      <radialGradient id="sc-glow" cx=".82" cy=".86" r=".5"><stop offset="0" stop-color="#5d8dff" stop-opacity=".45" /><stop offset="1" stop-color="#5d8dff" stop-opacity="0" /></radialGradient>
      <radialGradient id="sc-beam" cx="0" cy=".5" r="1"><stop offset="0" stop-color="#fff6d8" stop-opacity=".85" /><stop offset="1" stop-color="#fff6d8" stop-opacity="0" /></radialGradient>
      <linearGradient id="sc-body" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b5fae" /><stop offset=".55" stop-color="#1d3368" /><stop offset="1" stop-color="#0c1630" /></linearGradient>
      <path id="sc-lys" d="M0-5C1.7-3.2 1.7-.6 0 1.1-1.7-.6-1.7-3.2 0-5ZM.9 1.2C1.2-1.6 3.9-2.8 4.5-.6 4.9.9 3.6 1.9 2.8 1.3 3.6.9 3.4-.4 2.7-.2 1.9 0 1.7.8 1.6 1.2ZM-.9 1.2C-1.2-1.6-3.9-2.8-4.5-.6-4.9.9-3.6 1.9-2.8 1.3-3.6.9-3.4-.4-2.7-.2-1.9 0-1.7.8-1.6 1.2ZM-2.4 1.3H2.4V2.3H-2.4ZM-.7 2.3H.7L1.7 4.8H-1.7Z" />
    </defs>
    <rect width="1600" height="900" fill="url(#sc-sky)" />
    <g fill="#fff"><circle v-for="(s, i) in stars" :key="i" :cx="s.x" :cy="s.y" :r="s.r" :opacity="s.o" /></g>
    <use href="#sc-lys" transform="translate(1180 300) scale(46)" fill="#ffffff" opacity=".05" />
    <!-- the route: Montréal → Atlantic → Romania -->
    <path d="M300 560 C 620 170, 1080 150, 1420 420" fill="none" stroke="#9fc0ff" stroke-width="3" stroke-dasharray="10 12" opacity=".75" />
    <circle cx="300" cy="560" r="9" fill="#fff" /><circle cx="1420" cy="420" r="10" fill="#fcd116" stroke="#fff" stroke-width="3" />
    <!-- Mont-Royal and the skyline -->
    <path d="M0 640 Q 180 520 360 600 T 760 640 V900 H0Z" fill="#0b1a3a" />
    <g fill="#0a1630"><rect v-for="(t, i) in towers" :key="i" :x="t[0]" :y="720 - t[1]" width="46" :height="t[1] + 200" /></g>
    <g fill="#ffd98a" opacity=".55"><rect v-for="i in 40" :key="'w' + i" :x="70 + ((i * 53) % 660)" :y="560 + ((i * 37) % 130)" width="5" height="7" /></g>
    <rect x="0" y="742" width="1600" height="158" fill="#08122a" />
    <path d="M0 742 H1600" stroke="#2a4c94" stroke-width="2" />
    <!-- a generic SUV with its lights on, heading east -->
    <rect x="900" y="560" width="700" height="260" fill="url(#sc-glow)" />
    <g transform="translate(860 556)">
      <path d="M560 128 L 800 70 L 800 210 Z" fill="url(#sc-beam)" opacity=".6" />
      <path d="M30 168 L48 120 Q70 86 140 76 L300 64 Q350 60 395 74 L480 104 Q540 110 572 128 Q590 136 590 156 L590 170 Q590 180 578 180 L34 180 Q24 180 24 170 Z" fill="url(#sc-body)" />
      <path d="M150 88 L282 76 L282 108 L128 112 Z M298 76 Q338 74 372 86 L420 108 L298 108 Z" fill="#0b1630" opacity=".9" />
      <path d="M42 140 H586" stroke="#8fb0ff" stroke-width="2" opacity=".35" />
      <rect x="556" y="132" width="28" height="9" rx="2" fill="#fff6d8" />
      <rect x="26" y="134" width="16" height="8" rx="2" fill="#ff4d5e" />
      <g><circle cx="140" cy="180" r="38" fill="#05090f" /><circle cx="140" cy="180" r="20" fill="#5a6476" /><circle cx="470" cy="180" r="38" fill="#05090f" /><circle cx="470" cy="180" r="20" fill="#5a6476" /></g>
    </g>
  </svg>
</template>
