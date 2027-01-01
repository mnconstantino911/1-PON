/* Original penguin chef, burger and bank icon drawings. */
(function () {
  "use strict";
  const seeds = [[-62, -44, -35], [-38, -62, -20], [-10, -70, 8], [20, -66, 20], [48, -56, 30], [70, -38, 40], [-28, -42, 15], [6, -48, -15], [36, -38, 10], [-74, -24, -40]];
  const ART = {
    base: `<path d="M-97 -31H97Q106 -30 104 -17Q99 1 68 1H-68Q-99 1 -104 -17Q-106 -30 -97 -31z" fill="#D5843A"/><path d="M-95 -33H95Q101 -29 95 -25H-95Q-101 -29 -95 -33z" fill="#F8DCA8"/><path d="M-82 -9Q0 2 82 -9" fill="none" stroke="#B9692A" stroke-width="4" stroke-linecap="round" opacity=".55"/>`,
    lettuce: `<path d="M-106 -6Q-102 -15 -84 -14H84Q102 -15 106 -6Q108 6 96 5Q88 3 82 9Q72 17 62 7Q54 1 46 9Q36 18 26 8Q18 1 10 9Q0 18 -10 8Q-18 1 -26 9Q-36 18 -46 8Q-54 1 -62 8Q-72 17 -82 8Q-88 3 -96 6Q-109 6 -106 -6z" fill="#6CC04A"/><path d="M-94 -5Q-78 -11 -64 -4T-32 -4T0 -4T32 -4T64 -4T94 -5" fill="none" stroke="#A6E07F" stroke-width="3.5" stroke-linecap="round"/>`,
    patty: `<rect x="-102" y="-31" width="204" height="32" rx="15" fill="#6E3B22"/><path d="M-86 -24H78" stroke="#96583A" stroke-width="5" stroke-linecap="round"/><g fill="#4E2715"><circle cx="-70" cy="-10" r="3"/><circle cx="-38" cy="-14" r="2.5"/><circle cx="-8" cy="-8" r="3"/><circle cx="30" cy="-14" r="2.5"/><circle cx="62" cy="-9" r="3"/></g>`,
    cheese: `<rect x="-90" y="-24" width="180" height="16" fill="#C9372A"/><path d="M-100 -23Q-100 -28 -92 -28H-8Q-2 -28 -2 -21V-14Q-2 -8 -8 -8H-92Q-100 -8 -100 -14z" fill="#EE4A33"/><path d="M4 -23Q4 -28 12 -28H94Q101 -28 101 -21V-14Q101 -8 94 -8H12Q4 -8 4 -14z" fill="#EE4A33"/><path d="M-90 -23H-18M14 -23H90" stroke="#FF8A70" stroke-width="4" stroke-linecap="round"/>
      <path d="M-104 -9H104L98 2H74L56 20Q51 24 46 19L31 2H-14L-34 22Q-39 26 -44 21L-62 2H-98z" fill="#FFC52E"/><path d="M-94 -5H94" stroke="#FFE08A" stroke-width="3" stroke-linecap="round"/>`,
    sauce: `<rect x="-82" y="-9" width="48" height="10" rx="5" fill="#8DB13A"/><rect x="-22" y="-9" width="46" height="10" rx="5" fill="#8DB13A"/><rect x="36" y="-9" width="48" height="10" rx="5" fill="#8DB13A"/><path d="M-98 -12Q-96 -18 -84 -18H84Q96 -18 98 -12Q98 -6 88 -7Q82 -7 81 0Q79 9 72 2Q70 -7 58 -7H-24Q-30 -6 -31 3Q-34 13 -41 4Q-43 -7 -54 -7H-88Q-98 -6 -98 -12z" fill="#CF2A22"/><path d="M-84 -14Q-70 -8 -56 -14T-28 -14T0 -14T28 -14T56 -14T84 -14" fill="none" stroke="#FFD64A" stroke-width="4.5" stroke-linecap="round"/>`,
    top: `<path d="M-102 1Q-110 -5 -104 -22C-94 -66 -50 -84 0 -84C50 -84 94 -66 104 -22Q110 -5 102 1z" fill="#E4953F"/><path d="M-84 -38C-70 -62 -38 -73 -8 -74" fill="none" stroke="#F6BE73" stroke-width="8" stroke-linecap="round"/><path d="M-100 -4H100" stroke="#C5742C" stroke-width="5" stroke-linecap="round" opacity=".6"/>${seeds.map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="5.6" ry="3.3" transform="rotate(${r} ${x} ${y})" fill="#FFF2D2"/>`).join("")}`
  };
  /* at: percent of the goal. y: where the layer sits above the plate. */
  const STEPS = [
    { at: 15, key: "lettuce", name: "Lettuce", y: -32 }, { at: 25, key: "patty", name: "Patty", y: -43 },
    { at: 50, key: "cheese", name: "Cheese, tomato", y: -73 }, { at: 75, key: "sauce", name: "Condiments", y: -98 },
    { at: 100, key: "top", name: "Sesame bun", y: -113 }];

  const hat = `<path d="M104 62L112 30Q160 12 208 30L216 62Q160 44 104 62z" fill="#FDFDFB"/><path d="M104 62Q160 44 216 62L214 52Q160 34 106 52z" fill="#E2483D"/><path d="M112 30Q160 42 208 30" fill="none" stroke="#D5DADF" stroke-width="2.5"/><g transform="translate(160 25)"><circle r="15.500" fill="#FDFDFB" stroke="#E2483D" stroke-width="3"/><path d="M-9 -1C-9 -9 9 -9 9 -1z" fill="#E4953F"/><rect x="-10" y="-.500" width="20" height="2.600" rx="1.300" fill="#6CC04A"/><rect x="-9" y="2" width="18" height="3" rx="1.500" fill="#6E3B22"/><path d="M-9 5.600H9Q8 9.500 5 9.500H-5Q-8 9.500 -9 5.600z" fill="#D5843A"/></g>`;
  const bulb = (x, y, c, d) => `<g class="bulb" style="animation-delay:${d}s"><circle cx="${x}" cy="${y + 11}" r="11" fill="${c}" opacity=".22"/><path d="M${x} ${y}v5" stroke="#68737F" stroke-width="4"/><circle cx="${x}" cy="${y + 11}" r="6" fill="${c}"/></g>`;
  const lights = `<path d="M-14 -4Q40 44 92 26T228 26Q280 44 334 -4" fill="none" stroke="#68737F" stroke-width="2.500"/>${bulb(12, 15, "#FFC52E", 0)}${bulb(44, 28, "#FF8A70", -1.1)}${bulb(78, 29, "#A3BACD", -2.2)}${bulb(242, 29, "#FFC52E", -.6)}${bulb(276, 28, "#8FCB6B", -1.7)}${bulb(308, 15, "#FF8A70", -2.8)}`;
  const THINGS = {
    volleyball: `<g transform="translate(0 -17)"><circle r="17" fill="#FBF7EF"/><path d="M-17 0A17 17 0 0 1 -6 -15.900Q-2 -6 -4 3Q-11 4 -17 0z" fill="#FFC52E"/><path d="M6 15.900A17 17 0 0 0 17 0Q9 -3 1 1Q0 9 6 15.900z" fill="#4F86B8"/><path d="M-6 -15.900Q-2 -6 -4 3M1 -17Q5 -7 1 1M9 -14.400Q11 -7 8 -2.500M17 0Q9 -3 1 1M15 8Q8 4 2 7M6 15.900Q-1 10 1 1M-5 16.200Q-9 10 -4 3M-14 9.700Q-9 8 -4 3M-17 0Q-11 4 -4 3" fill="none" stroke="#59636E" stroke-width="1.300"/></g>`,
    camera: `<rect x="-10" y="-44" width="21" height="22" rx="1.500" fill="#FDFDFB"/><rect x="-7.500" y="-41.500" width="16" height="13" fill="#F2A65A"/><path d="M-7.500 -28.500l6 -7l4 4l3 -3l3 6z" fill="#8A5A83"/><rect x="-20" y="-28" width="40" height="28" rx="5" fill="#24282E"/><path d="M-20 -19V-23Q-20 -28 -15 -28H15Q20 -28 20 -23V-19z" fill="#C9D1D9"/><circle cx="2" cy="-11" r="9" fill="#C9D1D9"/><circle cx="2" cy="-11" r="6.800" fill="#14171B"/><circle cx="2" cy="-11" r="3.600" fill="#4F6F8C"/><circle cx="0" cy="-13" r="1.300" fill="#fff"/><rect x="-16" y="-26" width="9" height="4.500" rx="1.200" fill="#FFF3C4"/><circle cx="14" cy="-24" r="2" fill="#E2483D"/>`,
    trex: `<path d="M-2 -6C10 -4 18 -8 21 -17C14 -13 8 -16 4 -18z" fill="#6DB56F"/><path d="M-12 -44C-20 -44 -22 -38 -21 -32C-20 -27 -14 -25 -9 -25C-10 -18 -11 -13 -9 -7H8C12 -14 10 -22 5 -27C7 -38 2 -45 -12 -44z" fill="#7CC67E"/><path d="M-8 -24C-10 -17 -10 -12 -8 -7H1C3 -13 1 -20 -4 -24z" fill="#E4F2C8"/><rect x="-10" y="-9" width="8" height="9" rx="3" fill="#6DB56F"/><rect x="2" y="-9" width="8" height="9" rx="3" fill="#6DB56F"/><path d="M-7 -19l-6 1.500M-7 -16l-5 2.500" stroke="#5CA35F" stroke-width="2.600" stroke-linecap="round"/><circle cx="-9" cy="-37" r="2.700" fill="#1D2026"/><circle cx="-10" cy="-38" r=".9" fill="#fff"/><path d="M-20 -31Q-14 -28 -8 -30" fill="none" stroke="#3E7C42" stroke-width="1.600" stroke-linecap="round"/><circle cx="-5" cy="-32" r="2.200" fill="#FFB0A3"/><path d="M1 -43l4 -3v5l4 -1l-2 5l4 1l-4 4z" fill="#F2A01F"/>`,
    cactus: `<path d="M-7 -24H-10Q-14 -24 -14 -29V-31M7 -20H10Q14 -20 14 -25V-28" fill="none" stroke="#4FA35A" stroke-width="5.500" stroke-linecap="round"/><path d="M-8 -12V-34Q-8 -42 0 -42Q8 -42 8 -34V-12z" fill="#5DB567"/><path d="M-3 -37v4M3 -34v4M-3 -28v4M3 -25v4M-3 -19v3" stroke="#DDF2CF" stroke-width="1.500" stroke-linecap="round"/><g fill="#FF8FA3"><circle cx="-3" cy="-43" r="3"/><circle cx="3" cy="-43" r="3"/><circle cx="0" cy="-46" r="3"/></g><circle cx="0" cy="-43.500" r="1.800" fill="#FFD64A"/><path d="M-11 -12H11L8 0H-8z" fill="#D0743F"/><rect x="-13" y="-15" width="26" height="5" rx="2" fill="#E38A52"/>`
  };
  const board = x => `<rect x="${x}" y="116" width="78" height="7" rx="2.500" class="board"/><path d="M${x + 14} 123v9M${x + 64} 123v9" class="brk" stroke-width="4.500" stroke-linecap="round"/>`;
  const put = (k, x, n = 1) => `<g transform="translate(${x} 116) scale(${n})">${THINGS[k]}</g>`;
  const things = `${board(1)}${board(241)}${put("volleyball", 20, 1)}${put("camera", 58, .96)}${put("trex", 263, 1.02)}${put("cactus", 300, 1)}`;

  /* A kitchen in one color: the same tone, slightly darker, for every shape. */
  let tiles = ""; for (let y = -560, n = 0; y < 376; y += 26, n++) { tiles += `M-700 ${y}H1020`; for (let x = -700 + (n % 2) * 26; x < 1020; x += 52) tiles += `M${x} ${y}v26`; }
  const cabinet = x => `<rect x="${x}" y="-184" width="100" height="166" rx="5"/><path d="M${x + 50} -178v154" class="ln"/><path d="M${x + 42} -62v18M${x + 58} -62v18" class="ln thick"/>`;
  const star = (x, y, n, d, c = "#FDFBEF") => `<path class="star" style="transform-origin:${x}px ${y}px;animation-delay:${d}s" d="M${x} ${y - n}Q${x + n * .18} ${y - n * .18} ${x + n} ${y}Q${x + n * .18} ${y + n * .18} ${x} ${y + n}Q${x - n * .18} ${y + n * .18} ${x - n} ${y}Q${x - n * .18} ${y - n * .18} ${x} ${y - n}z" fill="${c}"/>`;
  // Orion as seen from the north: orange Betelgeuse top left, blue Rigel bottom right, the belt between them.
  const night = `<rect x="86" y="-178" width="148" height="164" fill="#1B2631"/>
    <path d="M124 -99L166 -105L163 -69L173 -25L129 -20L133 -50zM133 -50L163 -69" fill="none" stroke="#9DB6CA" stroke-width="1" opacity=".4"/>
    ${star(124, -99, 6, -.4, "#FFC58F")}${star(166, -105, 5, -1.9)}${star(129, -20, 5, -2.6)}${star(173, -25, 6.2, -1.2, "#BFDCFF")}${star(133, -50, 8, 0)}${star(148, -59.5, 8, -.9)}${star(163, -69, 8, -1.8)}
    ${star(100, -74, 3.2, -1.4)}${star(104, -36, 2.8, -.2)}${star(200, -86, 3.2, -2.1)}${star(216, -50, 3.4, -2.8)}${star(198, -28, 2.6, -.7)}${star(106, -128, 3, -1.6)}${star(100, -162, 3.4, -2.3)}${star(134, -150, 2.8, -.5)}${star(150, -168, 2.6, -1.1)}${star(222, -124, 3, -2.5)}
    <path d="M230 -42a21 21 0 1 1 -19 -33a16 16 0 0 0 19 33z" transform="translate(-28 -87)" fill="#F7EFCB"/>`;
  const day = y => `<rect x="86" y="-178" width="148" height="164" fill="#8DB8D4"/><circle cx="110" cy="${y}" r="14" fill="#FFDF94"/>
    <g fill="#E6F0F6"><path class="cloud" d="M196 -128h30a8 8 0 0 0 0 -16q-3 -10 -14 -8q-10 -6 -15 4q-12 0 -12 10t7 10z"/><path class="cloud two" d="M104 -76h24a6 6 0 0 0 0 -12q-2 -7 -10 -6q-7 -4 -11 3q-9 0 -9 7.500t6 7.500z" opacity=".8"/></g>
    <path d="M86 -14V-27Q120 -38 160 -28T234 -31V-14z" fill="#6E9B86"/>
    <g transform="translate(-27 -2)"><path d="M182 -24V-80M182 -72h8M182 -52h8M178 -24V-80M178 -72l4 6M178 -60l4 6M178 -48l4 6M178 -36l4 6" stroke="#59636E" stroke-width="1.800"/><rect x="172" y="-26" width="44" height="5" rx="1.500" fill="#59636E"/>
    <g class="smoke" fill="#F3F6F8"><circle cx="182" cy="-22" r="9"/><circle cx="196" cy="-18" r="12"/><circle cx="212" cy="-22" r="10"/><circle cx="170" cy="-17" r="7"/><circle cx="224" cy="-17" r="7"/></g>
    <g class="rocket"><g class="flame"><path d="M192 -27Q195 0 200 16Q205 0 208 -27z" fill="#FF8A3C"/><path d="M196 -27Q198 -10 200 1Q202 -10 204 -27z" fill="#FFE07A"/></g>
      <path d="M191 -46L181 -27L193 -31zM209 -46L219 -27L207 -31z" fill="#E2483D"/><path d="M190 -28C186 -51 191 -73 200 -85C209 -73 214 -51 210 -28z" fill="#FDFDFB"/><path d="M193.800 -72C195.500 -77.500 197.500 -82 200 -85C202.500 -82 204.500 -77.500 206.200 -72z" fill="#E2483D"/><circle cx="200" cy="-58" r="5" fill="#4F86B8" stroke="#59636E" stroke-width="1.800"/><path d="M200 -44v16" stroke="#E2483D" stroke-width="3.400" stroke-linecap="round"/></g></g>`;
  const kitchen = time => `<defs><clipPath id="pane"><rect x="86" y="-178" width="148" height="164" rx="4"/></clipPath></defs><rect x="-700" y="-1200" width="1720" height="1580" class="wall"/><path d="${tiles}" class="tile"/>
      <g class="kit">${[-474, -364, -254, -144, -36, 256, 364, 474, 584, 694].map(cabinet).join("")}
        <rect x="-26" y="146" width="78" height="240" rx="8"/><path d="M-26 226H52M40 176v34M40 242v44" class="ln thick"/>
        <rect x="256" y="236" width="90" height="150" rx="5"/><path d="M268 254h6M284 254h6M300 254h6M266 274H336" class="ln thick"/><path d="M266 236v-7h48v7zM272 229v-20h38v20zM264 216h8M310 216h8" class="solid"/></g>
      <g class="win"><rect x="78" y="-186" width="164" height="180" rx="8" class="frame"/><g clip-path="url(#pane)">${{ morning: day(-62), noon: day(-154), afternoon: day(-108) }[time] || night}</g><path d="M86 -114h148" class="bar"/><rect x="70" y="-11" width="180" height="9" rx="3" class="frame"/></g>`;

  /* What he does with his free wing. Hand is near (44, 208). */
  const up = d => `<path d="${d}" fill="none" stroke="#2A3038" stroke-width="30" stroke-linecap="round" stroke-linejoin="round"/>`;
  const armUp = up("M84 236Q52 240 42 212");
  const ACTS = {
    morning: `<g class="lift">${armUp}<g transform="translate(40 196)"><g fill="none" stroke="#fff" stroke-width="3.500" stroke-linecap="round" opacity=".85"><path class="steam" d="M-7 -32q-6 -7 0 -13t0 -13"/><path class="steam two" d="M6 -32q-6 -7 0 -13t0 -13"/></g><path d="M14 -20h5q8 0 8 8t-8 8h-5" fill="none" stroke="#E2483D" stroke-width="5"/><path d="M-17 -27H16V-5Q16 4 7 4H-8Q-17 4 -17 -5z" fill="#E2483D"/><ellipse cx="-.500" cy="-27" rx="16.500" ry="4" fill="#5A3320"/><path d="M-11 -18v12" stroke="#FF8A70" stroke-width="3.500" stroke-linecap="round"/></g></g>`,
    noon: `<g class="flipper"><g transform="translate(36 190)"><g class="flip"><rect x="-19" y="-9" width="38" height="9" rx="4.500" fill="#7A4226"/><path d="M-13 -6H11" stroke="#A4674A" stroke-width="2.400" stroke-linecap="round"/></g><path d="M-27 -2H27Q25 11 14 11H-14Q-25 11 -27 -2z" fill="#171A1E"/><path d="M-27 -2H27" stroke="#68737F" stroke-width="3" stroke-linecap="round"/></g>${armUp}</g>`,
    afternoon: `<g class="groove">${up("M84 232Q50 244 42 284")}</g><g fill="#FDFDFB" class="notes"><g class="note"><ellipse cx="18" cy="196" rx="6" ry="4.600"/><path d="M22.500 196V174q9 2 9 10" fill="none" stroke="#FDFDFB" stroke-width="3.200" stroke-linecap="round"/></g><g class="note two"><ellipse cx="44" cy="186" rx="5" ry="4"/><ellipse cx="60" cy="183" rx="5" ry="4"/><path d="M48 186V168L64 165V183" fill="none" stroke="#FDFDFB" stroke-width="3" stroke-linejoin="round"/></g></g>`,
    night: `<g class="toss"><g transform="translate(40 186)"><g class="coin"><circle r="13" fill="#E0A11F"/><circle r="9.800" fill="#FFD04D"/><path d="M-2.500 6V-6H1.500a3.300 3.300 0 0 1 0 6.600H-2.500M-5 -3.600H6M-5 -.900H6" fill="none" stroke="#A8730F" stroke-width="1.700" stroke-linecap="round"/></g></g>${armUp}</g>`,
    midnight: `<g class="lift slow">${armUp}<g transform="translate(40 196)"><path d="M-14 -36H14L11 3H-11z" fill="#DCE9F2" opacity=".6"/><path d="M-13 -25H13L11 3H-11z" fill="#FDFDFB"/></g></g>`,
    late: `<g>${up("M84 232Q52 262 50 312")}</g>`
  };

  const PERIODS = [["morning", "Morning"], ["noon", "Noon"], ["afternoon", "Afternoon"], ["night", "Night"], ["midnight", "Midnight"], ["late", "1 to 4 AM"]];
  const period = h => h < 1 ? "midnight" : h < 5 ? "late" : h < 11 ? "morning" : h < 13 ? "noon" : h < 18 ? "afternoon" : "night";
  const nightcap = `<path d="M108 58C112 16 158 -6 200 8C226 16 240 32 238 52C228 44 222 50 212 58z" fill="#7C9DB8"/><path d="M128 32q6 7 2 16M162 14q8 12 4 28M198 16q7 12 3 26" stroke="#A9C3D8" stroke-width="5" stroke-linecap="round" fill="none"/><circle cx="238" cy="56" r="10" fill="#FDFDFB"/><path d="M102 66Q160 40 218 66" fill="none" stroke="#FDFDFB" stroke-width="15" stroke-linecap="round"/>`;
  const phones = `<path d="M84 108C78 16 242 16 236 108" fill="none" stroke="#DCE4EB" stroke-width="8"/><rect x="72" y="92" width="20" height="42" rx="9" fill="#E2483D"/><rect x="228" y="92" width="20" height="42" rx="9" fill="#E2483D"/>`;
  function head(mood, time) {
    const asleep = time === "late", tired = time === "midnight" && mood !== "happy";
    const dy = mood === "up" ? 4 : mood === "side" ? 1 : 0, dx = mood === "side" ? 3 : 0;
    const eye = x => asleep ? `<path d="M${x - 12} 107Q${x} 119 ${x + 12} 107" fill="none" stroke="#1D2026" stroke-width="5" stroke-linecap="round"/>` : mood === "happy"
      ? `<path d="M${x - 11} 112Q${x} 97 ${x + 11} 112" fill="none" stroke="#1D2026" stroke-width="5.5" stroke-linecap="round"/>`
      : `<ellipse cx="${x + dx}" cy="${108 + dy}" rx="9.5" ry="11.5" fill="#1D2026"/><circle cx="${x + dx - 3}" cy="${103 + dy}" r="3.6" fill="#fff"/><circle cx="${x + dx + 3}" cy="${112 + dy}" r="1.8" fill="#fff"/>`;
    return `<ellipse cx="160" cy="118" rx="76" ry="67" fill="#2A3038"/>
      <path d="M160 84C146 66 101 70 101 112C101 152 130 174 160 174C190 174 219 152 219 112C219 70 174 66 160 84z" fill="#FBF7EF"/>
      <g class="${asleep ? "" : tired ? "eyes tired" : "eyes"}">${eye(132)}${eye(188)}</g>${mood === "worry" && !asleep ? `<path d="M118 90L138 84M202 90L182 84" stroke="#2A3038" stroke-width="4.5" stroke-linecap="round"/>` : ""}
      <ellipse cx="114" cy="133" rx="10" ry="6.5" fill="#FFB0A3"/><ellipse cx="206" cy="133" rx="10" ry="6.5" fill="#FFB0A3"/>
      ${mood === "happy" && !asleep ? `<path d="M142 131Q160 124 178 131Q174 158 160 158Q146 158 142 131z" fill="#C8472F"/><path d="M140 131Q160 117 180 131Q160 141 140 131z" fill="#FFA22E"/>` : `<path d="M141 132Q160 116 179 132Q172 147 160 147Q148 147 141 132z" fill="#FFA22E"/><path d="M144 133Q160 ${mood === "worry" ? 127 : 141} 176 133" fill="none" stroke="#C96F12" stroke-width="2.8" stroke-linecap="round"/>`}${tired ? `<g class="yawn"><ellipse cx="160" cy="146" rx="14" ry="15" fill="#A83A26"/><path d="M140 134Q160 114 180 134Q160 140 140 134z" fill="#FFA22E"/><path d="M147 156Q160 168 173 156Q160 162 147 156z" fill="#E98A1B"/></g>` : ""}${time === "afternoon" ? phones : ""}${asleep ? nightcap : hat}`;
  }

  /* The penguin behind his counter with the burger so far. fresh: this ingredient was just earned. */
  function scene(pct, mood, label, fresh, time = "afternoon") {
    const have = STEPS.filter(s => pct >= s.at), next = STEPS.find(s => pct < s.at), asleep = time === "late", done = !next && !asleep;
    if (!next) mood = "happy";
    const wing = (d) => `<path d="${d}" fill="none" stroke="#2A3038" stroke-width="30" stroke-linecap="round" stroke-linejoin="round"/>`;
    const held = next && !asleep ? `<g transform="translate(272 194) scale(.36)">${ART[next.key]}</g>` : "";
    return `<svg viewBox="0 -192 320 604" preserveAspectRatio="xMidYMax meet" class="t-${time}" role="img" aria-label="${label}">
      ${kitchen(time)}<g class="string">${lights}</g>${things}
      ${done ? `<g class="pop" stroke-linecap="round" stroke-width="6" fill="none"><path d="M14 146l9 8" stroke="#FFC52E"/><path d="M306 146l-9 8" stroke="#EE4A33"/><path d="M62 142l1 11" stroke="#6CC04A"/><path d="M258 142l-1 11" stroke="#FFC52E"/></g>` : ""}
      <g class="chef"><g class="bob">
        ${done ? `<g class="cheer-l">${wing("M84 236Q52 214 40 172")}</g><g class="cheer-r">${wing("M236 236Q268 214 280 172")}</g>` : `${ACTS[time]}${asleep ? wing("M236 232Q268 262 270 312") : `<g class="serve">${wing("M236 236Q266 240 278 210")}${held}</g>`}`}
        <path d="M160 150C102 150 68 210 68 290V412H252V290C252 210 218 150 160 150z" fill="#2A3038"/>
        <path d="M160 178C118 178 96 226 96 296V412H224V296C224 226 202 178 160 178z" fill="#FBF7EF"/>
        <g class="tails"><path d="M152 200l-16 30l24 -8l20 12l-12 -34z" fill="#C93A30"/></g><path d="M116 176Q160 206 204 176L200 192Q160 216 120 192z" fill="#E2483D"/>
        <g class="nod">${head(mood, time)}</g></g>${asleep ? `<g fill="#FDFDFB" font-family="Brico,Hanken,sans-serif" font-weight="750"><text class="zed" x="250" y="52" font-size="22">z</text><text class="zed two" x="266" y="34" font-size="30">Z</text><text class="zed three" x="244" y="26" font-size="18">z</text></g>` : ""}</g>
      <rect x="-700" y="376" width="1720" height="60" class="counter"/><rect x="-700" y="376" width="1720" height="6" class="edge"/>
      <ellipse cx="160" cy="376" rx="126" ry="9" fill="#F3F5F7"/><ellipse cx="160" cy="374" rx="104" ry="5" fill="#CBD3DA"/>
      <g transform="translate(160 373)">${ART.base}${have.map(s => `<g transform="translate(0 ${s.y})"><g class="${fresh === s.key ? "drop" : ""}">${ART[s.key]}</g></g>`).join("")}</g>
    </svg>`;
  }
  const face = (mood, time) => `<svg viewBox="66 10 188 188" aria-hidden="true"><circle cx="160" cy="110" r="90" class="disc"/>${head(mood, time)}</svg>`;
  const MID = { lettuce: 0, patty: -15, cheese: -3, sauce: -5, top: -40 };
  const piece = key => `<svg viewBox="-112 ${MID[key] - 48} 224 96" aria-hidden="true">${ART[key]}</svg>`;

  const ICON = {
    gcash: `<path d="M16.500 15L15.500 5M20.800 14.500L21.800 3.800M24.800 16.500L28 7.500" fill="none" stroke="currentColor" stroke-width="3.700" stroke-linecap="round"/><path d="M14.600 14.200H26.600Q27.400 21.500 23.500 25.500L22.800 30H13.800L13.200 26.500Q11 25.500 10 23.500L14.200 20z" fill="currentColor"/><circle cx="9.400" cy="17.700" r="5" fill="none" stroke="currentColor" stroke-width="3.300"/>`,
    landbank: `<path d="M16 28V15" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M16 17C16 9 10 6 3 6C3 14 8 18 16 17z" fill="currentColor"/><path d="M16 14C16 7 21 3 29 3C29 11 24 15 16 14z" fill="currentColor" opacity=".6"/><path d="M8 28.5H24" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>`,
    maya: `<path d="M2 20L12 15C13 9 17 5.500 22 5.500C25.500 5.500 27.500 7.800 27.600 10.200L31 12L27 13.200C26.500 20 21.500 24.500 15 24.500C10.500 24.500 8 22.500 6.500 21.500z" fill="currentColor"/><path d="M11 17.500C15 15 19.500 15.500 21.500 17.500C19.500 21 14 22 11 17.500z" fill="var(--sheet)" opacity=".55"/><circle cx="23.300" cy="9.800" r="1.300" fill="var(--sheet)"/><path d="M15 24.500V29M19 24V29" stroke="currentColor" stroke-width="1.800" stroke-linecap="round"/>`,
    maribank: `<circle cx="16" cy="16" r="13" fill="currentColor" stroke="currentColor" stroke-width="2.600" stroke-dasharray="2.200 2.337" stroke-linecap="round"/><g fill="var(--sheet)"><circle cx="16" cy="16" r="1.700"/><circle cx="16" cy="9" r="1.700"/><circle cx="16" cy="23" r="1.700"/><circle cx="9.900" cy="12.500" r="1.700"/><circle cx="22.100" cy="12.500" r="1.700"/><circle cx="9.900" cy="19.500" r="1.700"/><circle cx="22.100" cy="19.500" r="1.700"/></g>`,
    metrobank: `<path d="M8 5H24L30 13L16 29L2 13z" fill="currentColor" opacity=".55"/><path d="M2 13H30L16 29z" fill="currentColor"/><path d="M8 5L11 13L16 5L21 13L24 5M11 13L16 29L21 13" fill="none" stroke="var(--sheet)" stroke-width="1.400" stroke-linejoin="round"/>`
  };
  const letter = c => `<text x="16" y="25" text-anchor="middle" font-family="Brico,Hanken,sans-serif" font-size="27" font-weight="750" fill="currentColor">${c}</text>`;
  const icon = (id, safeLetter) => `<svg class="bicon" viewBox="0 0 32 32" aria-hidden="true">${ICON[id] || letter(safeLetter)}</svg>`;
  window.Art = { scene, face, piece, icon, STEPS, head, period, PERIODS };
})();
