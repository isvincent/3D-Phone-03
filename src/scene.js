import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { gsap } from 'gsap';
import { mesh, texture } from './geometry.js';
import { createLab } from './lab.js';
import { createPhone } from './phone.js';

function fitCamera(camera, direction, target, points, safeWidth, safeHeight) {
  const tangent = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  const right = new THREE.Vector3().crossVectors(camera.up, direction).normalize();
  const up = new THREE.Vector3().crossVectors(direction, right).normalize();
  const offset = new THREE.Vector3();
  let distance = 0;
  for (const point of points) {
    offset.copy(point).sub(target);
    distance = Math.max(distance, offset.dot(direction) + Math.max(
      Math.abs(offset.dot(right)) / (tangent * camera.aspect * safeWidth),
      Math.abs(offset.dot(up)) / (tangent * safeHeight),
    ));
  }
  return target.clone().addScaledVector(direction, distance);
}

const phoneExtent = [6.22, 3.52, -5.79].flatMap(z => [-1.16, 1.16].flatMap(x =>
  [-2.30, 2.57].map(y => new THREE.Vector3(x, y, z))));
const labExtent = [[-3.5, -2.41, 6.54], [1.7, -2.41, 6.54], [5.3, -.90, -.16],
  [6.5, -1.42, -4.4], [-6.4, -2.5, -4.9], [0, 2.46, -5.79], [0, 2.46, 6.22],
  [4.4, -4.72, -.16], [2.1, -4.72, 4.45]].map(point => new THREE.Vector3(...point));

function createShadows(scene, parts) {
  const map = texture(128, 128, (ctx, w, h) => {
    const shade = ctx.createRadialGradient(w / 2, h / 2, 3, w / 2, h / 2, w / 2);
    shade.addColorStop(0, '#2b426754');
    shade.addColorStop(.28, '#40547342');
    shade.addColorStop(1, '#40547300');
    ctx.fillStyle = shade;
    ctx.fillRect(0, 0, w, h);
  });
  const surface = new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, opacity: .74 });
  return parts.filter((_, i) => [0, 1, 4, 5, 6].includes(i)).map(part => {
    const shadow = mesh(scene, new THREE.PlaneGeometry(3.48, 1.1), surface);
    shadow.rotation.x = -Math.PI / 2;
    return { shadow, part };
  });
}

export function createScene({ host, annotations, cameraTools, partsInfo, onPart, onGuide, onInstrument, reducedMotion }) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(31, 1, .08, 110);
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.65));
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.10;
  const canvas = renderer.domElement;
  canvas.tabIndex = 0;
  canvas.setAttribute('aria-label', '互動 3D 模型。方向鍵旋轉，加減號縮放，Home 回到全景');
  host.appendChild(canvas);

  const roomLight = new RoomEnvironment();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const environment = pmrem.fromScene(roomLight, .06);
  scene.environment = environment.texture;
  scene.environmentIntensity = .85;
  roomLight.dispose();
  pmrem.dispose();
  scene.add(new THREE.HemisphereLight(0xecf5ff, 0x8792a7, 1.45));
  const key = new THREE.DirectionalLight(0xfff5e7, 2.35);
  key.position.set(-3, 8, 7);
  scene.add(key);
  const fill = new THREE.DirectionalLight(0xa9c9ff, 1.5);
  fill.position.set(6, 4, -6);
  scene.add(fill);

  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = !reducedMotion;
  controls.dampingFactor = .09;
  controls.enablePan = false;
  controls.minPolarAngle = .22;
  controls.maxPolarAngle = Math.PI * .77;
  controls.rotateSpeed = .82;
  controls.zoomSpeed = .78;
  controls.touches.ONE = THREE.TOUCH.ROTATE;
  controls.touches.TWO = THREE.TOUCH.DOLLY_PAN;

  const phone = createPhone(scene);
  const lab = createLab(scene);
  const shadows = createShadows(scene, phone.parts);
  const modelDir = new THREE.Vector3(1.15, .38, .94).normalize();
  const labDir = new THREE.Vector3(1.08, .65, 1.4).normalize();
  const modelTarget = new THREE.Vector3(0, -.22, .55);
  const labTarget = new THREE.Vector3(0, -1.12, -.55);
  const ray = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const projected = new THREE.Vector3();
  const markers = phone.parts.map(({ anchor }, index) =>
    makeMarker(anchor, partsInfo[index].id, partsInfo[index].name, () => onPart(index)));
  const guideMarker = makeMarker(lab.guide.anchor, '研究員小林', '與研究員小林對話', onGuide, 'guide');
  const instrumentMarker = makeMarker(lab.terminalAnchor, '診斷儀', '啟動或停止診斷儀', onInstrument, 'guide');
  let width = 1;
  let height = 1;
  let toolbar;
  let amount = 1;
  let selected = 4;
  let running = false;
  let speaking = false;
  let showLabels = true;
  let labMode = false;
  let currentReset = null;
  let pointerStart;
  let startedAt = 0;
  let needsRender = true;
  const touches = new Set();

  function makeMarker(anchor, text, label, action, guide) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'callout';
    button.textContent = text;
    button.title = label;
    button.setAttribute('aria-label', label);
    if (guide) button.dataset.guide = guide;
    button.hidden = true;
    button.addEventListener('click', action);
    annotations.appendChild(button);
    return { button, anchor };
  }

  function placeLabels() {
    const claimed = [];
    const ordered = showLabels && amount > .58
      ? [markers[selected], ...markers.filter((_, index) => index !== selected)] : [];
    markers.forEach(marker => { if (!ordered.includes(marker)) marker.button.hidden = true; });
    guideMarker.button.hidden = instrumentMarker.button.hidden = !labMode;
    const visible = labMode ? [guideMarker, instrumentMarker, ...ordered] : ordered;
    const margin = width < 495 ? 23 : 18;
    for (const marker of visible) {
      marker.anchor.getWorldPosition(projected).project(camera);
      const x = (.5 + projected.x / 2) * width;
      const y = (.5 - projected.y / 2) * height;
      const underToolbar = x > toolbar.left - margin && x < toolbar.right + margin &&
        y > toolbar.top - margin && y < toolbar.bottom + margin;
      const inFrame = projected.z > -1 && projected.z < 1 && x > margin && x < width - margin &&
        y > margin && y < height - margin && !underToolbar;
      const gap = width < 495 ? 36 : 28;
      const free = claimed.every(point => Math.abs(point.x - x) > gap + (marker.button.dataset.guide ? 30 : 0)
        || Math.abs(point.y - y) > gap - 4);
      marker.button.hidden = !inFrame || !free;
      if (marker.button.hidden) continue;
      marker.button.style.left = x + 'px';
      marker.button.style.top = y + 'px';
      claimed.push({ x, y });
    }
  }

  function fit() {
    const target = labMode ? labTarget : modelTarget;
    const direction = labMode ? labDir : modelDir;
    const points = labMode ? labExtent : phoneExtent;
    const fitted = fitCamera(camera, direction, target, points, width < 495 ? .80 : .88, labMode ? .83 : .91);
    return { fitted, target };
  }

  function reset(animate = true) {
    currentReset?.kill();
    const { fitted, target } = fit();
    controls.minDistance = labMode ? 6.3 : 2.5;
    controls.maxDistance = Math.max(labMode ? 39 : 28, fitted.distanceTo(target) * 1.38);
    if (!animate || reducedMotion) {
      camera.position.copy(fitted);
      controls.target.copy(target);
      controls.update();
      needsRender = true;
      return;
    }
    currentReset = gsap.timeline({ defaults: { duration: .59, ease: 'power3.out' } })
      .to(camera.position, { x: fitted.x, y: fitted.y, z: fitted.z }, 0)
      .to(controls.target, { x: target.x, y: target.y, z: target.z }, 0);
  }

  function zoom(factor) {
    currentReset?.kill();
    const offset = camera.position.clone().sub(controls.target);
    offset.setLength(THREE.MathUtils.clamp(offset.length() * factor, controls.minDistance, controls.maxDistance));
    camera.position.copy(controls.target).add(offset);
    controls.update();
    needsRender = true;
  }

  function setMode(useLab) {
    labMode = useLab;
    lab.room.visible = labMode;
    scene.background = labMode ? new THREE.Color(0xcbd6e6) : null;
    controls.minAzimuthAngle = labMode ? -.30 : -Infinity;
    controls.maxAzimuthAngle = labMode ? 1.47 : Infinity;
    controls.maxPolarAngle = labMode ? Math.PI * .48 : Math.PI * .77;
    reset(false);
  }

  function resize() {
    const size = host.getBoundingClientRect();
    if (!size.width || !size.height) return;
    const initial = width === 1;
    width = size.width;
    height = size.height;
    const tools = cameraTools.getBoundingClientRect();
    toolbar = {
      left: tools.left - size.left, right: tools.right - size.left,
      top: tools.top - size.top, bottom: tools.bottom - size.top,
    };
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
    needsRender = true;
    if (initial) reset(false);
    else {
      const { fitted, target } = fit();
      const offset = camera.position.clone().sub(controls.target);
      const fittedDistance = fitted.distanceTo(target);
      controls.maxDistance = Math.max(labMode ? 39 : 28, fittedDistance * 1.38);
      camera.position.copy(controls.target).add(offset.setLength(Math.max(offset.length(), fittedDistance)));
    }
  }

  function pick(event) {
    const bounds = canvas.getBoundingClientRect();
    pointer.set((event.clientX - bounds.left) / bounds.width * 2 - 1, -(event.clientY - bounds.top) / bounds.height * 2 + 1);
    ray.setFromCamera(pointer, camera);
    const targets = labMode ? [phone.assembly, lab.room] : [phone.assembly];
    const intersection = ray.intersectObjects(targets, true).find(hit => hit.object.isMesh && hit.object.visible);
    let object = intersection?.object;
    while (object) {
      if (object.userData.part !== undefined) return () => onPart(object.userData.part);
      if (object.userData.labAction) return object.userData.labAction === 'guide' ? onGuide : onInstrument;
      object = object.parent;
    }
    return null;
  }

  canvas.addEventListener('pointerdown', event => {
    touches.add(event.pointerId);
    pointerStart = touches.size === 1 && event.button === 0 ? [event.clientX, event.clientY] : null;
  });
  canvas.addEventListener('pointermove', event => {
    if (pointerStart && Math.hypot(event.clientX - pointerStart[0], event.clientY - pointerStart[1]) > 5) pointerStart = null;
    if (event.pointerType === 'mouse' && event.buttons === 0) canvas.classList.toggle('over-target', Boolean(pick(event)));
  });
  canvas.addEventListener('pointerup', event => {
    touches.delete(event.pointerId);
    if (pointerStart) pick(event)?.();
    pointerStart = null;
  });
  canvas.addEventListener('pointercancel', event => {
    touches.delete(event.pointerId);
    pointerStart = null;
  });
  canvas.addEventListener('lostpointercapture', event => {
    touches.delete(event.pointerId);
  });
  canvas.addEventListener('keydown', event => {
    const directions = { ArrowLeft: [-.13, 0], ArrowRight: [.13, 0], ArrowUp: [0, -.10], ArrowDown: [0, .10] };
    const direction = directions[event.key];
    if (!direction && !['+', '=', '-', 'Home'].includes(event.key)) return;
    event.preventDefault();
    if (event.key === 'Home') reset();
    else if (!direction) zoom(event.key === '-' ? 1.16 : .86);
    else {
      const spherical = new THREE.Spherical().setFromVector3(camera.position.clone().sub(controls.target));
      spherical.theta += direction[0];
      spherical.phi = THREE.MathUtils.clamp(spherical.phi + direction[1], controls.minPolarAngle, controls.maxPolarAngle);
      camera.position.setFromSpherical(spherical).add(controls.target);
      controls.update();
      needsRender = true;
    }
  });
  controls.addEventListener('start', () => currentReset?.kill());
  controls.addEventListener('change', () => { needsRender = true; });
  canvas.addEventListener('webglcontextrestored', () => { needsRender = true; });
  new ResizeObserver(resize).observe(host);
  phone.spread(amount);
  resize();
  renderer.setAnimationLoop(now => {
    const cameraChanged = controls.update();
    if (!needsRender && !cameraChanged && !running && !(labMode && speaking) && !currentReset?.isActive()) return;
    needsRender = false;
    if (!startedAt) startedAt = now;
    const time = (now - startedAt) / 1000;
    const motion = reducedMotion ? .38 : time;
    phone.parts.forEach((part, index) => part.animate(running && index === selected, motion));
    if (labMode) needsRender = lab.animate(motion, running, speaking);
    for (const { shadow, part } of shadows) {
      shadow.position.set(part.group.position.x, labMode ? -2.44 : -2.42, part.group.position.z);
    }
    renderer.render(scene, camera);
    placeLabels();
  });

  return {
    setSpread(value) { amount = value; phone.spread(value); needsRender = true; },
    setSelected(value) {
      selected = value;
      phone.parts.forEach((part, index) => {
        part.highlight.visible = index === value;
        markers[index].button.setAttribute('aria-pressed', index === value);
      });
      needsRender = true;
    },
    setSimulation(value) { running = value; needsRender = true; },
    setSpeaking(value) { speaking = value; needsRender = true; },
    setLabels(value) { showLabels = value; needsRender = true; },
    setMode, zoom, reset,
  };
}
