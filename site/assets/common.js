const paths = {
  tune: '<path d="M3 7h4m5 0h9M3 17h10m5 0h3"/><circle cx="9" cy="7" r="2.5"/><circle cx="15" cy="17" r="2.5"/>',
  spark: '<path d="m10 4 2.4 6.6L19 13l-6.6 2.4L10 22l-2.4-6.6L1 13l6.6-2.4ZM19 2v6m-3-3h6"/>',
  headphones: '<path d="M3 14v-2a9 9 0 0 1 18 0v2"/><rect x="3" y="12" width="5" height="9" rx="2"/><rect x="16" y="12" width="5" height="9" rx="2"/>',
  book: '<path d="M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14"/>',
  pencil: '<path d="m4 15 12-12q1-1 2 0l3 3q1 1 0 2L9 20l-6 1zM14 5l5 5M4 15l5 5"/>',
  help: '<circle cx="12" cy="12" r="9.5"/><path d="M9 9a3 3 0 1 1 4 2.8q-1 .4-1 2.2m0 3h.01"/>',
  x: '<path d="m6 6 12 12M6 18 18 6"/>',
  play: '<path fill="currentColor" d="M6 4q0-2 2-1l13 8q1.5 1 0 2L8 21q-2 1-2-1Z" stroke="none"/>',
  stop: '<rect x="5" y="5" width="14" height="14" rx="3" fill="currentColor"/>',
  slow: '<path d="M2 15h15a4 4 0 0 0 5-4 2.5 2.5 0 1 0-5 0v2M3 15a7 7 0 1 1 14 0m-9-5 2 2 2-2M6 15v3h2l1-3m4 0 1 3h2v-3"/>',
  eye: '<path d="M2 12q10-16 20 0-10 16-20 0Z"/><circle cx="12" cy="12" r="3"/>',
  hide: '<path d="M3 3l18 18M5 6.5Q3 8 2 12q5 8 12 7m5-3 3-4Q17 4 10 5m-1 5a3 3 0 0 0 5 5"/>',
  check: '<path d="m4 12 5 5L20 6"/>',
  undo: '<path d="m8 5-5 5 5 5M4 10h10q7 0 7 6t-7 5"/>',
  arrow: '<path d="M3 12h17m-7-7 7 7-7 7"/>',
  sound: '<path d="M3 9h4l5-5v16l-5-5H3Zm13-1a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
  repeat: '<path d="M3 12a9 9 0 1 0 3-7L3 8M3 2v6h6"/>',
  print: '<path d="M6 8V3h12v5M6 17H3V8h18v9h-3M6 14h12v7H6zM17 11h1"/>',
  star: '<path d="m12 2 3.1 6.2L22 9.3l-5 4.9 1.2 6.8-6.2-3.2L5.8 21 7 14.2 2 9.3l6.9-1.1Z" fill="#ffcd51" stroke="#ed9923"/>',
};

export const icon = name => `<svg class="icon" aria-hidden="true" viewBox="0 0 24 24">${paths[name]}</svg>`;
export const $ = selector => document.querySelector(selector);
export const esc = text => String(text).replaceAll('&', '&amp;').replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;').replaceAll('"', '&quot;');

export function announce(message) {
  $('#announcement').textContent = message;
}
