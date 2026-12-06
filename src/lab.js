import * as THREE from 'three';
import { box, cylinder, line, material, mesh, plate, print, texture } from './geometry.js';

const structure = material(0xb3c0cc, .32, .45);
const silver = material(0x7a8b9e, .54, .42);
const light = material(0xe9eef3, .08, .58);
const table = material(0x34465a, .30, .46);
const navy = material(0x253349, .22, .52);
const whiteLight = material(0xd8eaff, 0, .22, { emissive: 0x94b8f2, emissiveIntensity: 1.5 });
const blueLight = material(0x4b82e8, .10, .32, { emissive: 0x326ef0, emissiveIntensity: .85 });

function bench(parent, x, y, z, w, d) {
  box(parent, w + .08, .15, d + .06, table, x, y, z);
  box(parent, w + .12, .048, d + .072, silver, x, y + .088, z);
  for (const offsetX of [-1, 1]) {
    for (const offsetZ of [-1, 1]) {
      box(parent, .15, y + 4.75, .15, structure, x + offsetX * (w / 2 - .25), (y - 4.75) / 2, z + offsetZ * (d / 2 - .25));
    }
  }
  box(parent, w - .39, .075, d - .23, structure, x, -4.0, z);
}

function instrument(parent, x, y, z, angle, name, variant) {
  const terminal = new THREE.Group();
  parent.add(terminal);
  terminal.position.set(x, y, z);
  terminal.rotation.y = angle;
  plate(terminal, 1.61, .97, .12, .09, navy, 0, .52, 0, .026);
  box(terminal, .16, .53, .16, silver, 0, -.12, -.09);
  box(terminal, .68, .08, .43, table, 0, -.38, -.03);
  const screen = texture(480, 275, (ctx, w, h) => {
    ctx.fillStyle = '#16273c';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#b7cfff';
    ctx.font = '700 20px monospace';
    ctx.fillText(name, 22, 34);
    ctx.strokeStyle = '#7b9ab947';
    ctx.lineWidth = 1;
    for (let i = 0; i < 8; i++) {
      ctx.beginPath();
      ctx.moveTo(27, 65 + i * 23);
      ctx.lineTo(452, 65 + i * 23);
      ctx.stroke();
    }
    ctx.strokeStyle = variant ? '#86e1bb' : '#77a3ff';
    ctx.lineWidth = 3.7;
    ctx.beginPath();
    for (let i = 0; i < 425; i++) {
      const val = variant ? Math.sin(i * .036) * Math.cos(i * .057) : Math.sin(i * .067) * Math.sin(i * .014);
      ctx.lineTo(24 + i, 151 + 53 * val);
    }
    ctx.stroke();
    ctx.fillStyle = '#d7e6ff';
    ctx.font = '15px monospace';
    ctx.fillText(variant ? 'POWER ANALYZER  /  SIM' : 'SIGNAL TRACE  /  SIM', 22, 253);
  });
  print(terminal, 1.46, .836, screen, 0, .53, .089);
  box(terminal, .075, .018, .012, blueLight, .64, .115, .093);
  return terminal;
}

function ellipsoid(parent, surface, x, y, z, sx, sy, sz) {
  const object = mesh(parent, new THREE.SphereGeometry(1, 24, 16), surface, x, y, z);
  object.scale.set(sx, sy, sz);
  return object;
}

function limb(parent, surface, from, to, top, bottom) {
  const start = new THREE.Vector3(...from);
  const end = new THREE.Vector3(...to);
  const center = start.clone().lerp(end, .5);
  const object = mesh(parent, new THREE.CylinderGeometry(top, bottom, start.distanceTo(end), 18), surface, ...center);
  object.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), start.sub(end).normalize());
  return object;
}

function researcher(parent) {
  const person = new THREE.Group();
  parent.add(person);
  person.userData.labAction = 'guide';
  person.position.set(3.85, -4.72, -.16);
  person.rotation.y = .65;
  const skin = material(0xc99070, 0, .67);
  const hair = material(0x29262c, .06, .57);
  const coat = material(0xe6edf5, .02, .68);
  const shirt = material(0x536f9b, .03, .7);
  const trousers = material(0x283951, 0, .76);
  const leather = material(0x202631, .09, .42);
  const mouth = material(0x8d574e, .04, .74);
  for (const side of [-1, 1]) {
    const x = side * .20;
    limb(person, trousers, [x, 1.57, 0], [x * 1.11, .77, .025], .203, .145);
    limb(person, trousers, [x * 1.11, .82, .025], [x * 1.23, .24, -.016], .147, .102);
    ellipsoid(person, leather, x * 1.23, .135, .07, .146, .14, .28);
  }
  ellipsoid(person, trousers, 0, 1.57, 0, .407, .32, .235);
  const torso = mesh(person, new THREE.CylinderGeometry(.47, .39, 1.18, 24), coat, 0, 2.08, 0);
  torso.scale.z = .53;
  ellipsoid(person, coat, 0, 2.57, 0, .52, .224, .244);
  plate(person, .28, .89, .044, .05, shirt, 0, 2.24, .244);
  for (const side of [-1, 1]) {
    const lapel = plate(person, .154, .52, .038, .027, light, side * .153, 2.39, .258);
    lapel.rotation.z = side * -.39;
    box(person, .17, .11, .037, structure, side * .28, 1.91, .21);
  }
  plate(person, .154, .112, .025, .019, navy, .27, 2.47, .222);
  box(person, .116, .020, .017, whiteLight, .27, 2.467, .239);
  limb(person, skin, [0, 2.92, 0], [0, 2.68, 0], .136, .154);
  const head = new THREE.Group();
  head.position.set(0, 3.11, .02);
  person.add(head);
  ellipsoid(head, skin, 0, 0, .02, .265, .349, .227);
  ellipsoid(head, skin, 0, -.136, .10, .214, .206, .155);
  ellipsoid(head, hair, -.01, .167, -.033, .272, .223, .223);
  const sweptHair = ellipsoid(head, hair, -.052, .204, .134, .238, .129, .132);
  sweptHair.rotation.z = -.22;
  ellipsoid(head, skin, 0, -.059, .248, .052, .073, .068);
  ellipsoid(head, mouth, 0, -.173, .251, .082, .012, .009);
  for (const side of [-1, 1]) {
    ellipsoid(head, skin, side * .254, -.051, -.01, .053, .080, .045);
    ellipsoid(head, light, side * .103, .004, .224, .052, .024, .013);
    ellipsoid(head, leather, side * .103, .001, .236, .018, .020, .007);
    const rim = new THREE.TorusGeometry(.065, .007, 8, 28);
    const glasses = mesh(head, rim, navy, side * .102, .006, .251);
    glasses.scale.set(1.20, .73, 1);
    box(head, .085, .015, .014, hair, side * .100, .058, .231);
  }
  box(head, .067, .012, .018, navy, 0, .017, .25);
  const arms = [-1, 1].map(side => {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * .431, 2.54, 0);
    person.add(shoulder);
    ellipsoid(shoulder, coat, 0, 0, 0, .16, .165, .16);
    limb(shoulder, coat, [0, 0, 0], [side * .12, -.52, .01], .147, .115);
    const elbow = new THREE.Group();
    elbow.position.set(side * .12, -.52, .01);
    shoulder.add(elbow);
    ellipsoid(elbow, coat, 0, 0, 0, .115, .12, .115);
    limb(elbow, coat, [0, 0, 0], [0, -.46, .08], .12, .085);
    ellipsoid(elbow, skin, 0, -.54, .1, .078, .132, .06);
    ellipsoid(elbow, skin, -side * .059, -.509, .13, .036, .074, .028);
    return { shoulder, elbow, side };
  });
  const anchor = new THREE.Object3D();
  anchor.position.set(0, 3.74, 0);
  person.add(anchor);
  return {
    person, anchor,
    animate(time, speaking) {
      const motion = Math.sin(time * 2.35);
      head.rotation.y = speaking ? .12 * motion : .04;
      head.rotation.x = speaking ? .09 * Math.sin(time * 3.1) : 0;
      for (const { shoulder, elbow, side } of arms) {
        const wave = speaking && side < 0;
        shoulder.rotation.z = wave ? -.89 + .16 * motion : side * .11;
        shoulder.rotation.x = wave ? -.37 : 0;
        elbow.rotation.x = wave ? -1.84 + .19 * motion : -.16;
        elbow.rotation.z = wave ? -.22 * Math.sin(time * 5) : 0;
      }
    },
  };
}

export function createLab(parent) {
  const room = new THREE.Group();
  parent.add(room);
  room.visible = false;
  box(room, 19, .22, 14.8, material(0xb5c1cc, .1, .67), 0, -4.86, .35);
  box(room, 19, 8.7, .22, light, 0, -.43, -6.96);
  box(room, .19, 8.7, 9.3, light, -9.41, -.43, -2.3);
  box(room, 19, .17, .12, structure, 0, -4.56, -6.79);
  for (let i = -7; i < 9; i += 2) {
    box(room, 1.83, 2.98, .095, material(0x9eafc3, .63, .21), i, .58, -6.83);
    box(room, .062, 3.10, .13, silver, i - .94, .58, -6.77);
  }
  for (const y of [-.94, 2.09]) box(room, 17.3, .08, .13, silver, 0, y, -6.78);
  for (let i = -8; i <= 8; i += 2) {
    line(room, [[i, -4.738, -6.83], [i, -4.738, 7.7]], 0x96a6b6);
    line(room, [[-9.4, -4.738, i], [9.4, -4.738, i]], 0x96a6b6);
  }
  bench(room, -.9, -2.56, .08, 4.95, 12.82);
  bench(room, 4.76, -2.85, -4.48, 7.0, 1.64);
  bench(room, -5.71, -2.85, -3.2, 1.8, 6.1);
  for (const z of [-6.41, 6.51]) box(room, 4.5, .039, .055, blueLight, -.9, -2.46, z);
  for (const x of [-3.26, 1.47]) box(room, .049, .038, 12.8, blueLight, x, -2.47, .08);

  const terminal = instrument(room, 3.20, -2.40, -4.44, .12, 'S-01 / DIAGNOSTIC', 0);
  terminal.userData.labAction = 'instrument';
  const terminalAnchor = new THREE.Object3D();
  terminalAnchor.position.set(0, 1.13, 0);
  terminal.add(terminalAnchor);
  instrument(room, 6.19, -2.40, -4.48, -.15, 'BENCH / INPUT', 1).userData.labAction = 'instrument';
  const console = box(room, 1.21, .09, .4, navy, 3.17, -2.76, -3.99);
  console.userData.labAction = 'instrument';
  for (let i = 0; i < 8; i++) box(room, .075, .025, .065, silver, 2.83 + i * .094, -2.70, -3.94);
  for (const z of [-5.29, -4.41, -3.53]) {
    box(room, .80, .22, .55, navy, -5.71, -2.67, z);
    box(room, .60, .03, .027, blueLight, -5.71, -2.67, z + .28);
  }
  for (const x of [-3.6, 3.65]) {
    box(room, .11, 1.2, .11, silver, x, 3.26, -3.09);
    box(room, 2.9, .16, .58, table, x, 2.71, -3.09);
    box(room, 2.68, .035, .45, whiteLight, x, 2.61, -3.09);
  }
  const wallSign = texture(768, 224, (ctx, w, h) => {
    ctx.fillStyle = '#20334a';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#82a9ff';
    ctx.fillRect(28, 34, 9, 139);
    ctx.fillStyle = '#edf3ff';
    ctx.font = '700 71px sans-serif';
    ctx.fillText('TEARDOWN LAB', 53, 125);
    ctx.fillStyle = '#b3c5e2';
    ctx.font = '24px monospace';
    ctx.fillText('S-01 / ENGINEERING STATION', 58, 173);
  });
  print(room, 5.2, 1.517, wallSign, -.4, .57, -6.68);

  const scanner = new THREE.Group();
  scanner.position.set(1.44, -2.40, -.80);
  scanner.userData.labAction = 'instrument';
  room.add(scanner);
  plate(scanner, .46, .31, .42, .07, silver, 0, .16, 0);
  box(scanner, .12, .95, .14, table, 0, .60, 0);
  plate(scanner, .58, .29, .33, .07, navy, -.19, 1.02, 0);
  const sensor = cylinder(scanner, .081, .036, blueLight, -.33, 1.022, .177);
  const guide = researcher(room);
  return {
    room, guide, terminalAnchor,
    animate(time, active, speaking) {
      const travel = active ? Math.sin(time * 1.45) * 2.25 : 0;
      const remaining = -.80 + travel - scanner.position.z;
      scanner.position.z += Math.abs(remaining) > .012 ? remaining * .14 : remaining;
      sensor.scale.setScalar(active ? 1 + .13 * Math.sin(time * 7) : 1);
      guide.animate(time, speaking);
      return Math.abs(remaining) > .012;
    },
  };
}
