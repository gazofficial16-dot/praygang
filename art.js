// All drawings: lanterns, trees, fires and the sky.
export const COLORS = [["#E8553D", "#FF7A5C", "#C93F33"], ["#17A3A3", "#4CD0C4", "#0E7F86"], ["#D9930F", "#FFC24B", "#A86A00"], ["#7B5BD6", "#B79BFF", "#5B3FB0"], ["#D6457F", "#FF8DB6", "#A82D60"], ["#5C9E2E", "#A5DC6B", "#437A1C"], ["#3578D6", "#82B7FF", "#2558A6"], ["#A9683F", "#E0A57B", "#7E4B2B"]];
const GREY = ["#6B63A8", "#8982C4", "#544C96"], FIRE = ["#FF9430", "#FFCF4D", "#FFD27A", "#FFF0C4"], BLUE = ["#38AEF5", "#BDEBFF", "#7CD4FF", "#EAF9FF"];
const FACES = {
  happy: '<circle cx="70" cy="134" r="5" fill="#3A1D3F"/><circle cx="90" cy="134" r="5" fill="#3A1D3F"/><path d="M71 144Q80 156 89 144Z" fill="#3A1D3F"/>',
  joy: '<g fill="none" stroke="#3A1D3F" stroke-width="4" stroke-linecap="round"><path d="M64 136Q70 128 76 136"/><path d="M84 136Q90 128 96 136"/></g><path d="M69 143Q80 160 91 143Z" fill="#3A1D3F"/>',
  sleep: '<g fill="none" stroke="#3A1D3F" stroke-width="3.5" stroke-linecap="round"><path d="M64 133Q70 138 76 133"/><path d="M84 133Q90 138 96 133"/><path d="M75 147L85 147"/></g>',
};
// mood: sleep, happy, joy. fire: "fire", "blue", or none
export const lantern = (color, mood, { fire = "fire", w = 100, delay = 0, tilt = 0, says = "" } = {}) => {
  const [cap, rim, limb] = color === null ? GREY : COLORS[color % 8], f = { fire: FIRE, blue: BLUE }[fire], arm = { sleep: 146, happy: 102, joy: 92 }[mood], glow = mood === "sleep" ? 0.14 : 0.5;
  return `<svg class="bob" style="animation-delay:-${delay}s" ${says ? `role="img" aria-label="${says}"` : 'aria-hidden="true"'} width="${w}" height="${Math.round(w * 1.325)}" viewBox="0 0 160 212"><g transform="rotate(${tilt} 80 190)">
${f ? `<circle cx="80" cy="122" r="79" fill="${f[2]}" opacity="${glow}"/>` : ""}<path d="M54 54C54 10 106 10 106 54" fill="none" stroke="#FFF0CF" stroke-width="7"/>
<path d="M42 124Q22 128 18 ${arm}M118 124Q138 128 142 ${arm}" fill="none" stroke="${limb}" stroke-width="9" stroke-linecap="round"/><ellipse cx="62" cy="190" rx="15" ry="9" fill="${limb}"/><ellipse cx="98" cy="190" rx="15" ry="9" fill="${limb}"/>
<rect x="42" y="70" width="76" height="104" rx="28" fill="${f ? f[3] : "#CFC8F5"}"/>${f ? `<g class="flick" style="animation-delay:-${delay / 2}s"><path d="M80 82C96 102 109 114 109 134C109 152 96 163 80 163C64 163 51 152 51 134C51 114 66 106 80 82Z" fill="${f[0]}"/><path d="M80 108C90 120 98 128 98 141C98 153 90 159 80 159C70 159 62 153 62 141C62 128 72 122 80 108Z" fill="${f[1]}"/></g>` : ""}${FACES[mood]}
<path d="M42 66Q80 26 118 66Z" fill="${cap}"/><rect x="36" y="60" width="88" height="16" rx="8" fill="${rim}"/><rect x="36" y="168" width="88" height="17" rx="8" fill="${cap}"/></g></svg>`;
};
export const face = (color, w = 42) => `<svg aria-hidden="true" width="${w}" height="${w}" viewBox="0 0 42 42"><circle cx="21" cy="21" r="20" fill="${COLORS[color % 8][1]}"/><circle cx="15" cy="20" r="3" fill="#3A1D3F"/><circle cx="27" cy="20" r="3" fill="#3A1D3F"/><path d="M15 26Q21 33 27 26Z" fill="#3A1D3F"/></svg>`;
export const flame = (w, kind = "fire") => { const [a, b] = { fire: ["#FF9430", "#FFCF4D"], blue: ["#4FC3FF", "#EAF9FF"], off: ["#5A529C", "#3F3880"] }[kind]; return `<svg aria-hidden="true" width="${w}" height="${w}" viewBox="0 0 20 20"><path d="M10.6 1C11.4 5.4 17 7.6 17 12.6C17 16.4 13.9 19 10 19C6.1 19 3 16.4 3 12.6C3 10 4.3 8 5.9 6.4C6.2 8 6.9 8.8 7.9 9.2C7.7 5.8 8.7 3 10.6 1Z" fill="${a}"/><path d="M10.3 10C10.8 12 13 12.7 13 14.9C13 16.6 11.7 17.6 10 17.6C8.3 17.6 7 16.6 7 14.9C7 12.9 9.2 12.2 10.3 10Z" fill="${b}"/></svg>`; };
const D = "#1F8565", G = "#2FA97C", L = "#5CD3A0", BARK = "#A5694A", SOIL = "#7E4B36";
const o = (x, y, r, c, a = 1) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"${a < 1 ? ` opacity="${a}"` : ""}/>`;
const leaf = (x, y, dx, dy, c) => `<path d="M${x} ${y}Q${x + dx * 0.2} ${y + dy * 1.3} ${x + dx} ${y + dy}Q${x + dx * 0.8} ${y + dy * 0.05} ${x} ${y}Z" fill="${c}"/>`;
const hang = (x, y, c) => `<g transform="translate(${x} ${y})"><path d="M0 -14L0 0" stroke="#FFF0CF" stroke-width="2"/>${o(0, 11, 17, "#FFD27A", 0.4)}<rect x="-7" y="0" width="14" height="20" rx="5" fill="#FFF0C4"/><path d="M0 4C4 9 5 11 5 13.5C5 17 2.5 18.5 0 18.5C-2.5 18.5 -5 17 -5 13.5C-5 11 -2 9 0 4Z" fill="#FF9430"/><rect x="-9" y="-2" width="18" height="5" rx="2.5" fill="${c}"/><rect x="-9" y="18" width="18" height="5" rx="2.5" fill="${c}"/></g>`;
export const tree = (stage, w, says = "", cls = "") => {
  const soil = `<ellipse cx="100" cy="208" rx="46" ry="12" fill="${SOIL}"/>`, stem = (y, t) => `<path d="M100 206L100 ${y}" stroke="${G}" stroke-width="${t}" stroke-linecap="round"/>`;
  let b;
  if (stage === 0) b = soil + '<path d="M100 170C116 182 116 200 100 204C84 200 84 182 100 170Z" fill="#FFC878"/>';
  else if (stage === 1) b = soil + stem(164, 8) + leaf(100, 168, -40, -24, G) + leaf(100, 168, 40, -24, L);
  else if (stage === 2) b = soil + stem(116, 9) + leaf(100, 176, -46, -20, G) + leaf(100, 164, 46, -20, L) + leaf(100, 136, -42, -24, L) + leaf(100, 124, 42, -28, G);
  else if (stage === 3) b = `<path d="M92 212L95 130L105 130L108 212Z" fill="${BARK}"/><path d="M100 168L126 146" stroke="${BARK}" stroke-width="7" stroke-linecap="round"/>` + o(130, 138, 20, D) + o(100, 102, 42, G) + o(86, 90, 20, L);
  else if (stage === 4) b = `<path d="M86 212L92 120L108 120L114 212Z" fill="${BARK}"/>` + o(62, 116, 34, D) + o(138, 116, 34, D) + o(100, 84, 48, G) + o(82, 68, 22, L);
  else {
    b = `<path d="M74 212Q90 180 86 124L114 124Q110 180 126 212Z" fill="${BARK}"/>` + o(44, 118, 34, D) + o(156, 118, 34, D) + o(100, 118, 34, D) + o(66, 76, 40, G) + o(136, 76, 40, G) + o(100, 50, 42, G) + o(84, 40, 20, L) + o(56, 66, 16, L) + o(142, 62, 16, L);
    if (stage > 5) b += [[40, 104, 8], [70, 58, 9], [104, 28, 8], [124, 54, 9], [160, 100, 8], [150, 74, 7], [92, 84, 8], [48, 82, 6], [122, 98, 7]].map(([x, y, r]) => o(x, y, r, "#FFB3C6") + o(x, y, r * 0.4, "#FFF0CF")).join("");
    b += (stage < 7 ? [[48, 138], [152, 138]] : [[28, 136], [62, 146], [138, 146], [172, 136], [74, 100], [126, 100], [100, 70]]).map(([x, y], i) => hang(x, y, COLORS[i % 8][1])).join("");
    if (stage === 7) b = o(100, 90, 98, "#FFD27A", 0.28) + b;
  }
  return `<svg class="${cls}" ${says ? `role="img" aria-label="${says}"` : 'aria-hidden="true"'} width="${w}" height="${Math.round(w * 1.1)}" viewBox="0 0 200 220">${b}</svg>`;
};
// The sky of each prayer: 4 bands from the top, then the far and the near hill.
const SKIES = { fajr: ["#35306E", "#4A5796", "#7F93BE", "#F2BE94", "#3A5F8F"], day: ["#2F62A8", "#3F7CC0", "#5E9BD3", "#94C3E6", "#2C7A6B"], asr: ["#35306E", "#5A3F86", "#99508C", "#E9806E", "#4B3478"], dusk: ["#5A3F86", "#99508C", "#D86A72", "#F29A6B", "#7A3A78"], night: ["#131A47", "#1B2C66", "#234A8C", "#3474B5", "#234A8C"] };
export const skyFor = i => ["fajr", "day", "asr", "dusk", "night"][i];
export const sky = (name, h, near = "#241F54") => {
  const [a, b, c, d, hill] = SKIES[name], y = [0.36, 0.56, 0.74].map(s => Math.round(s * h)), night = name !== "day";
  const light = { fajr: o(300, h * 0.72, 40, "#FFE0A8"), day: o(322, h * 0.36, 32, "#FFE48A"), asr: o(306, h * 0.62, 40, "#FFC878"), dusk: o(195, h * 0.82, 62, "#FFC878"), night: `<path transform="translate(300 ${h * 0.3})" d="M22 -30A34 34 0 1 0 40 30A28 28 0 1 1 22 -30Z" fill="#FFE6A8"/>` }[name];
  return `<svg class="sky" aria-hidden="true" viewBox="0 0 390 ${h}" preserveAspectRatio="xMidYMax slice"><rect x="-400" width="1190" height="${h}" fill="${a}"/><rect x="-400" y="${y[0]}" width="1190" height="${h}" fill="${b}"/><rect x="-400" y="${y[1]}" width="1190" height="${h}" fill="${c}"/><rect x="-400" y="${y[2]}" width="1190" height="${h}" fill="${d}"/>
${night ? `<g fill="#FFF3D6">${[[14, 0.44], [150, 0.4], [232, 0.44], [376, 0.42], [98, 0.5], [262, 0.52], [348, 0.5]].map(([x, s]) => `<circle cx="${x}" cy="${s * h}" r="2"/>`).join("")}</g>` : ""}${light}
<path d="M-400 ${h}L-400 ${h - 60}L0 ${h - 60}C60 ${h - 98} 130 ${h - 94} 190 ${h - 66}C250 ${h - 38} 320 ${h - 84} 390 ${h - 74}L790 ${h - 60}L790 ${h}Z" fill="${hill}"/><path d="M-400 ${h}L-400 ${h - 20}L0 ${h - 20}C90 ${h - 46} 150 ${h - 30} 210 ${h - 26}C280 ${h - 20} 330 ${h - 42} 390 ${h - 30}L790 ${h - 20}L790 ${h}Z" fill="${near}"/></svg>`;
};
const I = { today: "M4 11L12 4L20 11M6.5 9.5V20H17.5V9.5", tree: "M12 21V13M12 3C7.5 3 5 6.4 5 9.5C5 12.6 8 14.5 12 14.5C16 14.5 19 12.6 19 9.5C19 6.4 16.5 3 12 3Z", gang: "M9 11A3.5 3.5 0 1 0 9 4A3.5 3.5 0 0 0 9 11ZM2.5 20C2.5 16 5 14 9 14S15.5 16 15.5 20M16 4.5A3.3 3.3 0 0 1 16 10.7M18 14.5C20.4 15.3 21.5 17.2 21.5 20", more: "M4 7H20M4 12H20M4 17H20" };
export const icon = n => `<svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="${I[n]}"/></svg>`;
export const check = (on, fill, ring, mark = "#2A1B45") => `<svg aria-hidden="true" width="34" height="34" viewBox="0 0 34 34"><circle cx="17" cy="17" r="14.5" fill="${on ? fill : "none"}" stroke="${on ? fill : ring}" stroke-width="3"/>${on ? `<path d="M10.5 17.5L15.2 22L23.5 12.5" fill="none" stroke="${mark}" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>` : ""}</svg>`;
