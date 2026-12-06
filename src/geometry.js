import * as THREE from 'three';

export const material = (color, metalness = 0, roughness = .55, other = {}) =>
  new THREE.MeshStandardMaterial({ color, metalness, roughness, ...other });

export function mesh(parent, geometry, surface, x = 0, y = 0, z = 0) {
  const object = new THREE.Mesh(geometry, surface);
  object.position.set(x, y, z);
  parent.add(object);
  return object;
}

export function box(parent, width, height, depth, surface, x, y, z) {
  return mesh(parent, new THREE.BoxGeometry(width, height, depth), surface, x, y, z);
}

function roundedPath(path, width, height, radius) {
  const x = width / 2;
  const y = height / 2;
  path.moveTo(-x + radius, -y);
  path.lineTo(x - radius, -y);
  path.quadraticCurveTo(x, -y, x, -y + radius);
  path.lineTo(x, y - radius);
  path.quadraticCurveTo(x, y, x - radius, y);
  path.lineTo(-x + radius, y);
  path.quadraticCurveTo(-x, y, -x, y - radius);
  path.lineTo(-x, -y + radius);
  path.quadraticCurveTo(-x, -y, -x + radius, -y);
  return path;
}

export function roundedShape(width, height, radius) {
  return roundedPath(new THREE.Shape(), width, height, radius);
}

export function opening(shape, width, height, radius, x = 0, y = 0) {
  const hole = roundedPath(new THREE.Path(), width, height, radius);
  for (const curve of hole.curves) {
    for (const key of ['v0', 'v1', 'v2']) {
      if (curve[key]) curve[key].add(new THREE.Vector2(x, y));
    }
  }
  shape.holes.push(hole);
}

export function cylinder(parent, radius, depth, surface, x, y, z, segments = 32) {
  const object = mesh(parent, new THREE.CylinderGeometry(radius, radius, depth, segments), surface, x, y, z);
  object.rotation.x = Math.PI / 2;
  return object;
}

export function ring(parent, radius, thickness, surface, x, y, z) {
  return mesh(parent, new THREE.TorusGeometry(radius, thickness, 8, 48), surface, x, y, z);
}

export function solid(parent, shape, depth, surface, x = 0, y = 0, z = 0, bevel = .012) {
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel,
    bevelSegments: 2, curveSegments: 7,
  });
  geometry.translate(0, 0, -depth / 2);
  return mesh(parent, geometry, surface, x, y, z);
}

export function plate(parent, width, height, depth, radius, surface, x, y, z, bevel) {
  return solid(parent, roundedShape(width, height, radius), depth, surface, x, y, z, bevel);
}

export function texture(width, height, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  draw(canvas.getContext('2d'), width, height);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  return map;
}

export function print(parent, width, height, map, x, y, z, options = {}) {
  return mesh(parent, new THREE.PlaneGeometry(width, height), new THREE.MeshBasicMaterial({
    map, transparent: true, depthWrite: false, ...options,
  }), x, y, z);
}

export function line(parent, points, color, options = {}) {
  const geometry = new THREE.BufferGeometry().setFromPoints(points.map(point => new THREE.Vector3(...point)));
  const style = { color, ...options };
  if (!options.dashSize) return parent.add(new THREE.Line(geometry, new THREE.LineBasicMaterial(style)));
  const guide = new THREE.Line(geometry, new THREE.LineDashedMaterial(style));
  guide.computeLineDistances();
  parent.add(guide);
  return guide;
}

export function random(seed) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}
