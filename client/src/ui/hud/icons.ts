import { itemSvg } from "../../rendering/characters/work-items.ts";

function quadro(desenho: string) {
  return `<svg class="hud-picture" viewBox="0 0 56 56" aria-hidden="true"
    xmlns="http://www.w3.org/2000/svg" fill="none" stroke="#55341f"
    stroke-width="2.3" stroke-linejoin="round" stroke-linecap="round">${desenho}</svg>`;
}

export const pictograms = {
  chest: quadro(`
    <path fill="#a9592d" d="M5 23Q5 9 14 9h28q9 0 9 14v20l-4 4H9l-4-4Z"/>
    <path fill="#ed9950" stroke="none" d="M8 23Q8 12 15 12h26q7 0 7 11ZM9 31h38v5H9Z"/>
    <path stroke="#763d21" stroke-width="2" d="M8 18h40M9 38h38"/>
    <path fill="#f5bc47" d="M11 46V22q0-7 4-13h6q-4 7-4 13v24Zm28 0V22q0-7-4-13h6q4 7 4 13v24Z"/>
    <path fill="#754321" d="M4 23h48v6H4Z"/>
    <path fill="#ffd764" d="M22 22h12v11l-6 3-6-3Z"/>
    <path stroke="#fff2a2" d="m13 19 2-6m9 12h5"/>
    <path stroke-width="3" d="M28 28v3"/>
  `),
  gift: quadro(`
    <path fill="#e64843" d="M28 18C4 20 9-8 28 13 47-8 52 20 28 18Z"/>
    <path stroke="#8d2823" d="m19 10 8 7 10-7"/>
    <path stroke="#ffac7a" d="M14 11q1-5 7-3m14 0q6-3 7 2"/>
    <path fill="#fff6d9" d="M8 23h40v25H8Z"/>
    <path fill="#dbc898" stroke="none" d="M10 25h36v21h-4V32H10Z"/>
    <path fill="#fffbe9" d="M5 17h46v11H5Z"/>
    <path fill="#db3438" d="M23 28h10v20H23Zm-1-11h12v11H22Z"/>
    <path stroke="#ff9483" d="M25 20v5m1 6v13"/>
  `),
  boot: quadro(`
    <path fill="#b96d3f" d="M10 8q9-3 22-2l-2 21q0 5 7 6l6 1q8 2 8 9l-2 4q-7 4-17 2l-13-3-2 2-11-2q-2-7 1-15l3-9z"/>
    <path fill="#8b4e34" stroke="none" d="m26 11 4-1-2 17q-1 7 9 9l8 2q4 1 4 5-12 3-24-2l-8-4q7-1 7-7z"/>
    <path fill="#d69454" d="m9 8 7-2 17-1-1 6-15 2-8 1z"/>
    <path fill="#563c30" d="m6 40 12 2 12 3q11 3 20-2l1 4q-6 6-20 4l-13-4-1 3-12-2z"/>
    <path stroke="#f5be77" stroke-width="2" d="m13 9 12-2m-12 10-1 9m22 10 6 1"/>
    <path stroke="#77472d" stroke-width="1.6" d="M17 16q-1 10-4 15 9 0 12 6"/>
  `),
  compass: quadro(`
    <circle cx="28" cy="8" r="5" fill="#d79835"/>
    <circle cx="28" cy="8" r="1.9" fill="#674a31" stroke="none"/>
    <circle cx="28" cy="31" r="21" fill="#efb43f"/>
    <path fill="#bb7328" stroke="none" d="M47 24a20 20 0 0 1-32 22q21 9 32-22Z"/>
    <circle cx="28" cy="30" r="16.1" fill="#fff0bc"/>
    <path stroke="#9f7648" stroke-width="1.7" d="M28 16v3m0 23v2m-14-14h3m22 0h3"/>
    <path fill="#509b94" d="m18 41 6-15 8 8z"/>
    <path fill="#e86b46" d="m38 19-6 15-8-8z"/>
    <path fill="#ffa56c" stroke="none" d="m35 22-7 8-2-3z"/>
    <circle cx="28" cy="30" r="2.4" fill="#ffdd75" stroke-width="1.5"/>
    <path stroke="#ffe99b" d="M12 23q4-8 12-10"/>
  `),
  viewport: quadro(
    '<rect x="5" y="9" width="46" height="38" rx="5" fill="#fff2b9" stroke="#533720" stroke-width="4"/><path d="M6 19h44M15 14h2m5 0h2M16 33h24m-18-6-6 6 6 6m12-12 6 6-6 6" fill="none" stroke="#533720" stroke-width="3.5"/>',
  ),
  fullscreen: quadro(
    `<path d="M21 8H8V21M35 8H48V21M8 35V48H21M35 48H48V35" fill="none" stroke="#533720" stroke-width="10"/><path d="M21 8H8V21M35 8H48V21M8 35V48H21M35 48H48V35" fill="none" stroke="#fff2b9" stroke-width="5"/>`,
  ),
  map: quadro(`
    <path fill="#eccc83" d="m6 13 14-6 15 5 13-6 4 36-15 7-15-5-17 6z"/>
    <path fill="#fff1b9" stroke="none" d="m7 14 12-5 2 34-14 6z"/>
    <path fill="#ebd99b" stroke="none" d="m36 13 11-5 4 33-13 6z"/>
    <path fill="#9db35e" stroke="none" d="m9 19 7-4 1 9-4 4-5-1zm17 12 8 3 1 10-11-4zm12-14 7-6 1 9-7 4z"/>
    <path fill="#66b6bf" stroke="none" d="m6.8 34 7-4c6-2 8 1 13-3q3-2 5-6 3-5 9-5l7-1 .5 5-7 1q-4 0-6 4-4 8-13 9-6 0-11 3l-5 3z"/>
    <path stroke="#ab8855" stroke-width="1.5" d="m20 9 2 34m13-30 2 34"/>
    <path stroke="#fff9d2" stroke-width="1.5" d="m8 15 9-4m20 4 8-4"/>
  `),
  market: quadro(`
    <path fill="#b97a41" d="M9 18h4v27H9zm34 0h4v27h-4z"/>
    <path fill="#dfa258" d="M8 33h40l-2 16H10z"/>
    <path fill="#b87741" stroke="none" d="M11 40h34v3H11zm1 6h32v2H12z"/>
    <path stroke="#8d572f" stroke-width="1.5" d="m22 39 1 7m11-7-1 7"/>
    <path fill="#9cc844" d="M13 33q-2-7 4-6 1-6 6-4 3 1 2 5 5-2 6 5z"/>
    <path fill="#ee8950" d="M32 33q-2-6 3-7 2-4 5-1 4-1 4 3 4 0 3 5z"/>
    <path fill="#f3c473" d="M6 32h44v5H6z"/>
    <path fill="#f7e8bf" d="m5 19 7-12h32l7 12v3q-3 5-9 0-4 5-9 0-5 5-10 0-5 5-9 0-6 5-9 0z"/>
    <path fill="#d35b42" stroke="none" d="M6 19 13 8h7l-5 11v3q-5 4-9 0zm17 0 2-11h6l2 11v3q-5 4-10 0zm18-11h2l7 11v3q-4 4-8 0v-3L37 8z"/>
    <path stroke="#995638" stroke-width="1.5" d="M6 19h44"/>
    <path stroke="#fff2b8" stroke-width="1.8" d="M9 34h13"/>
  `),
  notebook: quadro(`
    <path fill="#395e74" d="M10 12q0-3 4-4l26-4q4-1 5 3l4 36q0 3-3 4l-28 5q-4 0-5-4z"/>
    <path fill="#f5db9f" d="m14 43 31-6v5l-28 6q-5 0-3-5z"/>
    <path fill="#5999ad" d="m8 11 30-6q3-1 4 3l3 29q0 2-3 3l-28 5q-4 1-4 4L6 16q0-4 2-5z"/>
    <path fill="#387288" stroke="none" d="m37 7 3-1 4 31-29 6-3 2q0-4 5-5l23-5z"/>
    <path fill="#d49750" d="m8 11 6-1 4 33-4 1q-4 1-4 5L6 16q0-4 2-5z"/>
    <path stroke="#ffe1a0" stroke-width="1.65" stroke-dasharray="2.4 3" d="m10 15 3.4 25"/>
    <path fill="#f6dfac" stroke-width="1.6" d="m20 17 14-3 1 8-14 3z"/>
    <path stroke="#a9d4d2" stroke-width="1.8" d="m19 11 11-2"/>
    <path fill="#ce5c41" stroke-width="1.6" d="m32 43 5-1 1 8-3-1-2 3z"/>
  `),
  seedling: quadro(`
    <path fill="#ad693c" d="M4 44q1-4 7-5 3-6 10-6 7-5 12 0 8-2 12 5 7 1 7 7-3 5-23 5Q7 50 4 46z"/>
    <path fill="#8d5032" stroke="none" d="M6 44q14 4 26 1 10-1 14-5 5 1 4 5-8 6-34 4z"/>
    <path fill="#77a643" d="M26 37q1-7-4-14l3-2 3 5q2-7 8-11l2 2q-9 9-8 19-1 3-4 1z"/>
    <path fill="#8fc63c" d="M26 25Q11 29 6 12q17-2 20 13z"/>
    <path fill="#67ae41" d="M29 22Q28 6 50 5q-3 19-21 17z"/>
    <path fill="#bde666" stroke="none" d="M9 14q9 0 14 8-8-6-12-5zM32 17q3-8 14-9-8 3-14 9z"/>
    <path stroke="#47723b" stroke-width="1.65" d="M17 19q5 3 8 6m6-4q5-6 10-8"/>
    <path stroke="#e6a566" stroke-width="2" d="m12 41 4-2m4 4 2-1m14-5 3 1"/>
  `),
  settings: quadro(`
    <path fill="#a7b7b2" fill-rule="evenodd" d="m23 5 9-1 2 7 4 2 6-4 6 7-4 6 1 4 6 2-1 9-7 1-3 4 2 6-8 4-4-5-5 1-4 5-8-4 2-7-3-3-7-1-1-9 6-2 1-5-4-5 6-7 6 3 3-2zm5 13a10 10 0 1 0 0 20 10 10 0 1 0 0-20z"/>
    <path fill="#728a87" stroke="none" d="m48 34 3-5-.5 6-6.5 2-3.5 5 1.5 5-6 3-3-4 5-4 4-7zm-26 9 5 2-4.5 6-5.5-3 4 1z"/>
    <circle cx="28" cy="28" r="11.6" fill="none" stroke="#667f7a" stroke-width="2"/>
    <path stroke="#e1e6d2" stroke-width="2.6" d="m25 8 5-1m-17 8 3-3m-1 12q2-7 9-10"/>
  `),
  shovel: quadro(
    `<g transform="translate(2 2) scale(1.44)">${itemSvg("till")}</g>`,
  ),
};
