// card-and-enemy-art-svg.js — original inline-SVG art: the cartographer,
// reef beasts, elites and the Admiral, plus card icon medallions. No images.

const eye = (x, y, r = 5) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#10222e"/><circle cx="${x + r * 0.35}" cy="${y - r * 0.35}" r="${r * 0.38}" fill="#fff"/>`;
const bubbles = '<circle cx="28" cy="34" r="5" fill="#bfefff" opacity=".55"/><circle cx="172" cy="26" r="7" fill="#bfefff" opacity=".4"/><circle cx="158" cy="52" r="4" fill="#bfefff" opacity=".5"/>';

const ART = {
  crab: `<ellipse cx="100" cy="96" rx="56" ry="36" fill="#ff6b4a"/><ellipse cx="100" cy="84" rx="44" ry="26" fill="#ff8c66"/>
    <circle cx="34" cy="62" r="24" fill="#ff6b4a"/><circle cx="166" cy="62" r="24" fill="#ff6b4a"/>
    <path d="M34 44 L52 62 L30 66Z" fill="#ffd9c9"/><path d="M166 44 L148 62 L170 66Z" fill="#ffd9c9"/>
    <path d="M52 122 l-22 18 M70 130 l-14 20 M148 122 l22 18 M130 130 l14 20" stroke="#d94f30" stroke-width="8" stroke-linecap="round"/>
    <path d="M84 66 v-16 M116 66 v-16" stroke="#d94f30" stroke-width="6" stroke-linecap="round"/>${eye(84, 46, 7)}${eye(116, 46, 7)}
    <path d="M84 104 q16 10 32 0" stroke="#7a2410" stroke-width="5" fill="none" stroke-linecap="round"/>`,
  eel: `<path d="M30 120 Q70 40 120 78 Q160 108 176 52" stroke="#2ec4b6" stroke-width="30" fill="none" stroke-linecap="round"/>
    <path d="M30 120 Q70 40 120 78 Q160 108 176 52" stroke="#7be3d8" stroke-width="12" fill="none" stroke-linecap="round" opacity=".7"/>
    <circle cx="178" cy="46" r="17" fill="#ffe66d"/><circle cx="178" cy="46" r="26" fill="#ffe66d" opacity=".25"/>
    ${eye(158, 62, 6)}<path d="M150 84 l8 8 M162 80 l8 8" stroke="#e8fbf8" stroke-width="4" stroke-linecap="round"/>`,
  brute: `<rect x="58" y="46" width="84" height="88" rx="26" fill="#7d8597"/><rect x="58" y="46" width="84" height="34" rx="17" fill="#9aa5b1"/>
    <circle cx="72" cy="70" r="9" fill="#e8e3d5"/><circle cx="128" cy="62" r="7" fill="#e8e3d5"/><circle cx="118" cy="118" r="10" fill="#e8e3d5"/>
    <rect x="30" y="78" width="30" height="58" rx="14" fill="#6b7280"/><rect x="140" y="78" width="30" height="58" rx="14" fill="#6b7280"/>
    ${eye(84, 92, 7)}${eye(116, 92, 7)}<path d="M82 118 h36" stroke="#2b2f36" stroke-width="6" stroke-linecap="round"/>
    <path d="M78 46 q22 -20 44 0" stroke="#57cc99" stroke-width="8" fill="none" stroke-linecap="round"/>`,
  siren: `<path d="M100 22 q34 26 26 62 q-4 22 -26 30 q-22 -8 -26 -30 q-8 -36 26 -62Z" fill="#c77dff"/>
    <circle cx="100" cy="58" r="24" fill="#ffd6e0"/><path d="M74 52 q4 -34 26 -36 q22 2 26 36 q-12 -16 -26 -16 q-14 0 -26 16Z" fill="#7b2cbf"/>
    ${eye(91, 58, 4)}${eye(109, 58, 4)}<ellipse cx="100" cy="72" rx="6" ry="8" fill="#9d4edd"/>
    <path d="M82 108 q-26 22 -8 40 q16 -14 26 -8 q10 -6 26 8 q18 -18 -8 -40 q-18 10 -36 0Z" fill="#48cae4"/>
    <path d="M64 84 q-20 8 -24 28 M136 84 q20 8 24 28" stroke="#ffd6e0" stroke-width="10" fill="none" stroke-linecap="round"/>`,
  shark: `<path d="M18 92 Q80 40 150 66 L186 44 L172 86 L188 122 L148 106 Q80 136 18 92Z" fill="#5e8fb8"/>
    <path d="M30 100 Q90 76 150 96 Q90 126 30 100Z" fill="#dceefb"/>
    <path d="M96 56 L116 24 L128 60Z" fill="#4a759c"/>${eye(56, 82, 6)}
    <path d="M34 98 l8 10 l8 -9 l8 10 l8 -9" stroke="#fff" stroke-width="4" fill="none"/>`,
  octopus: `<path d="M52 96 a48 52 0 0 1 96 0Z" fill="#ef476f"/><circle cx="78" cy="58" r="8" fill="#ff8fab"/><circle cx="118" cy="48" r="6" fill="#ff8fab"/>
    <path d="M58 96 q-14 34 6 44 M84 100 q-6 34 12 42 M112 100 q6 34 -8 42 M140 96 q16 32 -4 44" stroke="#ef476f" stroke-width="15" fill="none" stroke-linecap="round"/>
    ${eye(84, 84, 7)}${eye(116, 84, 7)}<ellipse cx="100" cy="102" rx="9" ry="6" fill="#8f1d3d"/>`,
  hermit: `<path d="M44 118 a56 56 0 1 1 96 -34 a40 40 0 1 0 -64 26 a26 26 0 1 1 36 -16" fill="none" stroke="#f4a261" stroke-width="22"/>
    <circle cx="150" cy="106" r="20" fill="#ff8c66"/><path d="M164 92 l22 -16 M168 112 l26 2" stroke="#e76f51" stroke-width="9" stroke-linecap="round"/>
    ${eye(144, 100, 5)}${eye(160, 98, 5)}<rect x="66" y="18" width="16" height="34" fill="#e63946"/><rect x="62" y="12" width="24" height="10" fill="#ffd166"/>`,
  jelly: `<path d="M46 84 a54 54 0 0 1 108 0 q-14 12 -27 0 q-13 12 -27 0 q-14 12 -27 0 q-13 12 -27 0Z" fill="#90e0ef" opacity=".92"/>
    <path d="M62 88 q-8 34 4 52 M88 92 q-4 36 6 50 M114 92 q4 36 -4 50 M138 88 q8 34 -4 52" stroke="#48cae4" stroke-width="7" fill="none" stroke-linecap="round"/>
    ${eye(84, 66, 6)}${eye(116, 66, 6)}<path d="M90 80 q10 7 20 0" stroke="#0077b6" stroke-width="4" fill="none" stroke-linecap="round"/>
    <circle cx="74" cy="44" r="7" fill="#caf0f8"/><circle cx="122" cy="36" r="5" fill="#caf0f8"/>`,
  turtle: `<ellipse cx="102" cy="92" rx="66" ry="42" fill="#2a9d8f"/><path d="M52 92 h100 M78 58 v66 M126 58 v66 M60 70 q42 20 84 0" stroke="#1d6f65" stroke-width="6" fill="none"/>
    <rect x="82" y="30" width="14" height="30" fill="#8d6e63" transform="rotate(-18 89 45)"/><path d="M96 30 l34 12 l-30 10Z" fill="#e9c46a"/>
    <circle cx="172" cy="92" r="17" fill="#57cc99"/>${eye(176, 88, 5)}
    <path d="M52 126 l-20 16 M146 126 l18 16" stroke="#2a9d8f" stroke-width="13" stroke-linecap="round"/>`,
  captain: `<circle cx="100" cy="62" r="30" fill="#e8f4f8" opacity=".95"/>
    <path d="M62 52 q38 -34 76 0 l6 12 q-44 -14 -88 0Z" fill="#12344d"/><circle cx="100" cy="34" r="9" fill="#ffd166"/>
    ${eye(88, 62, 6)}${eye(112, 62, 6)}<path d="M86 84 q14 8 28 0" stroke="#12344d" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M66 96 q34 -12 68 0 l10 52 q-16 -12 -24 0 q-10 -12 -20 0 q-10 -12 -20 0 q-8 -12 -24 0Z" fill="#1d5c7a" opacity=".92"/>
    <path d="M140 104 l34 -30" stroke="#c0c8d0" stroke-width="7" stroke-linecap="round"/>`,
  golem: `<path d="M70 140 L82 52 h36 l12 88Z" fill="#e63946"/><path d="M76 104 h48 M80 76 h40" stroke="#fff" stroke-width="13"/>
    <circle cx="100" cy="38" r="17" fill="#ffd166"/><circle cx="100" cy="38" r="27" fill="#ffd166" opacity=".3"/>
    ${eye(100, 38, 6)}<rect x="34" y="82" width="34" height="56" rx="15" fill="#b23a48"/><rect x="132" y="82" width="34" height="56" rx="15" fill="#b23a48"/>
    <path d="M58 140 h84" stroke="#7f1d2d" stroke-width="10" stroke-linecap="round"/>`,
  kraken: `<path d="M48 92 a52 58 0 0 1 104 0Z" fill="#6a4c93"/><circle cx="76" cy="52" r="9" fill="#9d7bc4"/><circle cx="124" cy="42" r="7" fill="#9d7bc4"/>
    <path d="M40 92 q-24 30 -6 54 M70 102 q-14 36 8 48 M104 104 q0 38 18 46 M136 100 q18 34 2 50 M162 88 q26 26 12 52" stroke="#6a4c93" stroke-width="16" fill="none" stroke-linecap="round"/>
    ${eye(82, 80, 8)}${eye(118, 80, 8)}<path d="M84 102 q16 12 32 0" stroke="#2d1b4e" stroke-width="6" fill="none" stroke-linecap="round"/>`,
  admiral: `<path d="M30 128 Q60 60 100 66 Q140 60 170 128 Q136 108 100 116 Q64 108 30 128Z" fill="#0b3954"/>
    <circle cx="100" cy="70" r="34" fill="#f2e8cf"/>
    <path d="M56 62 q44 -44 88 0 l8 16 q-52 -18 -104 0Z" fill="#081c2c"/>
    <circle cx="100" cy="38" r="12" fill="#ffd166"/><path d="M100 28 v20 M90 38 h20" stroke="#081c2c" stroke-width="4"/>
    ${eye(86, 70, 6)}${eye(114, 70, 6)}
    <path d="M78 92 q22 26 44 0 q-4 30 -22 34 q-18 -4 -22 -34Z" fill="#d9e6ec"/>
    <path d="M44 118 q-26 10 -30 34 M156 118 q26 10 30 34" stroke="#0b3954" stroke-width="17" fill="none" stroke-linecap="round"/>
    <circle cx="70" cy="122" r="8" fill="#ffd166"/><circle cx="130" cy="122" r="8" fill="#ffd166"/>`,
  cartographer: `<circle cx="100" cy="54" r="26" fill="#f2c99a"/>
    <path d="M58 50 q42 -40 84 0 l4 12 q-46 -16 -92 0Z" fill="#0f6f6a"/><circle cx="100" cy="30" r="10" fill="#ffd166"/>
    ${eye(90, 54, 4)}${eye(110, 54, 4)}<path d="M90 68 q10 7 20 0" stroke="#8a5a33" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M64 150 L74 88 q26 -12 52 0 L136 150Z" fill="#12807a"/>
    <path d="M100 84 v66" stroke="#ffd166" stroke-width="5"/>
    <rect x="118" y="104" width="42" height="32" rx="5" fill="#f6e7c1" transform="rotate(10 139 120)"/>
    <path d="M126 116 q14 -8 26 2 M128 128 q12 -6 22 0" stroke="#b08968" stroke-width="3" fill="none"/>
    <circle cx="58" cy="112" r="17" fill="#ffd166"/><path d="M58 100 v24 M46 112 h24 M50 104 l16 16 M66 104 l-16 16" stroke="#8a5a00" stroke-width="3"/>`,
};

export function enemyArtSvg(kind, sizeClass = '') {
  return `<svg class="enemy-art ${sizeClass}" viewBox="0 0 200 160" aria-hidden="true">${bubbles}${ART[kind] || ART.crab}</svg>`;
}

export const CARD_ICONS = {
  compass: '🧭', sail: '⛵', rope: '🪢', needle: '📍', hook: '🪝', wave: '🌊',
  wind: '💨', ink: '🦑', shell: '🐚', kelp: '🌿', bubble: '🫧', ration: '🍞',
  anchor: '⚓', lantern: '🏮', hammer: '🔨', vortex: '🌀', star: '⭐',
  vial: '🧪', cannon: '💣', harpoon: '🔱', horn: '📯', coral: '🪸', gem: '💎',
  bait: '🎣', blade: '🗡', map: '🗺', bell: '🔔',
};

export function cardArtHtml(card) {
  const icon = CARD_ICONS[card.art] || '🃏';
  return `<div class="card-art art-${card.rarity}"><span class="card-icon">${icon}</span>
    <svg class="card-waves" viewBox="0 0 120 34" preserveAspectRatio="none" aria-hidden="true">
    <path d="M0 22 Q15 10 30 22 T60 22 T90 22 T120 22 V34 H0Z" fill="rgba(255,255,255,.28)"/>
    <path d="M0 28 Q15 18 30 28 T60 28 T90 28 T120 28 V34 H0Z" fill="rgba(4,47,66,.35)"/></svg></div>`;
}
