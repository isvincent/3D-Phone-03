import './style.css';
import './pwa.js';
import { gsap } from 'gsap';
import { icon, setIcon } from './icons.js';
import { guideStops, parts } from './parts.js';
import { createScene } from './scene.js';

const byId = id => document.getElementById(id);
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const viewport = byId('viewport');
const partList = byId('part-list');
const detail = byId('part-detail');
const systemStatus = byId('system-status');
const slider = byId('spread');
const play = byId('play');
const assembly = byId('assembly');
const simButton = byId('simulate');
const guidePanel = byId('guide-panel');
const guideButton = byId('guide');
const monitor = byId('signal');
const chart = monitor.getContext('2d');
const soundButton = byId('sound');
const animation = { spread: 100 };
let scene;
let selected = 4;
let running = false;
let labMode = false;
let guideStop = 0;
let tween;
let playback;
let audio;
let soundEnabled = false;
let speakerInterval;
let simulationStarted = 0;
let lastReading = 0;
const idleStatus = '3D 場景就緒';

document.querySelectorAll('[data-icon]').forEach(element => setIcon(element, element.dataset.icon));

const partButtons = parts.map((part, index) => {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'part-button';
  button.innerHTML = '<span class="part-icon" data-icon="' + part.icon + '">' + icon(part.icon) + '</span>' +
    '<span><span class="part-name">' + part.name + '</span><span class="part-en" lang="en">' + part.en +
    '</span></span><span class="part-no" aria-hidden="true">' + part.id + '</span>';
  button.addEventListener('click', () => select(index));
  partList.appendChild(button);
  return button;
});

function select(index, feedback = true) {
  if (index !== selected) setSimulation(false);
  selected = index;
  const part = parts[index];
  partButtons.forEach((button, item) => button.setAttribute('aria-pressed', item === index));
  if (feedback) playTone(['A4', 'B4', 'D5', 'E5', 'G4', 'C5', 'F4'][index]);
  detail.innerHTML = '<div class="part-title"><span class="detail-icon" data-icon="' + part.icon + '">' + icon(part.icon) +
    '</span><div><h3>' + part.name + '</h3><p lang="en">' + part.en + '</p></div></div><p class="part-description">' +
    part.description + '</p><ul class="part-specs">' + part.specs.map(([name, value]) =>
      '<li><span>' + name + '</span><span>' + value + '</span></li>').join('') + '</ul>';
  byId('signal-label').textContent = part.signal;
  scene?.setSelected(index);
  if (feedback && animation.spread < 40) moveSpread(100);
  refreshMonitor(performance.now());
}

function setSpread(value) {
  animation.spread = value;
  scene?.setSpread(value / 100);
  const rounded = Math.round(value);
  slider.value = rounded;
  slider.style.setProperty('--progress', rounded + '%');
  slider.setAttribute('aria-valuetext', rounded + '%');
  byId('spread-value').textContent = rounded + '%';
  const assembled = rounded < 50;
  assembly.lastElementChild.textContent = assembled ? '拆解模型' : '組裝模型';
  byId('stage-status').textContent = labMode ? '實驗室' : rounded <= 1 ? '組裝視圖' : '拆解視圖';
}

function setPlayback(active) {
  const label = active ? '暫停拆組動畫' : '播放拆組動畫';
  setIcon(play, active ? 'pause' : 'play');
  play.setAttribute('aria-label', label);
  play.title = label;
}

function cancelSpread() {
  tween?.kill();
  tween = null;
  playback = null;
  setPlayback(false);
}

function moveSpread(target, playing = false) {
  cancelSpread();
  if (reducedMotion || animation.spread === target) {
    setSpread(target);
    return;
  }
  setPlayback(playing);
  tween = gsap.to(animation, {
    spread: target, duration: playing ? 2.5 : 1.07, ease: 'power2.inOut',
    onUpdate: () => setSpread(animation.spread),
    onComplete: () => { tween = null; playback = null; setPlayback(false); },
  });
  if (playing) playback = tween;
}

function setMode(useLab) {
  if (labMode === useLab) return;
  labMode = useLab;
  viewport.classList.toggle('lab', useLab);
  byId('model-mode').setAttribute('aria-pressed', !useLab);
  byId('lab-mode').setAttribute('aria-pressed', useLab);
  byId('stage-title').textContent = useLab ? '拆解實驗室' : '立體拆解視窗';
  byId('view-label').textContent = useLab ? 'ENGINEERING STATION' : 'PERSPECTIVE';
  if (!useLab) closeGuide(false);
  scene?.setMode(useLab);
  setSpread(animation.spread);
}

function renderGuide() {
  const stop = guideStops[guideStop];
  byId('guide-copy').textContent = stop.copy;
  byId('guide-progress').textContent = '導覽 ' + (guideStop + 1) + ' / ' + guideStops.length;
  byId('guide-next').firstElementChild.textContent = guideStop < guideStops.length - 1 ? '下一站' : '完成導覽';
  if (stop.part !== undefined) select(stop.part);
}

function openGuide() {
  const scrollNeeded = viewport.getBoundingClientRect().top > window.innerHeight - 160;
  setMode(true);
  guidePanel.hidden = false;
  guideButton.setAttribute('aria-expanded', 'true');
  scene?.setSpeaking(true);
  renderGuide();
  byId('guide-next').focus({ preventScroll: true });
  if (scrollNeeded) window.scrollTo({ top: window.scrollY + viewport.getBoundingClientRect().top - 15, behavior: 'instant' });
}

function closeGuide(returnFocus = true) {
  if (guidePanel.hidden) return;
  guidePanel.hidden = true;
  guideButton.setAttribute('aria-expanded', 'false');
  scene?.setSpeaking(false);
  if (returnFocus) guideButton.focus({ preventScroll: true });
}

function setSimulation(value) {
  running = value;
  if (running) {
    simulationStarted = performance.now();
    if (animation.spread < 58) moveSpread(100);
  }
  simButton.setAttribute('aria-pressed', running);
  byId('simulate-label').textContent = running ? '停止模擬' : '模擬運作';
  monitor.closest('.monitor').classList.toggle('active', running);
  scene?.setSimulation(running);
  systemStatus.textContent = running ? '模擬運作中' : scene ? idleStatus : '3D 場景尚未就緒';
  manageSpeaker();
  refreshMonitor(performance.now());
}

function drawChart(samples, active) {
  const w = monitor.width;
  const h = monitor.height;
  chart.clearRect(0, 0, w, h);
  chart.strokeStyle = '#7b98cc3d';
  chart.lineWidth = 1;
  chart.beginPath();
  for (let i = 1; i < 5; i++) { chart.moveTo(0, i * h / 5); chart.lineTo(w, i * h / 5); }
  for (let i = 1; i < 12; i++) { chart.moveTo(i * w / 12, 0); chart.lineTo(i * w / 12, h); }
  chart.stroke();
  chart.beginPath();
  const plot = samples.map((value, index) => [index * w / (samples.length - 1), h * (.48 - value * .32)]);
  plot.forEach(point => chart.lineTo(...point));
  if (active) {
    chart.lineTo(w, h);
    chart.lineTo(0, h);
    chart.closePath();
    const fade = chart.createLinearGradient(0, 0, 0, h);
    fade.addColorStop(0, '#81a7ff80');
    fade.addColorStop(1, '#81a7ff06');
    chart.fillStyle = fade;
    chart.fill();
  }
  chart.beginPath();
  plot.forEach(point => chart.lineTo(...point));
  chart.strokeStyle = active ? '#a5c5ff' : '#7489aa';
  chart.lineWidth = active ? 2.7 : 1.5;
  chart.stroke();
}

function waveform(index, time) {
  const pulse = Math.sin(time * (index === 5 ? 22 : 4.1));
  switch (index) {
    case 1: return Math.pow(Math.max(0, pulse), 5);
    case 2: return Math.sign(pulse) * .66 + .18 * Math.sin(time * 27);
    case 3: return .88 * Math.sin(time * 3.7);
    case 5: return .91 * pulse;
    default: return .63 * pulse + .27 * Math.sin(time * 8.4 + 1);
  }
}

function refreshMonitor(now) {
  const part = parts[selected];
  const time = reducedMotion ? .55 : (now - simulationStarted) / 1000;
  const value = part.base + part.span * waveform(selected, time);
  byId('reading').textContent = running ? value.toFixed(part.decimals) + ' ' + part.unit : part.idle;
  const samples = Array.from({ length: 121 }, (_, index) =>
    running ? waveform(selected, time + (index - 120) / 39) : 0);
  drawChart(samples, running);
}

function playTone(note, duration = .075) {
  if (!soundEnabled || !audio) return;
  audio.synth.triggerAttackRelease(note, duration, audio.now(), .55);
}

function manageSpeaker() {
  clearInterval(speakerInterval);
  if (!running || selected !== 5 || !soundEnabled) return;
  playTone('C4', .36);
  speakerInterval = setInterval(() => playTone('C4', .36), 1200);
}

soundButton.addEventListener('click', async () => {
  if (soundEnabled) {
    soundEnabled = false;
    audio.synth.releaseAll();
  } else {
    soundButton.disabled = true;
    try {
      const Tone = await import('tone');
      await Tone.start();
      if (!audio) {
        const synth = new Tone.PolySynth(Tone.Synth, {
          volume: -25, oscillator: { type: 'triangle' },
          envelope: { attack: .015, decay: .11, sustain: .32, release: .11 },
        }).toDestination();
        audio = { synth, now: Tone.now };
      }
      soundEnabled = true;
      playTone('G4', .12);
    } catch {
      systemStatus.textContent = '音效啟動失敗，可再次點選';
    } finally {
      soundButton.disabled = false;
    }
  }
  soundButton.setAttribute('aria-pressed', soundEnabled);
  setIcon(soundButton.firstElementChild, soundEnabled ? 'volume' : 'volumeOff');
  soundButton.lastElementChild.textContent = soundEnabled ? '音效開啟' : '音效關閉';
  manageSpeaker();
});

slider.addEventListener('input', () => { cancelSpread(); setSpread(Number(slider.value)); });
play.addEventListener('click', () => {
  if (!playback) {
    moveSpread(animation.spread > 50 ? 0 : 100, true);
    return;
  }
  const resume = playback.paused();
  playback.paused(!resume);
  setPlayback(resume);
});
assembly.addEventListener('click', () => moveSpread(animation.spread >= 50 ? 0 : 100));
byId('reset').addEventListener('click', () => scene?.reset());
byId('zoom-in').addEventListener('click', () => scene?.zoom(.83));
byId('zoom-out').addEventListener('click', () => scene?.zoom(1.20));
byId('labels').addEventListener('click', event => {
  const show = event.currentTarget.getAttribute('aria-pressed') !== 'true';
  event.currentTarget.setAttribute('aria-pressed', show);
  scene?.setLabels(show);
});
byId('model-mode').addEventListener('click', () => setMode(false));
byId('lab-mode').addEventListener('click', () => setMode(true));
guideButton.addEventListener('click', () => guidePanel.hidden ? openGuide() : closeGuide());
byId('close-guide').addEventListener('click', () => closeGuide());
guidePanel.addEventListener('keydown', event => { if (event.key === 'Escape') closeGuide(); });
byId('guide-next').addEventListener('click', () => {
  if (guideStop === guideStops.length - 1) { guideStop = 0; closeGuide(); }
  else { guideStop++; renderGuide(); }
});
simButton.addEventListener('click', () => setSimulation(!running));

select(selected, false);
setSpread(100);
try {
  scene = createScene({
    host: byId('canvas-host'), annotations: byId('annotations'), cameraTools: byId('camera-tools'),
    partsInfo: parts, onPart: select,
    onGuide: openGuide, onInstrument: () => setSimulation(!running), reducedMotion,
  });
  scene.setSelected(selected);
  byId('scene-message').hidden = true;
  systemStatus.textContent = idleStatus;
  byId('canvas-host').querySelector('canvas').addEventListener('webglcontextlost', event => {
    event.preventDefault();
    byId('scene-message').textContent = '3D 渲染暫停，正在等待瀏覽器恢復。';
    byId('scene-message').hidden = false;
    systemStatus.textContent = '3D 渲染暫停';
  });
  byId('canvas-host').querySelector('canvas').addEventListener('webglcontextrestored', () => {
    byId('scene-message').hidden = true;
    systemStatus.textContent = running ? '模擬運作中' : idleStatus;
  });
} catch (error) {
  console.error('3D 場景載入失敗', error);
  byId('scene-message').textContent = '3D 場景無法啟動。請在支援 WebGL 2 且啟用硬體加速的瀏覽器重新載入。';
  systemStatus.textContent = '3D 場景無法啟動';
  for (const id of ['reset', 'zoom-in', 'zoom-out', 'labels', 'play', 'spread', 'assembly', 'model-mode', 'lab-mode', 'guide']) {
    byId(id).disabled = true;
  }
}

if (!reducedMotion) gsap.ticker.add(() => {
  const now = performance.now();
  if (running && now - simulationStarted > 0 && now - lastReading > 100) {
    lastReading = now;
    refreshMonitor(now);
  }
});
