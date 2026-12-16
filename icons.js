'use strict';
/* Własne ikony kategorii (linia 2px, siatka 24×24) i ilustracje pustych ekranów. */

const ICONS = {
  cart: '<path d="M3 4h2.2l2.1 10a1.6 1.6 0 0 0 1.6 1.3h8.3a1.6 1.6 0 0 0 1.5-1.2L20.5 8H6.1"/><circle cx="9.6" cy="19.4" r="1.4"/><circle cx="17" cy="19.4" r="1.4"/>',
  tool: '<path d="M14.7 4.2a4.3 4.3 0 0 0-5.1 5.6l-5.3 5.3a1.9 1.9 0 0 0 2.7 2.7l5.3-5.3a4.3 4.3 0 0 0 5.6-5.1l-2.5 2.5-2.4-.4-.4-2.4z"/>',
  headphones: '<path d="M4 15v-2.5a8 8 0 0 1 16 0V15"/><path d="M4 14.5h2.3a1.7 1.7 0 0 1 1.7 1.7v2.1A1.7 1.7 0 0 1 6.3 20H5.7A1.7 1.7 0 0 1 4 18.3zM20 14.5h-2.3a1.7 1.7 0 0 0-1.7 1.7v2.1a1.7 1.7 0 0 0 1.7 1.7h.6a1.7 1.7 0 0 0 1.7-1.7z"/>',
  suitcase: '<rect x="4" y="7" width="16" height="12.5" rx="2.2"/><path d="M9 7V5.6A1.6 1.6 0 0 1 10.6 4h2.8A1.6 1.6 0 0 1 15 5.6V7M8.5 7v12.5M15.5 7v12.5"/>',
  pin: '<path d="M12 21s-6.5-5.5-6.5-11a6.5 6.5 0 0 1 13 0c0 5.5-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',
  home: '<path d="M4 10.8 12 4l8 6.8v8.4a1.3 1.3 0 0 1-1.3 1.3H15v-5.8H9v5.8H5.3A1.3 1.3 0 0 1 4 19.2z"/>',
  briefcase: '<rect x="3" y="8" width="18" height="11.5" rx="2.2"/><path d="M9 8V6.2A1.7 1.7 0 0 1 10.7 4.5h2.6A1.7 1.7 0 0 1 15 6.2V8M3 13h18M11 13v1.6h2V13"/>',
  heart: '<path d="M12 20s-7.5-4.5-7.5-10.1A4.2 4.2 0 0 1 12 7.4a4.2 4.2 0 0 1 7.5 2.5C19.5 15.5 12 20 12 20z"/>',
  dumbbell: '<path d="M6.5 7v10M17.5 7v10M3.5 9.5v5M20.5 9.5v5M6.5 12h11"/>',
  coffee: '<path d="M5 9.5h11V14a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5zM16 11h1.3a2.5 2.5 0 0 1 0 5H16M8.5 3.5V6M12.5 3.5V6"/>',
  music: '<path d="M9 18V6.2l10-2.2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>',
  mountain: '<path d="M2.5 19.5 9 9l3.4 5.4L15 11l6.5 8.5z"/><circle cx="17.5" cy="5.8" r="1.8"/>',
  gift: '<rect x="4" y="10" width="16" height="10" rx="1.6"/><path d="M3 7.5h18V10H3zM12 7.5V20M12 7.5S10.4 4 8.3 4.6c-1.6.5-.9 2.9 3.7 2.9zM12 7.5s1.6-3.5 3.7-2.9c1.6.5.9 2.9-3.7 2.9z"/>',
  food: '<path d="M6 3v6a2 2 0 0 0 4 0V3M8 3v18M17.5 21V3c-2 1.3-3.2 3.8-3.2 7v3h3.2"/>',
  star: '<path d="m12 3.6 2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.8-5.2 2.8 1-5.8-4.2-4.1 5.8-.8z"/>',
  medical: '<path d="M9.5 4h5v5.5H20v5h-5.5V20h-5v-5.5H4v-5h5.5z"/>',
  car: '<path d="M5 16.5v2a1 1 0 0 0 1 1h1a1 1 0 0 0 1-1v-1.5h8v1.5a1 1 0 0 0 1 1h1a1 1 0 0 0 1-1v-2"/><path d="M3.5 16.5V13a2 2 0 0 1 .6-1.4L6.2 6.3A2 2 0 0 1 8 5h8a2 2 0 0 1 1.8 1.3l2.1 5.3a2 2 0 0 1 .6 1.4v3.5zM4.5 11h15"/><circle cx="7.5" cy="13.8" r=".6"/><circle cx="16.5" cy="13.8" r=".6"/>',
  fuel: '<path d="M5 20.5V5.5A1.5 1.5 0 0 1 6.5 4h6A1.5 1.5 0 0 1 14 5.5v15M3.5 20.5h12M5 10h9M14 12h1.5a1.5 1.5 0 0 1 1.5 1.5v3a1.2 1.2 0 0 0 2.4 0V9l-2.4-2.4"/>',
  price: '<path d="M3.5 12.6V4.8a1.3 1.3 0 0 1 1.3-1.3h7.8l8 8a1.3 1.3 0 0 1 0 1.8l-7.2 7.2a1.3 1.3 0 0 1-1.8 0z"/><circle cx="8.3" cy="8.3" r="1.6"/>',
  receipt: '<path d="M6 3h12v18l-2-1.4-2 1.4-2-1.4-2 1.4-2-1.4L6 21zM9 8h6M9 11.5h6M9 15h4"/>',
};

/* Ikony dostępne do wyboru dla kategorii */
const CATEGORY_ICONS = ['cart', 'tool', 'headphones', 'suitcase', 'pin', 'home', 'briefcase', 'heart',
  'dumbbell', 'coffee', 'music', 'mountain', 'gift', 'food', 'star', 'medical', 'car', 'fuel'];

function ico(name, cls = 'ic') {
  return `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ICONS.pin}</svg>`;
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
