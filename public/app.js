const canvas = document.getElementById('bgCanvas');
const ctx = canvas.getContext('2d');

const pointer = { x: 0, y: 0 };
const particles = [];
const nodes = [];
const dataStreams = [];
const radarArcs = [];

let width = 0;
let height = 0;
let dpr = Math.min(window.devicePixelRatio || 1, 2);

function randomBetween(min, max) {
  return min + Math.random() * (max - min);
}

function createParticles() {
  const count = Math.min(220, Math.max(110, Math.floor((width * height) / 16)));
  particles.length = 0;
  for (let i = 0; i < count; i += 1) {
    particles.push({
      x: Math.random() * width,
      y: Math.random() * height,
      r: randomBetween(1.2, 3.2),
      vx: randomBetween(-0.4, 0.4),
      vy: randomBetween(-0.3, 0.3),
      alpha: randomBetween(0.2, 0.95),
      hue: i % 2 === 0 ? 196 : 276,
    });
  }
}

function createNodes() {
  nodes.length = 0;
  for (let i = 0; i < 26; i += 1) {
    nodes.push({
      x: randomBetween(width * 0.12, width * 0.88),
      y: randomBetween(height * 0.12, height * 0.88),
      r: randomBetween(2.2, 6.2),
      pulse: randomBetween(0, Math.PI * 2),
      hue: i % 3 === 0 ? 200 : i % 3 === 1 ? 255 : 180,
    });
  }
}

function createDataStreams() {
  dataStreams.length = 0;
  for (let i = 0; i < 14; i += 1) {
    dataStreams.push({
      x: randomBetween(0, width),
      y: randomBetween(0, height),
      len: randomBetween(90, 220),
      speed: randomBetween(0.28, 0.9),
      amp: randomBetween(10, 30),
      alpha: randomBetween(0.15, 0.6),
    });
  }
}

function createRadarArcs() {
  radarArcs.length = 0;
  for (let i = 0; i < 7; i += 1) {
    radarArcs.push({
      radius: randomBetween(width * 0.1, width * 0.38),
      speed: randomBetween(0.25, 0.9),
      offset: randomBetween(0, Math.PI * 2),
      alpha: randomBetween(0.08, 0.32),
    });
  }
}

function resize() {
  width = window.innerWidth;
  height = window.innerHeight;
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(width * dpr);
  canvas.height = Math.floor(height * dpr);
  canvas.style.width = width + 'px';
  canvas.style.height = height + 'px';
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  createParticles();
  createNodes();
  createDataStreams();
  createRadarArcs();
}

function drawBackground() {
  ctx.fillStyle = '#020611';
  ctx.fillRect(0, 0, width, height);

  const g = ctx.createRadialGradient(width * 0.5, height * 0.5, 20, width * 0.5, height * 0.5, Math.max(width, height) * 0.95);
  g.addColorStop(0, 'rgba(38, 115, 255, 0.18)');
  g.addColorStop(0.35, 'rgba(12, 34, 63, 0.12)');
  g.addColorStop(1, 'rgba(2, 6, 17, 0.9)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, width, height);
}

function drawGrid() {
  const step = Math.max(18, Math.min(34, width / 26));
  ctx.strokeStyle = 'rgba(106, 182, 255, 0.18)';
  ctx.lineWidth = 1;

  for (let x = 0; x < width; x += step) {
    ctx.beginPath();
    ctx.moveTo(x + pointer.x * 0.1, 0);
    ctx.lineTo(x + pointer.x * 0.1, height);
    ctx.stroke();
  }

  for (let y = 0; y < height; y += step) {
    ctx.beginPath();
    ctx.moveTo(0, y + pointer.y * 0.08);
    ctx.lineTo(width, y + pointer.y * 0.08);
    ctx.stroke();
  }
}

function drawScanlines() {
  ctx.strokeStyle = 'rgba(120, 200, 255, 0.08)';
  ctx.lineWidth = 1;
  for (let y = 0; y < height; y += 6) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }
}

function drawParticles() {
  for (let i = 0; i < particles.length; i += 1) {
    const p = particles[i];
    p.x += p.vx + pointer.x * 0.002;
    p.y += p.vy + pointer.y * 0.0015;

    if (p.x < 0 || p.x > width) p.x = Math.random() * width;
    if (p.y < 0 || p.y > height) p.y = Math.random() * height;

    ctx.beginPath();
    ctx.fillStyle = `hsla(${p.hue}, 95%, 70%, ${p.alpha})`;
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawNodes() {
  for (let i = 0; i < nodes.length; i += 1) {
    const n = nodes[i];
    const x = n.x + pointer.x * 0.08;
    const y = n.y + pointer.y * 0.06;
    ctx.beginPath();
    ctx.fillStyle = `hsla(${n.hue}, 100%, 70%, 0.9)`;
    ctx.arc(x, y, n.r + Math.sin(n.pulse + performance.now() * 0.001) * 1.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.strokeStyle = `hsla(${n.hue}, 100%, 70%, 0.28)`;
    ctx.arc(x, y, n.r * 5, 0, Math.PI * 2);
    ctx.stroke();
  }

  for (let i = 0; i < nodes.length; i += 1) {
    for (let j = i + 1; j < nodes.length; j += 1) {
      const a = nodes[i];
      const b = nodes[j];
      const dx = a.x - b.x;
      const dy = a.y - b.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 180) {
        ctx.beginPath();
        ctx.strokeStyle = `rgba(106, 188, 255, ${0.12 - dist / 2000})`;
        ctx.lineWidth = 1;
        ctx.moveTo(a.x + pointer.x * 0.08, a.y + pointer.y * 0.06);
        ctx.lineTo(b.x + pointer.x * 0.08, b.y + pointer.y * 0.06);
        ctx.stroke();
      }
    }
  }
}

function drawDataStreams() {
  for (let i = 0; i < dataStreams.length; i += 1) {
    const s = dataStreams[i];
    const time = performance.now() * 0.0008 * s.speed;
    const x = (s.x + time * width * 0.8) % (width + s.len);
    const y = s.y + Math.sin(time * 3 + i) * s.amp;

    ctx.beginPath();
    ctx.strokeStyle = `rgba(94, 214, 255, ${s.alpha})`;
    ctx.lineWidth = 1.5;
    ctx.moveTo(x, y);
    ctx.lineTo(x - s.len, y + Math.sin(time * 9 + i) * 20);
    ctx.stroke();
  }
}

function drawRadar() {
  const cx = width * 0.5 + pointer.x * 0.12;
  const cy = height * 0.52 + pointer.y * 0.08;
  const base = Math.min(width, height) * 0.3;

  ctx.beginPath();
  ctx.strokeStyle = 'rgba(82, 210, 255, 0.26)';
  ctx.lineWidth = 1.2;
  ctx.arc(cx, cy, base, 0, Math.PI * 2);
  ctx.stroke();

  for (let i = 1; i <= 4; i += 1) {
    ctx.beginPath();
    ctx.strokeStyle = 'rgba(110, 180, 255, 0.12)';
    ctx.arc(cx, cy, (base / 4) * i, 0, Math.PI * 2);
    ctx.stroke();
  }

  for (let i = 0; i < radarArcs.length; i += 1) {
    const arc = radarArcs[i];
    const sweep = (performance.now() * 0.00035 * arc.speed + arc.offset) % (Math.PI * 2);
    ctx.beginPath();
    ctx.strokeStyle = `rgba(110, 220, 255, ${arc.alpha})`;
    ctx.arc(cx, cy, arc.radius, sweep, sweep + Math.PI * 0.7);
    ctx.stroke();
  }
}

function drawCore() {
  const cx = width * 0.5 + pointer.x * 0.2;
  const cy = height * 0.5 + pointer.y * 0.18;
  const coreRadius = Math.min(width, height) * 0.16;
  const pulse = 1 + Math.sin(performance.now() * 0.0015) * 0.08;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(performance.now() * 0.00008);

  for (let i = 0; i < 9; i += 1) {
    const r = coreRadius * (0.52 + i * 0.14) * pulse;
    ctx.beginPath();
    ctx.strokeStyle = `rgba(${i % 2 === 0 ? '102, 214, 255' : '159, 111, 255'}, ${0.14 + i * 0.05})`;
    ctx.lineWidth = 1.2;
    ctx.arc(0, 0, r, i * 0.78, i * 0.78 + Math.PI * 1.45);
    ctx.stroke();
  }

  for (let i = 0; i < 18; i += 1) {
    const angle = (Math.PI * 2 / 18) * i + performance.now() * 0.00028;
    const x1 = Math.cos(angle) * coreRadius * 0.82;
    const y1 = Math.sin(angle) * coreRadius * 0.82;
    const x2 = Math.cos(angle) * coreRadius * 1.52;
    const y2 = Math.sin(angle) * coreRadius * 1.52;

    ctx.beginPath();
    ctx.strokeStyle = 'rgba(144, 216, 255, 0.28)';
    ctx.lineWidth = 1;
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }

  ctx.beginPath();
  ctx.fillStyle = 'rgba(94, 214, 255, 0.08)';
  ctx.arc(0, 0, coreRadius * 0.72, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.strokeStyle = 'rgba(120, 224, 255, 0.38)';
  ctx.lineWidth = 2;
  ctx.arc(0, 0, coreRadius * 0.72, 0, Math.PI * 2);
  ctx.stroke();

  ctx.restore();
}

function drawWaveform() {
  const cx = width * 0.16 + pointer.x * 0.06;
  const cy = height * 0.78 + pointer.y * 0.04;
  ctx.beginPath();
  ctx.strokeStyle = 'rgba(116, 214, 255, 0.34)';
  ctx.lineWidth = 1.2;
  for (let i = 0; i < 120; i += 1) {
    const x = cx + i * 4;
    const y = cy + Math.sin(i * 0.5 + performance.now() * 0.004) * 14 + Math.cos(i * 0.25) * 9;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
}

function drawHeartbeat() {
  const cx = width * 0.82 + pointer.x * 0.05;
  const cy = height * 0.78 + pointer.y * 0.04;
  ctx.beginPath();
  ctx.strokeStyle = 'rgba(255, 130, 208, 0.3)';
  ctx.lineWidth = 1.5;
  let x = cx - 120;
  while (x < cx + 120) {
    const signal = Math.sin(x * 0.09 + performance.now() * 0.01);
    const y = cy + signal * 10 + Math.sin(x * 0.2) * 5;
    if (x === cx - 120) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
    x += 2;
  }
  ctx.stroke();
}

function drawDiagnosticHud() {
  const cx = width * 0.5;
  const cy = height * 0.5;
  const range = Math.min(width, height) * 0.42;

  ctx.beginPath();
  ctx.strokeStyle = 'rgba(130, 210, 255, 0.14)';
  ctx.lineWidth = 1;
  ctx.rect(cx - range * 0.7, cy - range * 0.7, range * 1.4, range * 1.4);
  ctx.stroke();

  ctx.beginPath();
  ctx.strokeStyle = 'rgba(160, 120, 255, 0.14)';
  ctx.arc(cx, cy, range * 0.54, 0, Math.PI * 2);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(cx - range * 0.7, cy);
  ctx.lineTo(cx + range * 0.7, cy);
  ctx.moveTo(cx, cy - range * 0.7);
  ctx.lineTo(cx, cy + range * 0.7);
  ctx.stroke();
}

function drawBinaryDust() {
  const chars = ['0', '1', 'A', 'B', 'C', 'F', 'D'];
  for (let i = 0; i < 30; i += 1) {
    const x = ((i * 73 + performance.now() * 0.03) % (width + 100)) - 40;
    const y = ((i * 97) % (height + 40)) - 20;
    ctx.fillStyle = 'rgba(110, 220, 255, 0.30)';
    ctx.font = '12px monospace';
    ctx.fillText(chars[i % chars.length], x, y);
  }
}

function drawBeams() {
  const beamCount = 6;
  for (let i = 0; i < beamCount; i += 1) {
    const t = (performance.now() * 0.03 + i * 120) % (width + 300);
    const x = t - 200;
    const y = height * (0.2 + i * 0.12);
    const beam = ctx.createLinearGradient(x, y, x + 180, y);
    beam.addColorStop(0, 'rgba(120, 205, 255, 0)');
    beam.addColorStop(0.5, 'rgba(120, 205, 255, 0.2)');
    beam.addColorStop(1, 'rgba(120, 205, 255, 0)');
    ctx.fillStyle = beam;
    ctx.fillRect(x, y, 180, 1.5);
  }
}

function animate() {
  drawBackground();
  drawGrid();
  drawScanlines();
  drawParticles();
  drawNodes();
  drawDataStreams();
  drawRadar();
  drawCore();
  drawDiagnosticHud();
  drawWaveform();
  drawHeartbeat();
  drawBinaryDust();
  drawBeams();
  requestAnimationFrame(animate);
}

window.addEventListener('pointermove', (event) => {
  pointer.x = (event.clientX / window.innerWidth - 0.5) * 2;
  pointer.y = (event.clientY / window.innerHeight - 0.5) * 2;
});

const state = {
  config: null,
  stage: 0,
  stageHistory: [],
  audioContext: null,
  audioElements: {},
  currentTrack: null,
  isMuted: false,
  easterEggClicks: 0,
  hiddenSymbolActive: false,
};

const elements = {
  bootScreen: document.getElementById('bootScreen'),
  bootMessages: document.getElementById('bootMessages'),
  app: document.getElementById('app'),
  appTitle: document.getElementById('appTitle'),
  logo: document.getElementById('logo'),
  trackSelect: document.getElementById('trackSelect'),
  musicToggle: document.getElementById('musicToggle'),
  stageContainer: document.getElementById('stageContainer'),
  statsBlock: document.getElementById('statsBlock'),
  memoryBlock: document.getElementById('memoryBlock'),
};

async function fetchConfig() {
  const response = await fetch('/api/config');
  return response.json();
}

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function formatText(text) {
  if (typeof text !== 'string') return text;
  return text
    .replace(/\[HER NAME\]/gi, state.config.herName)
    .replace(/\[YOUR NAME\]/gi, state.config.yourName)
    .replace(/\[AI NAME\]/gi, state.config.aiName);
}

function buildStats(stats) {
  const container = document.createElement('div');
  container.className = 'stats-grid';

  stats.forEach((stat) => {
    const card = document.createElement('div');
    card.className = 'stat-card';
    card.innerHTML = `<span>${formatText(stat.label)}</span><span>${formatText(stat.value)}</span>`;
    if (stat.secret) {
      card.style.opacity = '0.4';
    }
    container.appendChild(card);
  });

  return container;
}

function createPanel(title, content) {
  const block = document.createElement('section');
  block.className = 'panel-block';
  block.innerHTML = `<h2>${title}</h2>`;
  block.appendChild(content);
  return block;
}

function createTerminalLines(lines) {
  const box = document.createElement('div');
  box.className = 'terminal-box';
  lines.forEach((line) => {
    const p = document.createElement('p');
    p.textContent = formatText(line);
    box.appendChild(p);
  });
  return box;
}

function setTitle() {
  elements.appTitle.textContent = formatText(state.config.appTitle);
}

function buildTrackOptions() {
  state.config.audioTracks.forEach((track) => {
    const option = document.createElement('option');
    option.value = track.id;
    option.textContent = track.label;
    elements.trackSelect.appendChild(option);
  });
}

function buildAudioElements() {
  const audioContainer = document.getElementById('audioElements');
  state.config.audioTracks.forEach((track) => {
    const audio = document.createElement('audio');
    audio.id = track.id;
    audio.src = `assets/${track.id}.mp3`;
    audio.loop = true;
    audio.preload = 'auto';
    audio.addEventListener('error', () => {
      audioContainer.removeChild(audio);
      delete state.audioElements[track.id];
    });
    audioContainer.appendChild(audio);
    state.audioElements[track.id] = audio;
  });
}

async function loadAudio() {
  buildAudioElements();
  const trackId = state.config.audioTracks[0]?.id;
  if (trackId) {
    selectTrack(trackId);
  }
}

function fadeAudio(from, to, duration = 1000) {
  if (!from || !to || from === to) return;
  const start = performance.now();
  const fromAudio = state.audioElements[from];
  const toAudio = state.audioElements[to];
  if (!fromAudio || !toAudio) return;
  toAudio.volume = 0;
  if (state.isMuted) toAudio.volume = 0;
  toAudio.play();

  function update(time) {
    const progress = Math.min((time - start) / duration, 1);
    fromAudio.volume = state.isMuted ? 0 : 1 - progress;
    toAudio.volume = state.isMuted ? 0 : progress;
    if (progress < 1) requestAnimationFrame(update);
    else {
      fromAudio.pause();
      fromAudio.currentTime = 0;
    }
  }

  requestAnimationFrame(update);
}

function selectTrack(trackId) {
  if (state.currentTrack && state.currentTrack !== trackId) {
    fadeAudio(state.currentTrack, trackId);
  } else if (state.currentTrack !== trackId) {
    const audio = state.audioElements[trackId];
    audio.volume = state.isMuted ? 0 : 1;
    audio.play();
  }
  state.currentTrack = trackId;
}

function toggleMute() {
  state.isMuted = !state.isMuted;
  state.musicToggle.textContent = state.isMuted ? 'Unmute' : 'Mute';
  Object.values(state.audioElements).forEach((audio) => {
    audio.volume = state.isMuted ? 0 : audio.volume || 1;
  });
}

function createChoiceCard(choice) {
  const card = document.createElement('button');
  card.className = 'choice-card button';
  card.innerHTML = `<strong>${choice.label}</strong><span>${choice.id === 'yes' ? 'Open your heart.' : 'I respect your time.'}</span>`;
  card.addEventListener('click', () => endExperience(choice));
  return card;
}

async function runBootSequence() {
  const lines = state.config.bootLines;
  elements.bootMessages.innerHTML = '';
  for (let i = 0; i < lines.length; i += 1) {
    const line = document.createElement('div');
    line.textContent = lines[i];
    line.style.opacity = '0';
    elements.bootMessages.appendChild(line);
    await wait(900);
    line.style.transition = 'opacity 0.6s ease';
    line.style.opacity = '1';
  }
  await wait(1400);
  elements.bootScreen.classList.add('hidden');
  elements.app.classList.remove('hidden');
  initStageOne();
}

function revealHiddenSymbol() {
  if (state.hiddenSymbolActive) return;
  const hidden = document.createElement('div');
  hidden.id = 'hiddenSymbol';
  hidden.style.position = 'absolute';
  hidden.style.bottom = '1rem';
  hidden.style.right = '1rem';
  hidden.style.width = '18px';
  hidden.style.height = '18px';
  hidden.style.borderRadius = '50%';
  hidden.style.background = 'rgba(80, 210, 255, 0.4)';
  hidden.style.cursor = 'pointer';
  hidden.style.boxShadow = '0 0 18px rgba(80, 210, 255, 0.35)';
  hidden.style.opacity = '0.3';
  hidden.addEventListener('mouseenter', () => { hidden.style.opacity = '0.8'; });
  hidden.addEventListener('mouseleave', () => { hidden.style.opacity = '0.3'; });
  hidden.addEventListener('click', async () => {
    state.easterEggClicks += 1;
    if (state.easterEggClicks === 3) {
      state.easterEggClicks = 0;
      showEasterEgg();
    }
  });
  document.body.appendChild(hidden);
  state.hiddenSymbolActive = true;
}

function showEasterEgg() {
  const card = document.createElement('div');
  card.className = 'panel-block';
  card.style.maxWidth = '420px';
  card.style.margin = '2rem auto';
  card.innerHTML = `<h2>CLASSIFIED MESSAGE</h2><div class="terminal-box"><p>${state.config.easterEgg}</p></div>`;
  elements.stageContainer.prepend(card);
}

function appendStage(block) {
  elements.stageContainer.innerHTML = '';
  elements.stageContainer.appendChild(block);
}

function createStageIntro() {
  const stage = document.createElement('article');
  stage.className = 'stage-card stage-intro';
  stage.innerHTML = `
    <div>
      <h1 class="headline">${formatText(state.config.aiName)} has booted.</h1>
      <p class="subheadline">${formatText(state.config.introduction.join(' '))}</p>
    </div>
    <div class="stage-actions"></div>
  `;

  const actions = stage.querySelector('.stage-actions');
  const button = document.createElement('button');
  button.className = 'glow-button button';
  button.textContent = 'Begin the mission';
  button.addEventListener('click', initMissionStage);
  actions.appendChild(button);
  return stage;
}

function createMemoryPanel() {
  const memoryLines = state.config.firstMemoryFile.lines.map((line) => `<p>${line}</p>`).join('');
  const block = document.createElement('div');
  block.className = 'memory-card';
  block.innerHTML = `<h2>${state.config.firstMemoryFile.title}</h2><div class="letter-box">${memoryLines}</div>`;
  return block;
}

function createTimelinePanel() {
  const box = document.createElement('div');
  box.className = 'timeline-box';
  const title = document.createElement('h2');
  title.textContent = 'EMOTIONAL TIMELINE';
  box.appendChild(title);
  state.config.reveal.timeline.forEach((item) => {
    const p = document.createElement('p');
    p.textContent = `• ${item}`;
    box.appendChild(p);
  });
  return box;
}

function createLoveLetterPanel() {
  const card = document.createElement('div');
  card.className = 'panel-block love-letter-panel';
  const formatted = state.config.loveLetter.replace(/\n/g, '<br><br>');
  card.innerHTML = `<h2>PRIVATE LETTER</h2><div class="letter-box"><p>${formatted}</p></div>`;
  return card;
}

function createStageCard(title, contentHTML) {
  const stage = document.createElement('article');
  stage.className = 'stage-card';
  stage.innerHTML = `<div class="panel-grid"><h2>${title}</h2>${contentHTML}</div>`;
  return stage;
}

function createPuzzleStage(puzzle) {
  const wrapper = document.createElement('article');
  wrapper.className = 'stage-card';
  wrapper.innerHTML = `
    <div class="panel-grid">
      <div>
        <h2>${puzzle.label}</h2>
        <p>${puzzle.description}</p>
      </div>
      <div class="terminal-box" id="puzzleTerminal"></div>
      <div class="stage-actions" id="puzzleActions"></div>
    </div>
  `;

  const terminal = wrapper.querySelector('#puzzleTerminal');
  const actions = wrapper.querySelector('#puzzleActions');
  const input = document.createElement('input');
  input.type = 'text';
  input.placeholder = 'Enter the decoded phrase';
  input.className = 'button';
  input.style.background = 'rgba(255,255,255,0.04)';
  input.style.color = '#fff';
  input.style.border = '1px solid rgba(255,255,255,0.12)';
  input.style.width = '100%';
  input.style.minHeight = '48px';
  input.style.padding = '0 1rem';

  const button = document.createElement('button');
  button.className = 'button';
  button.textContent = 'Submit';
  button.addEventListener('click', async () => {
    const answer = input.value.trim();
    const valid = await validatePuzzle(puzzle, answer);
    terminal.innerHTML = `<p>${valid ? 'ACCESS GRANTED.' : 'ACCESS DENIED. PLEASE TRY AGAIN.'}</p>`;
    if (valid) {
      await wait(800);
      nextStage();
    }
  });

  const backButton = document.createElement('button');
  backButton.className = 'button secondary';
  backButton.textContent = 'Back';
  backButton.addEventListener('click', () => {
    if (state.stage > 1) {
      state.stage -= 1;
      buildStageForIndex(state.stage - 1);
      reflectMemoryPanel('Returning to previous memory state...');
    } else {
      initStageOne();
    }
  });

  const puzzleMessage = puzzle.cipherText
    || puzzle.scrambled
    || (puzzle.coordinates || []).join(' / ')
    || (puzzle.fragments ? puzzle.fragments.join(' · ') : '')
    || 'Awaiting input...';

  terminal.innerHTML = `<p>${puzzleMessage}</p><p><em>${puzzle.hint || ''}</em></p>`;
  actions.appendChild(input);
  actions.appendChild(button);
  actions.appendChild(backButton);
  return wrapper;
}

async function validatePuzzle(puzzle, answer) {
  try {
    const response = await fetch('/api/fastapi/validate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ stage: puzzle.stage, answer }),
    });
    const data = await response.json();
    return data?.valid;
  } catch (error) {
    return false;
  }
}

function initStageOne() {
  const stage = createStageIntro();
  appendStage(stage);
  const statsPanel = createPanel('SYSTEM STATISTICS', buildStats(state.config.subjectStats));
  const memoryPanel = createPanel('MISSION LOG', createTerminalLines(['CREATOR ONLY FILES DETECTED...', 'ANALYSIS STREAM OPEN...']));
  elements.statsBlock.innerHTML = '';
  elements.statsBlock.appendChild(statsPanel);
  elements.memoryBlock.innerHTML = '';
  elements.memoryBlock.appendChild(memoryPanel);
}

function initMissionStage() {
  state.stage = 1;
  state.stageHistory.push(state.stage);
  buildStageForIndex(0);
  reflectMemoryPanel('Unlocking hidden archives...');
}

function buildStageForIndex(index) {
  const currentPuzzle = state.config.puzzles[index];
  const stage = createPuzzleStage(currentPuzzle);
  appendStage(stage);
  createStageFooter(currentPuzzle);
}

function createStageFooter(puzzle) {
  const stageHint = document.createElement('div');
  stageHint.className = 'memory-card';
  stageHint.innerHTML = `<p>${puzzle.description}</p>`;
  elements.memoryBlock.innerHTML = '';
  elements.memoryBlock.appendChild(createPanel('CURRENT OBJECTIVE', stageHint));
}

function nextStage() {
  if (state.stage < state.config.puzzles.length) {
    state.stage += 1;
    buildStageForIndex(state.stage - 1);
    if (state.stage === 2) {
      reflectMemoryPanel('CREATOR REFERENCES INCREASING...');
      switchMusic(state.config.audioTracks[1]?.id);
    }
    if (state.stage === 3) {
      reflectMemoryPanel('UNUSUAL TIMESTAMPS DETECTED...');
    }
    if (state.stage === 4) {
      reflectMemoryPanel('CLASSIFIED RECORDING UNLOCKED...');
    }
  } else {
    triggerReveal();
  }
}

function reflectMemoryPanel(message) {
  elements.memoryBlock.innerHTML = '';
  elements.memoryBlock.appendChild(createPanel('SYSTEM OBSERVATION', createTerminalLines([message])));
}

function switchMusic(trackId) {
  if (!trackId) return;
  state.trackSelect.value = trackId;
  selectTrack(trackId);
}

function buildRevealStage() {
  const stage = document.createElement('article');
  stage.className = 'stage-card';
  stage.innerHTML = `<div class="panel-grid"><h2>${state.config.hiddenRecording.title}</h2><p>${state.config.hiddenRecording.description}</p></div>`;
  appendStage(stage);
  elements.memoryBlock.innerHTML = '';
  elements.memoryBlock.appendChild(createPanel('CREATOR PROFILE', createTerminalLines(state.config.hiddenRecording.profile.map((line) => `${line.label}: ${line.value}`))));
  elements.statsBlock.innerHTML = '';
}

function buildFirstMemoryStage() {
  const stage = document.createElement('article');
  stage.className = 'stage-card';
  stage.innerHTML = `
    <div class="panel-grid">
      <h2>${state.config.firstMemoryFile.title}</h2>
      <div class="letter-box">${state.config.firstMemoryFile.lines.map((line) => `<p>${line}</p>`).join('')}</div>
      <div class="stage-actions"></div>
    </div>
  `;
  const actions = stage.querySelector('.stage-actions');
  const button = document.createElement('button');
  button.className = 'button';
  button.textContent = 'Continue to revelation';
  button.addEventListener('click', () => revealSecondMystery(stage));
  actions.appendChild(button);
  appendStage(stage);
  elements.memoryBlock.innerHTML = '';
  elements.memoryBlock.appendChild(createPanel('PROJECT FILE', createTerminalLines(['PROJECT: FIRST MEMORY IS CONSTRUCTED BY CREATOR OBSERVATIONS...', 'THIS SYSTEM IS BUILT FROM SMALL, HONEST MOMENTS.'])));
}

function revealSecondMystery(stage) {
  stage.innerHTML = `
    <div class="panel-grid">
      <h2>FINAL TRANSMISSION</h2>
      <p>${state.config.reveal.summary.join(' ')}</p>
      <div class="stage-actions"></div>
    </div>
  `;
  const actions = stage.querySelector('.stage-actions');
  const button = document.createElement('button');
  button.className = 'button';
  button.textContent = 'Open the final file';
  button.addEventListener('click', endRevealStage);
  actions.appendChild(button);
}

function endRevealStage() {
  buildLoveLetterStage();
}

function buildLoveLetterStage() {
  const stage = document.createElement('article');
  stage.className = 'stage-card';
  const formatted = state.config.loveLetter.replace(/\n/g, '<br><br>');
  stage.innerHTML = `
    <div class="panel-grid">
      <h2>LOVE LETTER</h2>
      <div class="letter-box"><p>${formatted}</p></div>
      <div class="stage-actions"></div>
    </div>
  `;
  const actions = stage.querySelector('.stage-actions');
  const button = document.createElement('button');
  button.className = 'button';
  button.textContent = 'Reveal the final transmission';
  button.addEventListener('click', finalizeExperience);
  actions.appendChild(button);
  appendStage(stage);
  elements.memoryBlock.innerHTML = '';
  elements.memoryBlock.appendChild(createPanel('TIMELINE', createTimelinePanel()));
}

function finalizeExperience() {
  const stage = document.createElement('article');
  stage.className = 'stage-card stage-end';
  stage.innerHTML = `
    <div class="panel-grid">
      <h2>FINAL TRANSMISSION</h2>
      <p>All data streams are collapsing... only two names remain.</p>
      <div class="terminal-box"><p>${state.config.yourName}</p><p>${state.config.herName}</p></div>
      <div class="final-question">${state.config.finalQuestion}</div>
      <div class="stage-actions"></div>
    </div>
  `;
  const actions = stage.querySelector('.stage-actions');
  state.config.choices.forEach((choice) => {
    actions.appendChild(createChoiceCard(choice));
  });
  appendStage(stage);
  elements.memoryBlock.innerHTML = '';
  elements.memoryBlock.appendChild(createPanel('CONCLUSION', createTerminalLines(['After all that technology, the answer is very simple.'])));
  transitionToWarmTheme();
  revealHiddenSymbol();
}

function transitionToWarmTheme() {
  document.documentElement.style.setProperty('--bg', '#030511');
  document.documentElement.style.setProperty('--panel', 'rgba(18, 14, 30, 0.76)');
  document.documentElement.style.setProperty('--accent', '#f6c17f');
  document.documentElement.style.setProperty('--accent2', '#f0a2c7');
  document.documentElement.style.setProperty('--border', 'rgba(255, 255, 255, 0.14)');
  document.documentElement.style.setProperty('--glass', 'rgba(22, 16, 38, 0.62)');
  document.body.style.background = 'radial-gradient(circle at top, rgba(248, 208, 117, 0.08), transparent 18%), linear-gradient(180deg, #020515, #060c1c)';
  switchMusic(state.config.audioTracks[2]?.id);
}

function endExperience(choice) {
  const stage = document.createElement('article');
  stage.className = 'stage-card';
  stage.innerHTML = `
    <div class="panel-grid">
      <h2>${choice.response}</h2>
      <p>${choice.id === 'yes' ? 'The system celebrates the beginning.' : 'Respect and patience are built into the protocol.'}</p>
    </div>
  `;
  appendStage(stage);
  if (choice.id === 'yes') {
    confettiCelebration();
  }
}

function confettiCelebration() {
  const confetti = document.createElement('div');
  confetti.style.position = 'fixed';
  confetti.style.inset = '0';
  confetti.style.pointerEvents = 'none';
  confetti.style.zIndex = '200';
  document.body.appendChild(confetti);
  const particles = Array.from({ length: 80 }, () => {
    const dot = document.createElement('div');
    dot.style.position = 'absolute';
    dot.style.width = '10px';
    dot.style.height = '10px';
    dot.style.borderRadius = '50%';
    dot.style.background = `radial-gradient(circle, rgba(255, 214, 153, 1), rgba(248, 114, 237, 0.9))`;
    dot.style.left = `${Math.random() * 100}%`;
    dot.style.top = '100%';
    dot.style.opacity = '0';
    confetti.appendChild(dot);
    return dot;
  });

  particles.forEach((particle, index) => {
    const delay = index * 20;
    setTimeout(() => {
      particle.animate([
        { transform: 'translateY(0) scale(0.7)', opacity: 0 },
        { transform: `translateY(-${220 + Math.random() * 120}px) translateX(${Math.random() * 80 - 40}px) scale(1)`, opacity: 1 },
        { transform: `translateY(-${420 + Math.random() * 160}px) translateX(${Math.random() * 120 - 60}px) scale(0.6)`, opacity: 0 }
      ], {
        duration: 2500 + Math.random() * 600,
        easing: 'ease-out'
      });
    }, delay);
  });

  setTimeout(() => confetti.remove(), 3400);
}

async function triggerReveal() {
  buildRevealStage();
  await wait(1600);
  buildFirstMemoryStage();
}

async function initializeApp() {
  state.config = await fetchConfig();
  setTitle();
  buildTrackOptions();
  await loadAudio();
  elements.trackSelect.addEventListener('change', (event) => selectTrack(event.target.value));
  elements.musicToggle.addEventListener('click', toggleMute);
  elements.logo.addEventListener('click', () => {
    state.easterEggClicks += 1;
    if (state.easterEggClicks === 3) showEasterEgg();
  });
  runBootSequence();
}

window.addEventListener('resize', resize);
window.addEventListener('pointermove', (event) => {
  pointer.x = (event.clientX / window.innerWidth - 0.5) * 2;
  pointer.y = (event.clientY / window.innerHeight - 0.5) * 2;
});
resize();
requestAnimationFrame(animate);
initializeApp();
