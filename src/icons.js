const paths = {
  layers: '<path d="m12 2 10 5-10 5L2 7l10-5Z"/><path d="m2 12 10 5 10-5M2 17l10 5 10-5"/>',
  volume: '<path d="M3 9v6h4l5 4V5L7 9H3ZM16 9a4 4 0 0 1 0 6m3-9a8 8 0 0 1 0 12"/>',
  volumeOff: '<path d="M3 9v6h4l5 4V5L7 9H3ZM16 10l5 5m0-5-5 5"/>',
  install: '<rect x="4.5" y="3.5" width="15" height="17" rx="2.5"/><path d="M12 7.5v8m-3-3 3 3 3-3"/>',
  user: '<circle cx="12" cy="7.5" r="3.2"/><path d="M5 21v-2.1c0-2.6 2.2-4.5 4.8-4.5h4.4c2.6 0 4.8 1.9 4.8 4.5V21"/>',
  box: '<path d="m12 3 8.5 4.5v9L12 21l-8.5-4.5v-9L12 3Zm0 9v9M3.5 7.5 12 12l8.5-4.5"/>',
  lab: '<path d="M9 3h6m-5 0v7L4.6 18a1.8 1.8 0 0 0 1.5 2.8h11.8a1.8 1.8 0 0 0 1.5-2.8L14 10V3M7 15h10"/>',
  pointer: '<path d="m4 3 7 17 2.3-6.7L20 11 4 3Zm10 11 4.5 4.5"/>',
  crosshair: '<circle cx="12" cy="12" r="7"/><path d="M12 2v6m0 8v6M2 12h6m8 0h6"/>',
  home: '<path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/><circle cx="12" cy="12" r="3"/>',
  plus: '<path d="M5 12h14m-7-7v14"/>',
  minus: '<path d="M5 12h14"/>',
  tags: '<path d="M3 5h10l8 7-8 7H3V5Z"/><circle cx="7.5" cy="12" r="1"/>',
  rotate: '<path d="M19 10a7 7 0 0 0-12-4L4 9m0-5v5h5m-4 5a7 7 0 0 0 12 4l3-3m0 5v-5h-5"/>',
  play: '<path d="M8 5v14l12-7L8 5Z" fill="currentColor" stroke-width="1.1"/>',
  pause: '<path d="M9 5v14m6-14v14" stroke-width="3"/>',
  assemble: '<path d="m12 3 9 4.5-9 4.5-9-4.5L12 3Z"/><path d="m3 12 9 4.5 9-4.5m-18 4.5 9 4.5 9-4.5"/>',
  scan: '<path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5M3 12h18"/>',
  pulse: '<path d="M2 12h4l3-6 4 12 3-6h6"/>',
  arrowRight: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
  close: '<path d="m6 6 12 12M6 18 18 6"/>',
  screen: '<rect x="6" y="2.5" width="12" height="19" rx="2.3"/><path d="M10 18.1h4"/>',
  frame: '<rect x="5" y="2.5" width="14" height="19" rx="2.5"/><path d="M8.5 6h7v12h-7zm10.5 1h2m-2 4h2"/>',
  chip: '<rect x="5" y="5" width="14" height="14" rx="2"/><rect x="9" y="9" width="6" height="6" rx=".5"/><path d="M9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3"/>',
  camera: '<rect x="3" y="5" width="18" height="14" rx="3"/><circle cx="11" cy="12" r="3.3"/><path d="M17 9h.5"/>',
  battery: '<rect x="2.5" y="6.5" width="17" height="11" rx="2"/><path d="M22 10v4m-11-4.5-2 3h4l-2 2"/>',
  speaker: '<rect x="4" y="3" width="16" height="18" rx="2"/><circle cx="12" cy="8" r="1"/><circle cx="12" cy="15" r="3.1"/>',
  coil: '<rect x="5" y="2.5" width="14" height="19" rx="2.5"/><circle cx="12" cy="13" r="3.4"/><path d="M8 6h2m4 0h2m-4 10.6V19"/>',
};

export function icon(name) {
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + paths[name] + '</svg>';
}

export function setIcon(element, name) {
  element.dataset.icon = name;
  element.innerHTML = icon(name);
}
