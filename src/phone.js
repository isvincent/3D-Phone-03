import * as THREE from 'three';
import { box, cylinder, line, material, mesh, opening, plate, print, random, ring, roundedShape, solid, texture } from './geometry.js';

const width = 2.26;
const height = 4.55;
const radius = .29;
const shell = material(0x2b3748, .76, .27);
const titanium = material(0x879bab, .82, .27);
const satin = material(0x54687b, .58, .34);
const black = material(0x111821, .2, .43);
const dark = material(0x242c37, .44, .49);
const foil = material(0xa3b0ba, .82, .37);
const copper = material(0xca7e39, .66, .38);
const gold = material(0xe6bc6d, .64, .32);
const glass = material(0x172745, .62, .15, { emissive: 0x0b1a33, emissiveIntensity: .18 });

function screw(parent, x, y, z, scale = 1) {
  cylinder(parent, .044 * scale, .025, foil, x, y, z, 16);
  box(parent, .053 * scale, .009 * scale, .005, black, x, y, z + .015);
  box(parent, .009 * scale, .053 * scale, .005, black, x, y, z + .015);
}

function screenTexture() {
  return texture(512, 1080, (ctx, w, h) => {
    ctx.beginPath();
    ctx.roundRect(0, 0, w, h, 56);
    ctx.clip();
    const background = ctx.createLinearGradient(0, 0, w, h);
    background.addColorStop(0, '#171d33');
    background.addColorStop(.46, '#172a56');
    background.addColorStop(1, '#0a1325');
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, w, h);
    ctx.save();
    ctx.translate(340, 720);
    ctx.rotate(-.86);
    for (let i = 0; i < 12; i++) {
      const y = -210 + 32 * i;
      const fold = ctx.createLinearGradient(0, y, 110, y + 210);
      fold.addColorStop(0, '#182a67');
      fold.addColorStop(.31, i % 2 ? '#435dce' : '#6082ec');
      fold.addColorStop(.39, i % 2 ? '#9ab7ff' : '#7e9bff');
      fold.addColorStop(.52, '#283e91');
      fold.addColorStop(1, '#101a39');
      ctx.fillStyle = fold;
      ctx.beginPath();
      ctx.moveTo(-780, y + 43);
      ctx.bezierCurveTo(-220, y + 216, -155, y - 106, 147, y - 1);
      ctx.bezierCurveTo(250, y + 46, 390, y + 155, 650, y + 36);
      ctx.lineTo(650, y + 215);
      ctx.bezierCurveTo(315, y + 290, 120, y - 6, 44, y + 49);
      ctx.bezierCurveTo(-275, y + 232, -404, y + 188, -780, y + 122);
      ctx.fill();
    }
    ctx.restore();
    ctx.fillStyle = '#f1f5ff';
    ctx.textAlign = 'center';
    ctx.font = '600 24px system-ui';
    ctx.fillText('10月 8日　星期四', w / 2, 160);
    ctx.font = '600 122px system-ui';
    ctx.fillText('09:41', w / 2, 287);
    ctx.beginPath();
    ctx.roundRect(w / 2 - 63, 20, 126, 29, 15);
    ctx.fillStyle = '#090e18';
    ctx.fill();
    ctx.beginPath();
    ctx.roundRect(w / 2 - 65, h - 24, 130, 5, 3);
    ctx.fillStyle = '#edf1ff';
    ctx.fill();
  });
}

function display(parent) {
  plate(parent, width, height, .078, radius, shell, 0, 0, 0, .02);
  plate(parent, width - .038, height - .037, .027, radius - .026, black, 0, 0, .061, .012);
  const screen = print(parent, width - .13, height - .135, screenTexture(), 0, 0, .092);
  plate(parent, .48, .17, .04, .05, copper, .59, -.88, -.072);
  plate(parent, .34, .08, .04, .024, gold, .62, -.89, -.101);
  return (active, time) => {
    const brightness = active ? .87 + .13 * Math.sin(time * 3.3) : .97;
    screen.material.color.setRGB(brightness, brightness, brightness);
  };
}

function frame(parent) {
  const outer = roundedShape(width + .048, height + .048, radius);
  opening(outer, width - .19, height - .19, radius - .085);
  solid(parent, outer, .23, titanium, 0, 0, 0, .016);
  const liner = roundedShape(width - .115, height - .115, radius - .07);
  opening(liner, width - .32, height - .35, radius - .1);
  solid(parent, liner, .052, dark, 0, 0, -.08, .009);

  const inner = roundedShape(1.95, 4.18, .18);
  opening(inner, 1.76, 2.64, .15, -.015, -.22);
  opening(inner, .63, .6, .08, -.52, 1.54);
  opening(inner, .64, .44, .07, .49, 1.76);
  opening(inner, .89, .22, .06, .33, -1.83);
  solid(parent, inner, .038, satin, 0, 0, -.005, .012);
  for (const x of [-.97, .97]) {
    for (const y of [-1.94, -1.58, -.9, .42, 1.08, 1.95]) screw(parent, x, y, .041, .83);
    for (const y of [-1.44, 1.4]) box(parent, .099, .054, .242, black, x * 1.14, y, 0);
  }
  const power = plate(parent, .080, .53, .119, .039, titanium, 1.175, .86, 0);
  plate(parent, .075, .33, .106, .034, titanium, -1.175, .99, -.001);
  plate(parent, .075, .33, .106, .034, titanium, -1.175, .54, -.001);
  const port = plate(parent, .41, .158, .037, .066, black, 0, -2.304, 0);
  port.rotation.x = Math.PI / 2;
  for (const direction of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      const hole = cylinder(parent, .026, .018, black, direction * (.34 + i * .105), -2.312, 0, 12);
      hole.rotation.set(0, 0, 0);
    }
  }
  return (active, time) => {
    power.position.x = 1.175 - (active ? .054 * Math.pow(Math.max(0, Math.sin(time * 3.6)), 7) : 0);
  };
}

function circuitBoard(parent) {
  const pcb = material(0x244950, .43, .62);
  const solder = material(0x9eab95, .61, .57);
  const boardShape = new THREE.Shape().moveTo(-.95, -.36).lineTo(-.45, -.36).lineTo(-.45, -.54)
    .lineTo(.62, -.54).lineTo(.91, -.27).lineTo(.91, .43).lineTo(.69, .64)
    .lineTo(-.18, .64).lineTo(-.18, .36).lineTo(-.95, .36).closePath();
  opening(boardShape, .15, .135, .055, -.78, -.17);
  solid(parent, boardShape, .073, pcb, 0, 0, 0, .012);
  const traceTexture = texture(640, 400, (ctx, w, h) => {
    const rng = random(77);
    for (let i = 0; i < 110; i++) {
      const x = rng() * w;
      const y = rng() * h;
      ctx.strokeStyle = i % 3 ? '#b2a46870' : '#83bdad80';
      ctx.lineWidth = i % 6 ? 1.3 : 2.4;
      ctx.beginPath();
      ctx.moveTo(x, y);
      const shift = x > w / 2 ? -1 : 1;
      ctx.lineTo(x + shift * 20, y);
      ctx.lineTo(x + shift * 44, y - 24);
      ctx.lineTo(x + shift * 64, y - 24);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, y, 2, 0, Math.PI * 2);
      ctx.stroke();
    }
  });
  const traces = new THREE.ShapeGeometry(boardShape);
  const uv = traces.getAttribute('uv');
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) + .96) / 1.88, (uv.getY(i) + .56) / 1.23);
  mesh(parent, traces, new THREE.MeshBasicMaterial({ map: traceTexture, transparent: true, depthWrite: false }), 0, 0, .052);
  const chips = [
    [-.61, .13, .35, .26], [-.18, .10, .275, .27], [.32, .12, .55, .49],
    [.69, .34, .18, .2], [.64, -.18, .24, .16], [.025, -.35, .38, .16], [.33, .51, .43, .125],
  ];
  for (const [x, y, w, h] of chips) {
    plate(parent, w, h, .052, .035, foil, x, y, .064);
    plate(parent, w * .88, h * .84, .026, .025, dark, x, y, .103);
    for (let i = 0; i < Math.round(w * 18); i++) {
      for (const side of [-1, 1]) {
        box(parent, .018, .055, .018, solder, x - w * .42 + i * .047, y + side * h * .5, .065);
      }
    }
  }
  const label = texture(180, 130, ctx => {
    ctx.fillStyle = '#e7f0f6';
    ctx.font = 'bold 34px monospace';
    ctx.fillText('S–01', 38, 49);
    ctx.fillStyle = '#a9c1d0';
    ctx.font = '14px monospace';
    ctx.fillText('SYSTEM CHIP', 38, 73);
    ctx.fillRect(40, 91, 73, 2);
  });
  print(parent, .51, .43, label, .32, .12, .132);
  const rng = random(452);
  for (let i = 0; i < 34; i++) {
    const x = -.2 + rng() * .71;
    const y = i % 2 ? .40 + rng() * .055 : -.30 + rng() * .10;
    box(parent, .019 + rng() * .027, .026, .024, i % 3 ? solder : gold, x, y, .07);
  }
  for (const [x, y] of [[-.82, .24], [.74, .49], [.69, -.32]]) screw(parent, x, y, .055, .76);
  const diode = material(0x8dcddb, .18, .46, { emissive: 0x4dffee, emissiveIntensity: .05 });
  for (let i = 0; i < 4; i++) box(parent, .032, .036, .018, diode, -.48 + i * .082, -.24, .07);
  return (active, time) => { diode.emissiveIntensity = active ? .65 + Math.sin(time * 13) * .56 : .05; };
}

function cameras(parent) {
  plate(parent, 1.11, 1.11, .17, .19, foil, 0, 0, 0);
  plate(parent, 1.05, 1.05, .085, .16, black, 0, 0, .115);
  const placements = [[-.23, .23, .208], [.22, -.13, .214], [-.23, -.26, .158]];
  const optics = placements.map(([x, y, r]) => {
    cylinder(parent, r * 1.13, .11, shell, x, y, .18);
    ring(parent, r, .019, titanium, x, y, .24);
    const lens = new THREE.Group();
    lens.position.set(x, y, .242);
    parent.add(lens);
    const lensGlass = material(0x142746, .79, .12, { emissive: 0x0a3185, emissiveIntensity: .19 });
    cylinder(lens, r * .87, .065, lensGlass, 0, 0, 0);
    ring(lens, r * .67, .008, material(0x405879, .62, .2), 0, 0, .034);
    cylinder(lens, r * .39, .014, glass, 0, 0, .038);
    const highlight = mesh(lens, new THREE.SphereGeometry(r * .24, 12, 8), material(0x7392d2, .43, .21), -r * .30, r * .33, .037);
    highlight.scale.set(1.3, .58, .22);
    return lens;
  });
  cylinder(parent, .09, .028, gold, .278, .29, .18);
  cylinder(parent, .053, .04, foil, .27, -.395, .18);
  plate(parent, .38, .20, .025, .04, copper, .57, -.4, -.02);
  plate(parent, .18, .115, .028, .025, gold, .76, -.4, -.01);
  return (active, time) => {
    optics.forEach((lens, index) => { lens.position.z = .24 + (active ? .065 * Math.sin(time * 4 + index * .7) : 0); });
  };
}

function battery(parent) {
  plate(parent, 1.69, 2.54, .148, .12, satin, 0, 0, 0, .045);
  plate(parent, 1.63, 2.48, .025, .1, foil, 0, 0, .091, .014);
  plate(parent, 1.69, .19, .065, .029, dark, 0, 1.183, .072);
  plate(parent, 1.68, .106, .046, .029, dark, 0, -1.215, .072);
  plate(parent, .27, .15, .03, .04, copper, .49, 1.31, .035);
  for (let i = 0; i < 4; i++) box(parent, .032, .075, .017, gold, .42 + .043 * i, 1.363, .059);
  const wrap = texture(420, 640, (ctx, w, h) => {
    ctx.beginPath();
    ctx.roundRect(0, 0, w, h, 22);
    ctx.clip();
    const g = ctx.createLinearGradient(0, 5, w, h);
    g.addColorStop(0, '#646f7a');
    g.addColorStop(.25, '#3b444d');
    g.addColorStop(.7, '#272f39');
    g.addColorStop(1, '#39434e');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    const rng = random(23);
    for (let i = 0; i < 630; i++) {
      ctx.fillStyle = i % 2 ? '#fff1' : '#0001';
      ctx.fillRect(rng() * w, rng() * h, rng() * 28, 1);
    }
    ctx.fillStyle = '#eff4f8';
    ctx.font = '700 26px monospace';
    ctx.fillText('TEARDOWN LAB', 35, 72);
    ctx.font = '15px monospace';
    ctx.fillText('RECHARGEABLE Li-ION POLYMER', 35, 104);
    ctx.font = 'bold 50px monospace';
    ctx.fillText('4 500', 35, 192);
    ctx.font = '19px monospace';
    ctx.fillText('mAh  /  3.85 V', 37, 226);
    ctx.strokeStyle = '#c1ccdb9c';
    ctx.lineWidth = 2;
    ctx.strokeRect(38, 277, 343, 130);
    ctx.fillStyle = '#dfe6f0';
    ctx.font = '16px monospace';
    ctx.fillText('MODEL          S-01', 54, 308);
    ctx.fillText('TYP. ENERGY    17.3 Wh', 54, 342);
    ctx.fillText('Li-ION         DEMO UNIT', 54, 376);
    ctx.fillStyle = '#bbc5d1';
    ctx.font = '16px monospace';
    ctx.fillText('BATTERY PACK  /  05', 36, 474);
    for (let i = 0; i < 35; i++) ctx.fillRect(40 + i * 6, 517, 1 + i % 4, 39);
  });
  print(parent, 1.56, 2.33, wrap, 0, 0, .121);
  const cells = Array.from({ length: 5 }, (_, i) => box(parent, .155, .025, .012,
    material(0x55708b, .3, .54, { emissive: 0x59d5ff, emissiveIntensity: .015 }), -.55 + i * .18, -1.05, .133));
  return (active, time) => {
    cells.forEach((cell, i) => { cell.material.emissiveIntensity = active ? .26 + .79 * Math.max(0, Math.sin(time * 5 - i * .8)) : .015; });
  };
}

function speaker(parent) {
  plate(parent, 1.92, .49, .143, .12, black, 0, 0, 0, .023);
  plate(parent, 1.03, .37, .052, .10, satin, -.33, 0, .092);
  plate(parent, .88, .254, .025, .092, dark, -.33, 0, .127);
  const diaphragm = plate(parent, .70, .168, .033, .079, foil, -.33, 0, .15);
  plate(parent, .45, .25, .088, .053, material(0x284b47, .44, .52), .58, -.012, .085);
  plate(parent, .27, .14, .07, .033, foil, .58, -.015, .149);
  plate(parent, .18, .083, .034, .035, black, .58, -.015, .194);
  for (let i = 0; i < 5; i++) box(parent, .026, .11, .025, gold, .34 + .085 * i, .145, .102);
  screw(parent, -.867, .05, .083);
  screw(parent, .849, .051, .083);
  return (active, time) => {
    diaphragm.position.z = .15 + (active ? .036 * Math.sin(time * 38) : 0);
  };
}

function rearCover(parent) {
  const shape = roundedShape(width, height, radius);
  opening(shape, 1.12, 1.12, .2, -.48, 1.47);
  solid(parent, shape, .111, shell, 0, 0, 0, .027);
  const liner = roundedShape(width - .105, height - .106, radius - .05);
  opening(liner, 1.12, 1.12, .19, -.48, 1.47);
  solid(parent, liner, .023, satin, 0, 0, .069, .015);
  const cameraRim = roundedShape(1.31, 1.31, .23);
  opening(cameraRim, 1.14, 1.14, .19);
  solid(parent, cameraRim, .109, titanium, -.48, 1.47, -.047, .012);
  plate(parent, 1.75, 2.68, .018, .135, dark, .01, -.55, .083);
  plate(parent, 1.55, .26, .014, .063, black, .01, -1.87, .103);
  cylinder(parent, .668, .04, black, 0, -.24, .106, 64);
  const coil = material(0xa46b3c, .77, .43, { emissive: 0x529dff, emissiveIntensity: .015 });
  for (let i = 0; i < 11; i++) ring(parent, .37 + i * .026, .008, coil, 0, -.24, .132);
  cylinder(parent, .324, .014, dark, 0, -.24, .133, 48);
  plate(parent, .12, .68, .025, .025, copper, .16, -1.1, .12);
  for (const y of [-1.68, .57]) {
    for (const x of [-.82, .82]) plate(parent, .13, .33, .02, .03, foil, x, y, .102);
  }
  const mark = texture(300, 94, ctx => {
    ctx.fillStyle = '#c0ccd9';
    ctx.fillRect(62, 49, 176, 1);
    ctx.font = 'bold 22px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('S–01 / REAR', 150, 38);
  });
  print(parent, 1.1, .3, mark, 0, -1.61, .112);
  const outside = roundedShape(width - .07, height - .07, radius - .027);
  opening(outside, 1.17, 1.17, .2, -.48, 1.47);
  solid(parent, outside, .02, material(0x7690a3, .67, .25), 0, 0, -.068, .016);
  return (active, time) => { coil.emissiveIntensity = active ? .38 + .31 * Math.sin(time * 6) : .015; };
}

const componentLayout = [
  { make: display, z: .31, open: [.03, .03, 6.16], marker: [-.045, 2.48, .13] },
  { make: frame, z: .12, open: [.02, 0, 3.40], marker: [.05, 2.52, .03] },
  { make: circuitBoard, base: [.12, 1.37, -.046], open: [-.12, 1.25, 1.02], marker: [-.45, .85, .10] },
  { make: cameras, base: [-.48, 1.47, -.16], open: [-.19, 1.49, -1.92], marker: [.12, .82, .20], reverse: true },
  { make: battery, base: [0, -.24, -.059], open: [.15, -.51, -.44], marker: [-.17, -1.45, .12] },
  { make: speaker, base: [0, -1.85, -.066], open: [.11, -1.69, -3.00], marker: [.31, -.42, .17] },
  { make: rearCover, z: -.307, open: [0, 0, -5.72], marker: [.02, 2.56, .05] },
];

export function createPhone(parent) {
  const assembly = new THREE.Group();
  parent.add(assembly);
  const guides = new THREE.Group();
  assembly.add(guides);
  for (const x of [-.89, .89]) {
    for (const y of [-1.99, 1.99]) line(guides, [[x, y, -5.58], [x, y, 6.11]], 0x7f95b2,
      { transparent: true, opacity: .53, dashSize: .095, gapSize: .12 });
  }
  const parts = componentLayout.map(({ make, z, open, base = [0, 0, z], marker, reverse }, index) => {
    const group = new THREE.Group();
    group.userData.part = index;
    assembly.add(group);
    const animate = make(group);
    const anchor = new THREE.Object3D();
    anchor.position.set(...marker);
    group.add(anchor);
    const body = group.children.find(child => child.isMesh);
    const highlight = new THREE.LineSegments(new THREE.EdgesGeometry(body.geometry, 28),
      new THREE.LineBasicMaterial({ color: 0x2f72fd, transparent: true, opacity: .75, depthWrite: false }));
    body.add(highlight);
    highlight.visible = false;
    return { group, anchor, animate, highlight, reverse, base: new THREE.Vector3(...base), open: new THREE.Vector3(...open) };
  });
  return {
    assembly, parts, guides,
    spread(amount) {
      for (const part of parts) {
        part.group.position.lerpVectors(part.base, part.open, amount);
        if (part.reverse) part.group.rotation.y = Math.PI * (1 - Math.min(1, amount * 2.1));
      }
      guides.visible = amount > .83;
    },
  };
}
