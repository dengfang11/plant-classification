import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const assetsDir = path.join(root, "style", "assets");
mkdirSync(assetsDir, { recursive: true });

function save(name, svg) {
  writeFileSync(path.join(assetsDir, name), svg.trimStart(), "utf8");
}

function specimenPlant(id, x, y, scale, stroke = "#d8b36a", fill = "none") {
  const leaves = Array.from({ length: 7 }, (_, index) => {
    const offset = index * 36;
    const side = index % 2 ? -1 : 1;
    const cy = y - offset * scale;
    const cx = x + side * (28 + index * 2) * scale;
    const rotate = side * (26 + index * 2);
    return `
      <g transform="translate(${cx} ${cy}) rotate(${rotate}) scale(${scale})">
        <path d="M0 0 C28 -20 70 -19 96 0 C68 21 27 20 0 0Z" fill="${fill}" stroke="${stroke}" stroke-width="2"/>
        <path d="M4 0 C30 -2 60 -1 92 0" fill="none" stroke="${stroke}" stroke-width="1.2" opacity=".72"/>
        <path d="M34 -2 C42 -10 50 -14 61 -17 M36 2 C45 10 54 14 66 17" fill="none" stroke="${stroke}" stroke-width=".8" opacity=".48"/>
      </g>
    `;
  }).join("");

  return `
    <g id="${id}">
      <path d="M${x} ${y + 34 * scale} C${x - 12 * scale} ${y - 80 * scale} ${x + 26 * scale} ${y - 156 * scale} ${x + 4 * scale} ${y - 282 * scale}" fill="none" stroke="${stroke}" stroke-width="${3 * scale}" stroke-linecap="round"/>
      ${leaves}
      <g transform="translate(${x + 14 * scale} ${y - 302 * scale}) scale(${scale})">
        <circle cx="0" cy="0" r="13" fill="none" stroke="${stroke}" stroke-width="1.4"/>
        <circle cx="-20" cy="8" r="10" fill="none" stroke="${stroke}" stroke-width="1.2" opacity=".82"/>
        <circle cx="19" cy="10" r="10" fill="none" stroke="${stroke}" stroke-width="1.2" opacity=".82"/>
      </g>
    </g>
  `;
}

save("hero-cabinet.svg", `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" role="img" aria-label="复古植物标本展柜">
  <defs>
    <radialGradient id="lamp" cx="52%" cy="30%" r="52%">
      <stop offset="0" stop-color="#e7c77b" stop-opacity=".72"/>
      <stop offset=".48" stop-color="#516f52" stop-opacity=".24"/>
      <stop offset="1" stop-color="#111d19" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="desk" x1="0" x2="1" y1="0" y2="1">
      <stop offset="0" stop-color="#1a2a23"/>
      <stop offset=".46" stop-color="#0f1916"/>
      <stop offset="1" stop-color="#314221"/>
    </linearGradient>
    <pattern id="pin" width="90" height="90" patternUnits="userSpaceOnUse">
      <circle cx="12" cy="14" r="1.1" fill="#c49b54" opacity=".36"/>
      <path d="M42 18h24M54 6v24" stroke="#c49b54" stroke-width=".8" opacity=".16"/>
    </pattern>
    <filter id="soft">
      <feGaussianBlur stdDeviation="8"/>
    </filter>
  </defs>
  <rect width="1600" height="900" fill="url(#desk)"/>
  <rect width="1600" height="900" fill="url(#pin)"/>
  <rect x="78" y="70" width="1444" height="760" rx="18" fill="#0c1412" stroke="#b9904d" stroke-width="2" opacity=".92"/>
  <rect x="120" y="112" width="1360" height="680" rx="10" fill="#15231e" stroke="#405d48"/>
  <rect x="160" y="154" width="470" height="594" rx="8" fill="#e9e0c8" opacity=".96"/>
  <rect x="666" y="154" width="338" height="594" rx="8" fill="#e9e0c8" opacity=".9"/>
  <rect x="1040" y="154" width="400" height="594" rx="8" fill="#e9e0c8" opacity=".93"/>
  <path d="M172 712H608M678 712H992M1054 712H1422" stroke="#7d5e33" stroke-width="1" opacity=".46"/>
  ${specimenPlant("left", 380, 666, 1.15, "#53683f", "#d9d7b7")}
  ${specimenPlant("center", 832, 678, .82, "#5d7350", "none")}
  ${specimenPlant("right", 1238, 678, .96, "#4d684c", "#d8dbc0")}
  <g fill="#856136" font-family="Georgia, serif" font-size="34" opacity=".92">
    <text x="190" y="206">Magnoliaceae</text>
    <text x="696" y="206">Lamiaceae</text>
    <text x="1072" y="206">Asteraceae</text>
  </g>
  <g fill="none" stroke="#bb9557" opacity=".42">
    <path d="M136 128H1464V776H136Z"/>
    <path d="M640 126V780M1018 126V780"/>
  </g>
  <circle cx="840" cy="160" r="420" fill="url(#lamp)" filter="url(#soft)" opacity=".75"/>
</svg>
`);

save("leaf-vein-field.svg", `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1400 1000" role="img" aria-label="叶脉暗纹背景">
  <rect width="1400" height="1000" fill="#102018"/>
  <g fill="none" stroke="#6f8a5d" stroke-width="1.6" opacity=".18">
    ${Array.from({ length: 16 }, (_, i) => {
      const x = 80 + i * 86;
      const y = 80 + (i % 4) * 190;
      return `<path d="M${x} ${y + 620} C${x - 50} ${y + 390} ${x + 80} ${y + 260} ${x + 18} ${y}" />
      <path d="M${x + 12} ${y + 482} C${x + 130} ${y + 430} ${x + 190} ${y + 350} ${x + 252} ${y + 250}" />
      <path d="M${x} ${y + 356} C${x - 100} ${y + 330} ${x - 152} ${y + 260} ${x - 218} ${y + 170}" />`;
    }).join("")}
  </g>
  <g fill="#d2aa62" opacity=".11">
    ${Array.from({ length: 120 }, (_, i) => `<circle cx="${(i * 97) % 1400}" cy="${(i * 211) % 1000}" r="${1 + (i % 3) * .6}"/>`).join("")}
  </g>
</svg>
`);

save("empty-specimen.svg", `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 620" role="img" aria-label="等待输入的植物标本">
  <rect width="900" height="620" rx="18" fill="#13211d"/>
  <rect x="74" y="58" width="752" height="504" rx="10" fill="#eee6d3" stroke="#c29b56" stroke-width="2"/>
  <path d="M156 502 C240 412 210 290 316 216 C390 164 462 184 530 104" fill="none" stroke="#415f43" stroke-width="7" stroke-linecap="round"/>
  <g fill="none" stroke="#58734c" stroke-width="3">
    <path d="M282 270 C180 218 108 236 76 312 C172 344 244 326 282 270Z"/>
    <path d="M350 202 C302 112 322 56 402 24 C438 112 424 166 350 202Z"/>
    <path d="M454 152 C540 104 624 116 684 184 C578 226 504 210 454 152Z"/>
    <path d="M232 386 C138 384 78 432 56 512 C150 526 216 482 232 386Z"/>
    <path d="M338 310 C450 302 522 360 558 452 C434 454 366 414 338 310Z"/>
  </g>
  <g stroke="#58734c" stroke-width="1.2" opacity=".62">
    <path d="M86 312 C148 304 218 294 282 270"/>
    <path d="M402 24 C388 84 368 142 350 202"/>
    <path d="M454 152 C530 166 604 176 684 184"/>
    <path d="M56 512 C114 474 170 430 232 386"/>
    <path d="M338 310 C402 358 482 404 558 452"/>
  </g>
  <g fill="#7c5c30" font-family="Georgia, serif">
    <text x="112" y="104" font-size="34">Specimen pending</text>
    <text x="112" y="140" font-size="18" opacity=".72">Enter field notes to reveal a candidate family.</text>
    <text x="628" y="518" font-size="20" opacity=".72">APG IV</text>
  </g>
</svg>
`);

save("detail-plate.svg", `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 520" role="img" aria-label="植物详情标本底图">
  <rect width="720" height="520" fill="#f3ecd9"/>
  <path d="M82 452 C180 330 140 214 276 134 C356 88 432 96 546 54" fill="none" stroke="#496445" stroke-width="5" stroke-linecap="round"/>
  <g fill="none" stroke="#526d4b" stroke-width="2.2">
    <path d="M250 150 C132 114 68 152 44 238 C142 266 216 238 250 150Z"/>
    <path d="M300 118 C286 36 334 -10 422 -4 C416 90 376 128 300 118Z"/>
    <path d="M386 96 C486 54 588 72 658 146 C546 186 456 168 386 96Z"/>
    <path d="M198 292 C104 292 40 348 30 430 C130 438 194 390 198 292Z"/>
    <path d="M304 246 C416 236 504 298 542 402 C422 400 338 356 304 246Z"/>
  </g>
  <g fill="#c1954f" opacity=".45">
    <circle cx="88" cy="74" r="5"/>
    <circle cx="632" cy="74" r="5"/>
    <circle cx="88" cy="446" r="5"/>
    <circle cx="632" cy="446" r="5"/>
  </g>
  <g fill="none" stroke="#8a6a38" opacity=".34">
    <path d="M42 42H678V478H42Z"/>
    <path d="M78 78H642V442H78Z"/>
  </g>
</svg>
`);

console.log(`Generated local SVG assets in ${assetsDir}`);
