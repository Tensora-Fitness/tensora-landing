const paths = {
  arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
  diagonal: '<path d="M6 18 18 6M6 6h12v12"/>',
  down: '<path d="M12 4v16m-6-6 6 6 6-6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  close: '<path d="m6 6 12 12M6 18 18 6"/>',
  moon: '<path d="M20.5 13.5A8.7 8.7 0 0 1 10.5 3a9 9 0 1 0 10 10.5Z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
  pause: '<path d="M8 5v14M16 5v14"/>',
  play: '<path d="m8 5 11 7-11 7Z"/>',
  expand: '<path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  plan: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18m-14 5 3 3 6-5"/>',
  train:
    '<path d="m4 7 3-3m10 16 3-3M7 10l3-3m4 10 3-3M4 4l16 16M2 8l6-6m8 20 6-6"/>',
  history: '<path d="M4 20h17M6 15V9m6 6V4m6 11v-8"/>',
  physique:
    '<circle cx="12" cy="4" r="2"/><path d="m5 9 7-2 7 2m-7-2v7m0 0-4 7m4-7 4 7"/>',
  coach:
    '<rect x="5" y="4" width="14" height="17" rx="2"/><rect x="9" y="2" width="6" height="4" rx="1"/><path d="M9 11h6m-6 4h6"/>',
  dumbbell:
    '<path d="M6.5 6.5v11m11-11v11M3 9v6m18-6v6M6.5 12h11"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5Z"/><path d="m3 13 9 5 9-5"/>',
  repeat: '<path d="M17 2l3 3-3 3"/><path d="M4 11V9a4 4 0 0 1 4-4h12M7 22l-3-3 3-3"/><path d="M20 13v2a4 4 0 0 1-4 4H4"/>',
  ruler: '<path d="m4 15 11-11 5 5L9 20Zm4-4 2 2m2-6 2 2m2-6 2 2"/>',
  camera: '<path d="M8 6 9 3h6l1 3h4v14H4V6Z"/><circle cx="12" cy="12" r="4"/>',
  cloud:
    '<path d="M6 17a5 5 0 0 1-1-10 7 7 0 0 1 13-1 5.5 5.5 0 0 1 0 11m-10-3 3 3 5-6"/>',
  restore: '<path d="M3 10a9 9 0 1 1 1 7M3 4v6h6m3-4v6l4 2"/>',
  scale: '<path d="M3 7h18M12 3v17m-5 0h10M6 7l-4 7h8Zm12 0-4 7h8Z"/>',
  globe:
    '<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',
  copy: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 6 9 7 9-7"/>',
  github:
    '<path d="M9 19c-4 1-4-2-6-2m14 5v-4a4 4 0 0 0-1-3c3-.3 6-1.4 6-6a5 5 0 0 0-1.5-3.5 5 5 0 0 0-.1-3.5S19 1.7 16 3a13 13 0 0 0-7 0C6 1.7 4.6 2 4.6 2a5 5 0 0 0-.1 3.5A5 5 0 0 0 3 9c0 4.6 3 5.7 6 6a4 4 0 0 0-1 3v4"/>',
};

export const icon = (name, className = "") =>
  `<svg class="icon ${className}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || paths.arrow}</svg>`;
