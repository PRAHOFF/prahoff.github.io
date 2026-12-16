const shapes = {
  diagonal: '<path d="M5 19 19 5M6 5h13v13"/>',
  down: '<path d="M12 3v18M4 13l8 8 8-8"/>',
  arrow: '<path d="M3 12h18M13 4l8 8-8 8"/>',
  back: '<path d="M21 12H3m8-8-8 8 8 8"/>',
  right: '<path d="m9 6 6 6-6 6"/>',
  close: '<path d="m5 5 14 14M5 19 19 5"/>',
  menu: '<path d="M3 8h18M3 16h18"/>',
  plus: '<path d="M3 12h18M12 3v18"/>',
  check: '<path d="m4 12 5 5L20 6"/>',
  play: '<path d="M7 4.8a1 1 0 0 1 1.5-.9l12 7.2a1 1 0 0 1 0 1.8l-12 7.2a1 1 0 0 1-1.5-.9z" fill="currentColor" stroke="none"/>',
  inbox: '<path d="m2 13 3.1-8a1.6 1.6 0 0 1 1.5-1h10.8a1.6 1.6 0 0 1 1.5 1l3.1 8v5a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2z"/><path d="M2 13h5l2 3h6l2-3h5"/>',
  search: '<circle cx="10.5" cy="10.5" r="7.6"/><path d="m16 16 5.5 5.5"/>',
  chart: '<path d="M12 2a10 10 0 1 0 10 10" stroke-dasharray="5 3" transform="rotate(-90 12 12)"/><path d="M12 2a10 10 0 0 1 10 10" transform="rotate(-90 12 12)"/><path d="m8 12 2.7 2.7L16 9"/>',
  users: '<circle cx="9" cy="7.5" r="4"/><path d="M2 21v-2a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v2M16 4a4 4 0 0 1 0 7.2M18 14a5 5 0 0 1 4 5v2"/>',
  sliders: '<path d="M3 7h4m4 0h10M3 17h10m4 0h4"/><circle cx="9" cy="7" r="2.3"/><circle cx="15" cy="17" r="2.3"/>',
  reset: '<path d="M3 11a9 9 0 1 1 2 7M3 4v7h7"/>',
  pointer: '<path d="m6 5 15 6-7 3-3 7z" fill="currentColor" fill-opacity=".1"/><path d="M3 3 2 2M9 2l.5-1M2 9l-1 .5"/>',
  lock: '<rect x="4" y="10" width="16" height="12" rx="3"/><path d="M7 10V7a5 5 0 0 1 10 0v3M12 15v2"/>',
  vector: '<path fill="currentColor" stroke="none" d="m1 5 7 15h4L6 5zm9 0 4.3 10L22 5z"/>',
  form: '<g fill="currentColor" stroke="none"><circle cx="8" cy="8" r="5"/><circle cx="17" cy="8" r="5"/><circle cx="8" cy="17" r="5"/><path d="M12 12h10v10H12z"/></g>',
  north: '<path fill="currentColor" stroke="none" d="M1 19 11 2l4 7-6 10zm11 0 5-8 5 8z"/>',
  orbit: '<ellipse cx="12" cy="12" rx="11" ry="5" transform="rotate(-37 12 12)"/><circle cx="12" cy="12" r="7"/>'
};
export function icon(name, size=20) {
  if (!shapes[name]) throw new Error('Unknown icon ' + name);
  return `<svg width="${size}" height="${size}" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${shapes[name]}</svg>`;
}
