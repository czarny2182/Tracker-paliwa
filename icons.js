'use strict';
/* Własne ikony w stylu SF Symbols (wypełnione, siatka 24×24) + ilustracje pustych ekranów.
   Wszystkie ikony trafiają do jednego sprite'a SVG, używanego przez <use href="#i-nazwa">. */

const ICONS = {
  /* --- interfejs --- */
  car: '<path fill-rule="evenodd" d="M3 13.2c0-1.1.6-2.1 1.5-2.6l1.8-4.9A2.5 2.5 0 0 1 8.6 4h6.8a2.5 2.5 0 0 1 2.3 1.7l1.8 4.9c.9.5 1.5 1.5 1.5 2.6V17a1 1 0 0 1-1 1h-.6v1.4a1.6 1.6 0 0 1-3.2 0V18H7.8v1.4a1.6 1.6 0 0 1-3.2 0V18H4a1 1 0 0 1-1-1zM7.9 6.6 6.7 10h10.6l-1.2-3.4a.9.9 0 0 0-.8-.6H8.7a.9.9 0 0 0-.8.6zM5.5 13.8a1.3 1.3 0 1 0 2.6 0 1.3 1.3 0 1 0-2.6 0zM15.9 13.8a1.3 1.3 0 1 0 2.6 0 1.3 1.3 0 1 0-2.6 0z"/>',
  fuel: '<path fill-rule="evenodd" d="M5 5a2.5 2.5 0 0 1 2.5-2.5h5A2.5 2.5 0 0 1 15 5v14h.4a1 1 0 0 1 0 2H4.6a1 1 0 0 1 0-2H5zM7.4 5.2v4.4h5.2V5.2z"/><path d="M15 9.4h1.2a2.3 2.3 0 0 1 2.3 2.3v4.6a.9.9 0 0 0 1.8 0V8.7l-1.6-1.6a1 1 0 0 1 1.4-1.4l1.9 1.9a1 1 0 0 1 .3.7v8a2.9 2.9 0 0 1-5.8 0v-4.6a.3.3 0 0 0-.3-.3H15z"/>',
  chart: '<rect x="3.5" y="12" width="4.5" height="9" rx="1.4"/><rect x="9.75" y="7" width="4.5" height="14" rx="1.4"/><rect x="16" y="3" width="4.5" height="18" rx="1.4"/>',
  gear: '<path fill-rule="evenodd" d="M10.3 2.6a1 1 0 0 1 1-.6h1.4a1 1 0 0 1 1 .6l.6 1.7 1.3.7 1.8-.4a1 1 0 0 1 1 .3l1 1a1 1 0 0 1 .3 1l-.4 1.8.7 1.3 1.7.6a1 1 0 0 1 .6 1v1.4a1 1 0 0 1-.6 1l-1.7.6-.7 1.3.4 1.8a1 1 0 0 1-.3 1l-1 1a1 1 0 0 1-1 .3l-1.8-.4-1.3.7-.6 1.7a1 1 0 0 1-1 .6h-1.4a1 1 0 0 1-1-.6l-.6-1.7-1.3-.7-1.8.4a1 1 0 0 1-1-.3l-1-1a1 1 0 0 1-.3-1l.4-1.8-.7-1.3-1.7-.6a1 1 0 0 1-.6-1v-1.4a1 1 0 0 1 .6-1l1.7-.6.7-1.3-.4-1.8a1 1 0 0 1 .3-1l1-1a1 1 0 0 1 1-.3l1.8.4 1.3-.7zM8.6 12a3.4 3.4 0 1 0 6.8 0 3.4 3.4 0 1 0-6.8 0z"/>',
  plus: '<path d="M12 4a1.3 1.3 0 0 1 1.3 1.3v5.4h5.4a1.3 1.3 0 0 1 0 2.6h-5.4v5.4a1.3 1.3 0 0 1-2.6 0v-5.4H5.3a1.3 1.3 0 0 1 0-2.6h5.4V5.3A1.3 1.3 0 0 1 12 4z"/>',
  left: '<path d="M15.7 4.3a1.2 1.2 0 0 1 0 1.7L9.7 12l6 6a1.2 1.2 0 1 1-1.7 1.7l-6.9-6.85a1.2 1.2 0 0 1 0-1.7L14 4.3a1.2 1.2 0 0 1 1.7 0z"/>',
  right: '<path d="M8.3 4.3a1.2 1.2 0 0 0 0 1.7l6 6-6 6a1.2 1.2 0 1 0 1.7 1.7l6.9-6.85a1.2 1.2 0 0 0 0-1.7L10 4.3a1.2 1.2 0 0 0-1.7 0z"/>',
  share: '<path d="M12 2.5a1 1 0 0 1 .7.3l3.5 3.5a1 1 0 0 1-1.4 1.4L13 5.9V14a1 1 0 0 1-2 0V5.9L9.2 7.7a1 1 0 0 1-1.4-1.4l3.5-3.5a1 1 0 0 1 .7-.3z"/><path d="M8 10H7a2.5 2.5 0 0 0-2.5 2.5v6.5A2.5 2.5 0 0 0 7 21.5h10a2.5 2.5 0 0 0 2.5-2.5v-6.5A2.5 2.5 0 0 0 17 10h-1v2h1a.5.5 0 0 1 .5.5v6.5a.5.5 0 0 1-.5.5H7a.5.5 0 0 1-.5-.5v-6.5A.5.5 0 0 1 7 12h1z"/>',
  camera: '<path fill-rule="evenodd" d="M9.2 3.5a1.5 1.5 0 0 0-1.3.7L7 5.5H5A2.5 2.5 0 0 0 2.5 8v9.5A2.5 2.5 0 0 0 5 20h14a2.5 2.5 0 0 0 2.5-2.5V8A2.5 2.5 0 0 0 19 5.5h-2l-.9-1.3a1.5 1.5 0 0 0-1.3-.7zM8.2 12.7a3.8 3.8 0 1 0 7.6 0 3.8 3.8 0 1 0-7.6 0z"/>',
  price: '<path fill-rule="evenodd" d="M3 4.5A1.5 1.5 0 0 1 4.5 3h6.8c.4 0 .8.2 1.1.4l8.2 8.2a1.5 1.5 0 0 1 0 2.1l-6.8 6.8a1.5 1.5 0 0 1-2.1 0l-8.2-8.2A1.5 1.5 0 0 1 3 11.3zM6.4 8a1.6 1.6 0 1 0 3.2 0 1.6 1.6 0 1 0-3.2 0z"/>',
  receipt: '<path fill-rule="evenodd" d="M5 3.5A1.5 1.5 0 0 1 6.5 2h11A1.5 1.5 0 0 1 19 3.5v17.6l-2.3-1.5-2.4 1.5-2.3-1.5-2.3 1.5-2.4-1.5L5 21.1zM8.5 6.5v1.7h7V6.5zM8.5 10.2v1.7h7v-1.7zM8.5 13.9v1.7H13v-1.7z"/>',

  /* --- kategorie --- */
  cart: '<path d="M2.5 4a1 1 0 0 1 1-1h1.3a1.5 1.5 0 0 1 1.46 1.15L6.5 5.5h13.2a1 1 0 0 1 .97 1.24l-1.6 6.5a2 2 0 0 1-1.94 1.56H8.4l.3 1.2h9.3a1 1 0 0 1 0 2H8.3a1.5 1.5 0 0 1-1.46-1.15L4.4 5h-.9a1 1 0 0 1-1-1z"/><circle cx="9" cy="20.2" r="1.6"/><circle cx="17" cy="20.2" r="1.6"/>',
  tool: '<path fill-rule="evenodd" d="M20.6 6.3a.6.6 0 0 0-1-.25l-2.3 2.3-2-.45-.45-2 2.3-2.3a.6.6 0 0 0-.25-1A5 5 0 0 0 10.6 9.2L3.9 15.9a2.2 2.2 0 1 0 3.1 3.1l6.7-6.7a5 5 0 0 0 6.9-6zM4.9 17.45a.8.8 0 1 0 1.6 0 .8.8 0 1 0-1.6 0z"/>',
  headphones: '<path d="M12 3.5A8.5 8.5 0 0 0 3.5 12v2.2h2V12a6.5 6.5 0 0 1 13 0v2.2h2V12A8.5 8.5 0 0 0 12 3.5z"/><rect x="3.5" y="13" width="5" height="7.5" rx="2"/><rect x="15.5" y="13" width="5" height="7.5" rx="2"/>',
  suitcase: '<path fill-rule="evenodd" d="M5.5 7h13A2.5 2.5 0 0 1 21 9.5v8a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5v-8A2.5 2.5 0 0 1 5.5 7zM7.6 7v13h1.3V7zM15.1 7v13h1.3V7z"/><path d="M8.5 7V5.5a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2V7h-2V5.5h-3V7z"/>',
  pin: '<path fill-rule="evenodd" d="M12 2.5a7 7 0 0 0-7 7c0 5 7 12 7 12s7-7 7-12a7 7 0 0 0-7-7zM9.3 9.5a2.7 2.7 0 1 0 5.4 0 2.7 2.7 0 1 0-5.4 0z"/>',
  home: '<path d="M11.3 3.3a1 1 0 0 1 1.4 0l8 7.4a.9.9 0 0 1-.6 1.6H19V19a2 2 0 0 1-2 2h-2.5v-5a1 1 0 0 0-1-1h-3a1 1 0 0 0-1 1v5H7a2 2 0 0 1-2-2v-6.7H3.9a.9.9 0 0 1-.6-1.6z"/>',
  briefcase: '<path d="M9 6V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v1h-1.8v-.9a.3.3 0 0 0-.3-.3h-1.8a.3.3 0 0 0-.3.3V6z"/><path d="M5 6.5h14A2.5 2.5 0 0 1 21.5 9v3h-19V9A2.5 2.5 0 0 1 5 6.5zM2.5 13.5h8v1a1 1 0 0 0 1 1h1a1 1 0 0 0 1-1v-1h8V18a2.5 2.5 0 0 1-2.5 2.5H5A2.5 2.5 0 0 1 2.5 18z"/>',
  heart: '<path d="M12 20.5c-.3 0-.6-.1-.8-.3C8 17.6 2.5 13.4 2.5 8.6a4.9 4.9 0 0 1 4.9-4.9c1.9 0 3.5 1 4.6 2.6 1.1-1.6 2.7-2.6 4.6-2.6a4.9 4.9 0 0 1 4.9 4.9c0 4.8-5.5 9-8.7 11.6-.2.2-.5.3-.8.3z"/>',
  dumbbell: '<rect x="1.5" y="9.5" width="2.5" height="5" rx="1"/><rect x="4.5" y="6.5" width="3.5" height="11" rx="1.3"/><rect x="8" y="11" width="8" height="2"/><rect x="16" y="6.5" width="3.5" height="11" rx="1.3"/><rect x="20" y="9.5" width="2.5" height="5" rx="1"/>',
  coffee: '<path fill-rule="evenodd" d="M4 7h12.5v5.5A5.5 5.5 0 0 1 11 18H9.5A5.5 5.5 0 0 1 4 12.5zM16.5 8.5h1.3a3 3 0 0 1 0 6h-1.6c.2-.6.3-1.3.3-2h1.3a1 1 0 0 0 0-2h-1.3z"/><path d="M3.5 19.5h13a1 1 0 0 1 0 2h-13a1 1 0 0 1 0-2z"/>',
  music: '<path d="M19.5 3.6V15a3 3 0 1 1-2-2.83V7.4L10 9.1V17a3 3 0 1 1-2-2.83V5.9a1 1 0 0 1 .78-.98l9.5-2.2a1 1 0 0 1 1.22.88z"/>',
  mountain: '<path d="M8.6 6.6a.7.7 0 0 1 1.2 0l4.6 7.6 1.6-2.6a.7.7 0 0 1 1.2 0l4.6 7.6a.8.8 0 0 1-.7 1.3H3.3a.8.8 0 0 1-.7-1.2z"/><circle cx="17.2" cy="5.3" r="2"/>',
  gift: '<path d="M4.5 7H11v4H4a1 1 0 0 1-1-1V8.5A1.5 1.5 0 0 1 4.5 7zM13 7h6.5A1.5 1.5 0 0 1 21 8.5V10a1 1 0 0 1-1 1h-7zM4.2 12.3H11V21H6.2a2 2 0 0 1-2-2zM13 12.3h6.8V19a2 2 0 0 1-2 2H13z"/><path d="M12 7c-1-2.6-3.4-4.2-5-3.2-1.5.9-.6 3.2 2 3.2zM12 7c1-2.6 3.4-4.2 5-3.2 1.5.9.6 3.2-2 3.2z"/>',
  food: '<path d="M5 2.8a.8.8 0 0 1 1.6 0v4.7h1V2.8a.8.8 0 0 1 1.6 0v4.7h1V2.8a.8.8 0 0 1 1.6 0V8a3 3 0 0 1-2.2 2.9V20a1.3 1.3 0 0 1-2.6 0v-9.1A3 3 0 0 1 5 8z"/><path d="M17.8 2.5c.5 0 .9.4.9.9V20a1.3 1.3 0 0 1-2.6 0v-6h-1.3a.8.8 0 0 1-.8-.8V8.5c0-3.3 2.1-6 3.8-6z"/>',
  star: '<path d="M12 2.8c.3 0 .6.2.7.5l2.3 4.7 5.2.8c.7.1.9.9.4 1.4l-3.7 3.6.9 5.1c.1.7-.6 1.2-1.2.9L12 17.4l-4.6 2.4c-.6.3-1.3-.2-1.2-.9l.9-5.1-3.7-3.6c-.5-.5-.3-1.3.4-1.4l5.2-.8 2.3-4.7c.1-.3.4-.5.7-.5z"/>',
  medical: '<path d="M10 3.5h4a1 1 0 0 1 1 1V9h4.5a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1H15v4.5a1 1 0 0 1-1 1h-4a1 1 0 0 1-1-1V15H4.5a1 1 0 0 1-1-1v-4a1 1 0 0 1 1-1H9V4.5a1 1 0 0 1 1-1z"/>',
};

/* Ikony dostępne do wyboru dla kategorii */
const CATEGORY_ICONS = ['cart', 'tool', 'headphones', 'suitcase', 'pin', 'home', 'briefcase', 'heart',
  'dumbbell', 'coffee', 'music', 'mountain', 'gift', 'food', 'star', 'medical', 'car', 'fuel'];

/* Wstrzyknij sprite z symbolami na początek <body> */
document.body.insertAdjacentHTML('afterbegin',
  `<svg width="0" height="0" style="position:absolute" aria-hidden="true">${Object.entries(ICONS)
    .map(([k, v]) => `<symbol id="i-${k}" viewBox="0 0 24 24" fill="currentColor">${v}</symbol>`).join('')}</svg>`);

function ico(name, cls = 'ic') {
  return `<svg class="${cls}" aria-hidden="true"><use href="#i-${ICONS[name] ? name : 'pin'}"/></svg>`;
}

/* Ilustracje pustych stanów */
const ILLUSTRATIONS = {
  road: `<svg class="illu" viewBox="0 0 200 150" aria-hidden="true">
    <defs>
      <radialGradient id="glowB" cx="50%" cy="45%" r="55%"><stop offset="0" stop-color="#0a84ff" stop-opacity=".35"/><stop offset="1" stop-color="#0a84ff" stop-opacity="0"/></radialGradient>
      <linearGradient id="roadG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2c2c2e"/><stop offset="1" stop-color="#3a3a3c"/></linearGradient>
      <linearGradient id="carG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#409cff"/><stop offset="1" stop-color="#0a6cdf"/></linearGradient>
    </defs>
    <circle cx="100" cy="68" r="70" fill="url(#glowB)"/>
    <path d="M86 30h28l46 112H40z" fill="url(#roadG)"/>
    <path d="M100 36v10M100 56v14M100 82v18M100 112v22" stroke="#ffd60a" stroke-width="3" stroke-linecap="round"/>
    <g transform="translate(62 70)">
      <ellipse cx="38" cy="50" rx="36" ry="5" fill="#000" opacity=".45"/>
      <path d="M8 34l6-16a8 8 0 0 1 7.5-5.2h33A8 8 0 0 1 62 18l6 16v12a3 3 0 0 1-3 3H11a3 3 0 0 1-3-3z" fill="url(#carG)"/>
      <path d="M17 31l4.5-12a4 4 0 0 1 3.7-2.6h25.6a4 4 0 0 1 3.7 2.6L59 31z" fill="#0b2a4d" opacity=".85"/>
      <circle cx="18" cy="39" r="3.2" fill="#fff"/><circle cx="58" cy="39" r="3.2" fill="#fff"/>
      <rect x="11" y="47" width="9" height="7" rx="2" fill="#1c1c1e"/><rect x="56" y="47" width="9" height="7" rx="2" fill="#1c1c1e"/>
    </g>
    <circle cx="40" cy="40" r="2" fill="#64d2ff" opacity=".7"/><circle cx="160" cy="30" r="1.6" fill="#bf5af2" opacity=".8"/><circle cx="170" cy="70" r="2.2" fill="#ff9f0a" opacity=".6"/>
  </svg>`,
  pump: `<svg class="illu" viewBox="0 0 200 150" aria-hidden="true">
    <defs>
      <radialGradient id="glowG" cx="50%" cy="45%" r="55%"><stop offset="0" stop-color="#30d158" stop-opacity=".3"/><stop offset="1" stop-color="#30d158" stop-opacity="0"/></radialGradient>
      <linearGradient id="pumpG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3ee06a"/><stop offset="1" stop-color="#1fa846"/></linearGradient>
      <linearGradient id="dropG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd60a"/><stop offset="1" stop-color="#ff9f0a"/></linearGradient>
    </defs>
    <circle cx="100" cy="70" r="70" fill="url(#glowG)"/>
    <ellipse cx="96" cy="136" rx="46" ry="5" fill="#000" opacity=".45"/>
    <rect x="62" y="28" width="56" height="106" rx="10" fill="url(#pumpG)"/>
    <rect x="71" y="38" width="38" height="26" rx="5" fill="#0d3b1c"/>
    <path d="M77 46h26M77 55h16" stroke="#3ee06a" stroke-width="3" stroke-linecap="round"/>
    <rect x="56" y="126" width="68" height="10" rx="4" fill="#2c2c2e"/>
    <path d="M118 74h8a6 6 0 0 1 6 6v26a5 5 0 0 0 10 0V64l-10-10" fill="none" stroke="#8e8e93" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M155 70c0 0-11 13-11 21a11 11 0 0 0 22 0c0-8-11-21-11-21z" fill="url(#dropG)"/>
    <path d="M150 92a5 5 0 0 0 5 5" stroke="#fff" stroke-width="2.5" fill="none" stroke-linecap="round" opacity=".7"/>
    <circle cx="44" cy="44" r="2" fill="#64d2ff" opacity=".7"/><circle cx="36" cy="96" r="1.6" fill="#ffd60a" opacity=".7"/>
  </svg>`,
};
