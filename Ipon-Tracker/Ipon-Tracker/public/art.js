/* Original tarsier and tree drawings. */
(function () {
  "use strict";
  // Drawn around x=0 (the trunk's centre line). Roughly 130 wide, 170 tall, feet at y=0.
  function tarsier(mood) {
    const look = mood === "up" ? -5 : mood === "side" ? 0 : 0, lx = mood === "side" ? 6 : 0;
    const mouth = mood === "worry" ? "M-9 -83 Q0 -90 9 -83" : "M-10 -87 Q0 -78 10 -87";
    const eye = x => `<circle cx="${x}" cy="-110" r="21" fill="#FFF3D1"/><circle cx="${x}" cy="-110" r="18" fill="#F2A01F"/>
      <circle cx="${x + lx}" cy="${-110 + look}" r="9.5" fill="#1B1410"/><circle cx="${x + lx - 3}" cy="${-114 + look}" r="3.2" fill="#fff"/>`;
    return `<g class="tarsier">
      <path d="M8 -18 C58 4 66 44 40 74 C34 82 40 92 48 88" fill="none" stroke="#7C5238" stroke-width="6" stroke-linecap="round"/>
      <path d="M44 84 q12 2 12 14 q-14 2 -18 -8z" fill="#5E3C28"/>
      <ellipse cx="0" cy="-46" rx="31" ry="38" fill="#A4734F"/>
      <ellipse cx="0" cy="-42" rx="17" ry="25" fill="#D9B48C"/>
      <path d="M-24 -66 C-46 -60 -42 -38 -20 -42" fill="none" stroke="#8D5F40" stroke-width="11" stroke-linecap="round"/>
      <path d="M24 -66 C46 -60 42 -38 20 -42" fill="none" stroke="#8D5F40" stroke-width="11" stroke-linecap="round"/>
      <path d="M-22 -24 C-50 -26 -46 2 -18 -6" fill="none" stroke="#8D5F40" stroke-width="13" stroke-linecap="round"/>
      <path d="M22 -24 C50 -26 46 2 18 -6" fill="none" stroke="#8D5F40" stroke-width="13" stroke-linecap="round"/>
      ${[-18, 18].map(x => [-6, 0, 6].map(o => `<circle cx="${x * .78 + o}" cy="-42" r="4.2" fill="#E8C6A0"/><circle cx="${x * .78 + o}" cy="-4" r="4.6" fill="#E8C6A0"/>`).join("")).join("")}
      <path d="M-34 -126 C-66 -160 -74 -118 -40 -106z" fill="#8D5F40"/><path d="M-39 -124 C-57 -143 -62 -120 -42 -112z" fill="#E3A68B"/>
      <path d="M34 -126 C66 -160 74 -118 40 -106z" fill="#8D5F40"/><path d="M39 -124 C57 -143 62 -120 42 -112z" fill="#E3A68B"/>
      <path d="M0 -150 C34 -150 48 -128 46 -106 C44 -82 22 -72 0 -72 C-22 -72 -44 -82 -46 -106 C-48 -128 -34 -150 0 -150z" fill="#A4734F"/>
      <g class="eyes">${eye(-20)}${eye(20)}</g>
      <path d="M-4 -96 h8 l-4 5z" fill="#4A2E1F"/>
      <path d="${mouth}" fill="none" stroke="#4A2E1F" stroke-width="2.6" stroke-linecap="round"/>
    </g>`;
  }
  const leaf = (x, y, r, s, c) => `<path transform="translate(${x} ${y}) rotate(${r}) scale(${s})" d="M0 0 C18 -22 54 -24 78 0 C54 20 18 18 0 0z" fill="${c}"/>`;
  const mango = (x, y) => `<path d="M${x} ${y - 22} v12" stroke="#3F6B2D" stroke-width="3"/><path d="M${x} ${y - 12} c20 -2 24 18 14 32 c-8 11 -24 8 -28 -4 c-4 -13 0 -26 14 -28z" fill="#FFB627"/><path d="M${x + 11} ${y - 4} c5 7 4 15 0 21" fill="none" stroke="#FFD97D" stroke-width="3" stroke-linecap="round"/>`;

  /* Tree with the tarsier at pct (0 to 100) of the way to the fruit. */
  function tree(pct, H, mood, label) {
    const base = H - 34, top = 232, y = base - (base - top) * Math.max(0, Math.min(100, pct)) / 100;
    let notches = "";
    for (const p of [25, 50, 75]) {
      const ny = base - (base - top) * p / 100 - 60;
      notches += `<path d="M114 ${ny} h-26" stroke="#C6DCC4" stroke-width="2"/><text x="80" y="${ny + 5}" text-anchor="end" fill="#DCEBD8" font-size="14">${p}%</text>`;
    }
    return `<svg viewBox="0 -62 320 ${H + 62}" preserveAspectRatio="xMidYMax meet" role="img" aria-label="${label}">
      <path d="M134 ${H} C138 ${H * .7} 130 ${H * .4} 140 40 L180 40 C190 ${H * .4} 182 ${H * .7} 188 ${H}z" fill="#6A4A35"/>
      <path d="M150 ${H} C152 ${H * .7} 146 ${H * .45} 152 60" fill="none" stroke="#7F5B43" stroke-width="5"/>
      ${leaf(150, 46, 200, 1.5, "#2F7D55")}${leaf(165, 40, -20, 1.6, "#2F7D55")}${leaf(160, 30, 235, 1.3, "#58A868")}${leaf(160, 30, -55, 1.3, "#58A868")}
      ${leaf(150, 60, 165, 1.3, "#3E9160")}${leaf(170, 60, 18, 1.35, "#3E9160")}${leaf(156, 26, 268, .9, "#8CC97A")}
      ${mango(118, 78)}${mango(206, 72)}${notches}
      <path d="M-700 ${H + 4} V${H - 16} H0 C70 ${H - 34} 110 ${H - 12} 160 ${H - 20} C220 ${H - 30} 270 ${H - 10} 320 ${H - 24} H1020 V${H + 4}z" fill="#123C30"/>
      <g class="climber" style="transform:translate(160px,${y}px)">${tarsier(mood)}</g>
    </svg>`;
  }
  const face = mood => `<svg viewBox="-76 -160 152 96" aria-hidden="true">${tarsier(mood)}</svg>`;
  window.Art = { tree, face, tarsier };
})();
