const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const W = canvas.width;
const H = canvas.height;
const CX = W / 2;
const CY = H / 2;

function drawOutfield() {
  // Base radial grass gradient
  const grassGrad = ctx.createRadialGradient(CX, CY, 40, CX, CY, 460);
  grassGrad.addColorStop(0, '#44ab52');
  grassGrad.addColorStop(0.55, '#2f853a');
  grassGrad.addColorStop(1, '#1c5423');
  ctx.fillStyle = grassGrad;
  ctx.fillRect(0, 0, W, H);

  // Mowed grass stripes
  const stripeWidth = 40;
  for (let x = 0; x < W; x += stripeWidth) {
    if ((x / stripeWidth) % 2 === 0) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.045)';
    } else {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.04)';
    }
    ctx.fillRect(x, 0, stripeWidth, H);
  }

  // Subtle stadium vignette around the edges
  const vignette = ctx.createRadialGradient(CX, CY, 220, CX, CY, 470);
  vignette.addColorStop(0, 'rgba(0, 0, 0, 0)');
  vignette.addColorStop(1, 'rgba(8, 24, 10, 0.45)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, W, H);
}

const LEVELS = {
  1: {
    name: 'Level 1 · Beginner',
    duration: 60,
    ballSpeed: 1.5,
    lineSpread: 16,
    hitRangeX: 36,
    hitMinY: -32,
    hitMaxY: 22,
    zones: [
      { label: '2', runs: 2, startAngle: Math.PI, endAngle: Math.PI * 1.32, color: 'rgba(90, 200, 250, 0.28)', border: 'rgba(90, 200, 250, 0.9)' },
      { label: '4', runs: 4, startAngle: Math.PI * 1.32, endAngle: Math.PI * 1.44, color: 'rgba(92, 242, 122, 0.28)', border: 'rgba(92, 242, 122, 0.9)' },
      { label: '6', runs: 6, startAngle: Math.PI * 1.44, endAngle: Math.PI * 1.56, color: 'rgba(245, 185, 66, 0.32)', border: 'rgba(245, 185, 66, 0.95)' },
      { label: '4', runs: 4, startAngle: Math.PI * 1.56, endAngle: Math.PI * 1.68, color: 'rgba(92, 242, 122, 0.28)', border: 'rgba(92, 242, 122, 0.9)' },
      { label: '2', runs: 2, startAngle: Math.PI * 1.68, endAngle: Math.PI * 2, color: 'rgba(90, 200, 250, 0.28)', border: 'rgba(90, 200, 250, 0.9)' },
    ],
  },
  2: {
    name: 'Level 2 · Pro',
    duration: 40,
    ballSpeed: 2.8,
    lineSpread: 32,
    swingMax: 0,
    hitRangeX: 28,
    hitMinY: -24,
    hitMaxY: 16,
    zones: [
      { label: '2', runs: 2, startAngle: Math.PI * 1.08, endAngle: Math.PI * 1.24, color: 'rgba(90, 200, 250, 0.22)', border: 'rgba(90, 200, 250, 0.85)' },
      { label: '4', runs: 4, startAngle: Math.PI * 1.30, endAngle: Math.PI * 1.38, color: 'rgba(92, 242, 122, 0.22)', border: 'rgba(92, 242, 122, 0.85)' },
      { label: '6', runs: 6, startAngle: Math.PI * 1.46, endAngle: Math.PI * 1.54, color: 'rgba(245, 185, 66, 0.28)', border: 'rgba(245, 185, 66, 0.95)' },
      { label: '4', runs: 4, startAngle: Math.PI * 1.62, endAngle: Math.PI * 1.70, color: 'rgba(92, 242, 122, 0.22)', border: 'rgba(92, 242, 122, 0.85)' },
      { label: '2', runs: 2, startAngle: Math.PI * 1.76, endAngle: Math.PI * 1.92, color: 'rgba(90, 200, 250, 0.22)', border: 'rgba(90, 200, 250, 0.85)' },
    ],
  },
  3: {
    name: 'Level 3 · Champion',
    duration: 35,
    ballSpeed: 3.6,
    lineSpread: 36,
    swingMax: 0.75, // Incoming ball curves/changes direction horizontally
    hitRangeX: 25,
    hitMinY: -22,
    hitMaxY: 14,
    zones: [
      { label: '2', runs: 2, startAngle: Math.PI * 1.12, endAngle: Math.PI * 1.22, color: 'rgba(90, 200, 250, 0.22)', border: 'rgba(90, 200, 250, 0.85)' },
      { label: '4', runs: 4, startAngle: Math.PI * 1.32, endAngle: Math.PI * 1.37, color: 'rgba(92, 242, 122, 0.24)', border: 'rgba(92, 242, 122, 0.9)' },
      { label: '6', runs: 6, startAngle: Math.PI * 1.47, endAngle: Math.PI * 1.53, color: 'rgba(245, 185, 66, 0.30)', border: 'rgba(245, 185, 66, 0.95)' },
      { label: '4', runs: 4, startAngle: Math.PI * 1.63, endAngle: Math.PI * 1.68, color: 'rgba(92, 242, 122, 0.24)', border: 'rgba(92, 242, 122, 0.9)' },
      { label: '2', runs: 2, startAngle: Math.PI * 1.78, endAngle: Math.PI * 1.88, color: 'rgba(90, 200, 250, 0.22)', border: 'rgba(90, 200, 250, 0.85)' },
    ],
  },
  4: {
    name: 'Level 4 · Legend',
    duration: 30,
    ballSpeed: 4.3,
    lineSpread: 40,
    swingMax: 1.05,
    hitRangeX: 22,
    hitMinY: -20,
    hitMaxY: 13,
    zones: [
      { label: '2', runs: 2, startAngle: Math.PI * 1.14, endAngle: Math.PI * 1.21, color: 'rgba(90, 200, 250, 0.22)', border: 'rgba(90, 200, 250, 0.85)' },
      { label: '4', runs: 4, startAngle: Math.PI * 1.33, endAngle: Math.PI * 1.37, color: 'rgba(92, 242, 122, 0.26)', border: 'rgba(92, 242, 122, 0.95)' },
      { label: '6', runs: 6, startAngle: Math.PI * 1.48, endAngle: Math.PI * 1.52, color: 'rgba(245, 185, 66, 0.32)', border: 'rgba(245, 185, 66, 0.98)' },
      { label: '4', runs: 4, startAngle: Math.PI * 1.63, endAngle: Math.PI * 1.67, color: 'rgba(92, 242, 122, 0.26)', border: 'rgba(92, 242, 122, 0.95)' },
      { label: '2', runs: 2, startAngle: Math.PI * 1.79, endAngle: Math.PI * 1.86, color: 'rgba(90, 200, 250, 0.22)', border: 'rgba(90, 200, 250, 0.85)' },
    ],
  },
  5: {
    name: 'Level 5 · Master',
    duration: 25,
    ballSpeed: 5.2,
    lineSpread: 44,
    swingMax: 1.3,
    hitRangeX: 20,
    hitMinY: -19,
    hitMaxY: 12,
    zones: [
      { label: '2', runs: 2, startAngle: Math.PI * 1.15, endAngle: Math.PI * 1.20, color: 'rgba(90, 200, 250, 0.24)', border: 'rgba(90, 200, 250, 0.9)' },
      { label: '4', runs: 4, startAngle: Math.PI * 1.34, endAngle: Math.PI * 1.375, color: 'rgba(92, 242, 122, 0.28)', border: 'rgba(92, 242, 122, 0.95)' },
      { label: '6', runs: 6, startAngle: Math.PI * 1.485, endAngle: Math.PI * 1.515, color: 'rgba(245, 185, 66, 0.34)', border: 'rgba(245, 185, 66, 1)' },
      { label: '4', runs: 4, startAngle: Math.PI * 1.625, endAngle: Math.PI * 1.66, color: 'rgba(92, 242, 122, 0.28)', border: 'rgba(92, 242, 122, 0.95)' },
      { label: '2', runs: 2, startAngle: Math.PI * 1.80, endAngle: Math.PI * 1.85, color: 'rgba(90, 200, 250, 0.24)', border: 'rgba(90, 200, 250, 0.9)' },
    ],
  },
};

let currentLevelNumber = 1;
let currentLevel = LEVELS[currentLevelNumber];
let SCORING_ZONES = currentLevel.zones;

function drawScoringZones() {
  const outerRx = 365;
  const outerRy = 193;
  const innerRx = 290;
  const innerRy = 152;

  SCORING_ZONES.forEach((zone) => {
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(CX, CY, outerRx, outerRy, 0, zone.startAngle, zone.endAngle);
    ctx.ellipse(CX, CY, innerRx, innerRy, 0, zone.endAngle, zone.startAngle, true);
    ctx.closePath();

    ctx.fillStyle = zone.color;
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = zone.border;
    ctx.stroke();

    // Label in the center of each zone wedge
    const midAngle = (zone.startAngle + zone.endAngle) / 2;
    const lx = CX + Math.cos(midAngle) * ((outerRx + innerRx) / 2);
    const ly = CY + Math.sin(midAngle) * ((outerRy + innerRy) / 2);

    ctx.font = 'bold 14px "Segoe UI", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(zone.label, lx, ly);
    ctx.restore();
  });
}

function drawBoundaryAndCircles() {
  const outerRx = 368;
  const outerRy = 196;

  // Dark rope shadow
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(CX, CY, outerRx, outerRy, 0, 0, Math.PI * 2);
  ctx.lineWidth = 8;
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.22)';
  ctx.stroke();

  // Crisp white boundary rope
  ctx.beginPath();
  ctx.ellipse(CX, CY, outerRx, outerRy, 0, 0, Math.PI * 2);
  ctx.lineWidth = 4;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
  ctx.stroke();

  // Inner 30-yard dashed circle
  ctx.beginPath();
  ctx.ellipse(CX, CY, 215, 132, 0, 0, Math.PI * 2);
  ctx.setLineDash([10, 8]);
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  // Small boundary markers around the oval
  const markerCount = 16;
  for (let i = 0; i < markerCount; i++) {
    const angle = (i / markerCount) * Math.PI * 2;
    const mx = CX + Math.cos(angle) * (outerRx + 1);
    const my = CY + Math.sin(angle) * (outerRy + 1);

    ctx.beginPath();
    ctx.arc(mx, my, 4, 0, Math.PI * 2);
    ctx.fillStyle = i % 2 === 0 ? '#f5b942' : '#ffffff';
    ctx.fill();
  }
}

function drawPitch() {
  const pitchW = 74;
  const pitchH = 236;
  const px = CX - pitchW / 2;
  const py = CY - pitchH / 2;

  // Ground shadow under pitch edge
  ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
  ctx.fillRect(px - 2, py + 2, pitchW + 4, pitchH + 2);

  // Subtle green square apron around the pitch
  ctx.fillStyle = 'rgba(78, 178, 88, 0.35)';
  ctx.fillRect(px - 10, py - 8, pitchW + 20, pitchH + 16);

  // Clay pitch strip with horizontal shading
  const pitchGrad = ctx.createLinearGradient(px, py, px + pitchW, py);
  pitchGrad.addColorStop(0, '#c2a36e');
  pitchGrad.addColorStop(0.2, '#d9bf8e');
  pitchGrad.addColorStop(0.5, '#e5cf9f');
  pitchGrad.addColorStop(0.8, '#d9bf8e');
  pitchGrad.addColorStop(1, '#c2a36e');
  ctx.fillStyle = pitchGrad;
  ctx.fillRect(px, py, pitchW, pitchH);

  // Subtle pitch border
  ctx.strokeStyle = 'rgba(138, 108, 60, 0.5)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(px, py, pitchW, pitchH);

  // Light footmark / wear patches near both ends
  ctx.fillStyle = 'rgba(138, 105, 58, 0.22)';
  ctx.beginPath();
  ctx.ellipse(CX, py + 42, 16, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.ellipse(CX, py + pitchH - 42, 16, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  // Crease lines (popping & bowling + return creases)
  const topPopY = py + 38;
  const botPopY = py + pitchH - 38;
  const topBowlY = py + 22;
  const botBowlY = py + pitchH - 22;

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
  ctx.lineWidth = 2;

  // Top creases
  ctx.beginPath();
  ctx.moveTo(px - 10, topPopY);
  ctx.lineTo(px + pitchW + 10, topPopY);
  ctx.moveTo(px + 2, topBowlY);
  ctx.lineTo(px + pitchW - 2, topBowlY);
  ctx.moveTo(px + 2, topBowlY);
  ctx.lineTo(px + 2, topPopY);
  ctx.moveTo(px + pitchW - 2, topBowlY);
  ctx.lineTo(px + pitchW - 2, topPopY);
  ctx.stroke();

  // Bottom creases
  ctx.beginPath();
  ctx.moveTo(px - 10, botPopY);
  ctx.lineTo(px + pitchW + 10, botPopY);
  ctx.moveTo(px + 2, botBowlY);
  ctx.lineTo(px + pitchW - 2, botBowlY);
  ctx.moveTo(px + 2, botBowlY);
  ctx.lineTo(px + 2, botPopY);
  ctx.moveTo(px + pitchW - 2, botBowlY);
  ctx.lineTo(px + pitchW - 2, botPopY);
  ctx.stroke();
}

function drawWickets(centerX, baseY) {
  const stumpOffsets = [-9, 0, 9];
  const stumpWidth = 3.5;
  const stumpHeight = 14;

  // Shadow behind stumps
  ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
  ctx.beginPath();
  ctx.ellipse(centerX + 3, baseY + 2, 13, 3, 0, 0, Math.PI * 2);
  ctx.fill();

  // Three wooden stumps
  stumpOffsets.forEach((offset) => {
    const sx = centerX + offset - stumpWidth / 2;
    const sy = baseY - stumpHeight;

    ctx.fillStyle = '#f8f0d8';
    ctx.strokeStyle = '#8a6d3b';
    ctx.lineWidth = 1;
    ctx.fillRect(sx, sy, stumpWidth, stumpHeight);
    ctx.strokeRect(sx, sy, stumpWidth, stumpHeight);
  });

  // Bails resting on top of the stumps
  ctx.fillStyle = '#e5b557';
  ctx.strokeStyle = '#8a6d3b';
  ctx.lineWidth = 0.8;
  ctx.fillRect(centerX - 10, baseY - stumpHeight - 2.5, 9, 2.5);
  ctx.strokeRect(centerX - 10, baseY - stumpHeight - 2.5, 9, 2.5);
  ctx.fillRect(centerX + 1, baseY - stumpHeight - 2.5, 9, 2.5);
  ctx.strokeRect(centerX + 1, baseY - stumpHeight - 2.5, 9, 2.5);
}

function drawBatsman(x, y, swingAngle = 0) {
  ctx.save();
  ctx.translate(x, y);

  // Ground shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
  ctx.beginPath();
  ctx.ellipse(2, 16, 13, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Legs with white batting pads
  ctx.fillStyle = '#f4f6f8';
  ctx.strokeStyle = '#9aa5b1';
  ctx.lineWidth = 1;
  // Back pad
  ctx.beginPath();
  ctx.roundRect(-8, 1, 7, 14, 2);
  ctx.fill();
  ctx.stroke();
  // Front pad
  ctx.beginPath();
  ctx.roundRect(1, 2, 7, 14, 2);
  ctx.fill();
  ctx.stroke();

  // Torso (team jersey)
  ctx.fillStyle = '#1e5aa8';
  ctx.strokeStyle = '#0f3669';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.roundRect(-9, -15, 18, 18, 4);
  ctx.fill();
  ctx.stroke();

  // Jersey collar / stripe accent
  ctx.fillStyle = '#f5b942';
  ctx.fillRect(-3, -15, 6, 4);
  ctx.fillRect(-9, -6, 18, 2.5);

  // Cricket bat (angled in batting stance, swings on Space)
  ctx.save();
  ctx.translate(9, -4);
  ctx.rotate(0.45 + swingAngle);
  // Handle
  ctx.fillStyle = '#222';
  ctx.fillRect(-1.5, -10, 3, 10);
  // Blade
  ctx.fillStyle = '#d9b37c';
  ctx.strokeStyle = '#8a6636';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(-3.5, 0, 7, 22, 1.5);
  ctx.fill();
  ctx.stroke();
  // Bat grip / sweet spot stripe
  ctx.fillStyle = '#c94a38';
  ctx.fillRect(-3.5, 6, 7, 2.5);
  ctx.restore();

  // Arms / gloves holding bat
  ctx.strokeStyle = '#1e5aa8';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(7, -11);
  ctx.lineTo(10, -4);
  ctx.moveTo(-7, -11);
  ctx.lineTo(5, -5);
  ctx.stroke();

  // White batting gloves
  ctx.fillStyle = '#f4f6f8';
  ctx.beginPath();
  ctx.arc(10, -4, 3, 0, Math.PI * 2);
  ctx.arc(6, -5, 2.8, 0, Math.PI * 2);
  ctx.fill();

  // Head & helmet
  ctx.fillStyle = '#163f78';
  ctx.beginPath();
  ctx.arc(0, -23, 8.5, 0, Math.PI * 2);
  ctx.fill();

  // Helmet stripe
  ctx.fillStyle = '#f5b942';
  ctx.fillRect(-1.5, -31.5, 3, 10);

  // Visor / grille
  ctx.fillStyle = '#0d264a';
  ctx.fillRect(-6.5, -23, 13, 3.5);
  ctx.strokeStyle = '#d9e2ec';
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(-5, -20.5);
  ctx.lineTo(5, -20.5);
  ctx.stroke();

  ctx.restore();
}

function drawCricketBall(x, y, radius = 6.5) {
  ctx.save();
  ctx.translate(x, y);

  // Ground shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.32)';
  ctx.beginPath();
  ctx.ellipse(1.5, radius - 0.5, radius * 0.95, radius * 0.42, 0, 0, Math.PI * 2);
  ctx.fill();

  // Red leather sphere
  const ballGrad = ctx.createRadialGradient(-2, -2, 1, 0, 0, radius);
  ballGrad.addColorStop(0, '#ff5c5c');
  ballGrad.addColorStop(0.5, '#c62828');
  ballGrad.addColorStop(1, '#7a1111');
  ctx.fillStyle = ballGrad;
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.fill();

  // Crisp stitched seam
  ctx.save();
  ctx.rotate(-0.55);
  ctx.strokeStyle = 'rgba(255, 248, 232, 0.92)';
  ctx.lineWidth = 1.2;
  ctx.setLineDash([2, 1.5]);
  ctx.beginPath();
  ctx.ellipse(0, 0, radius * 0.95, radius * 0.32, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  // Specular highlight
  ctx.fillStyle = 'rgba(255, 255, 255, 0.42)';
  ctx.beginPath();
  ctx.arc(-radius * 0.32, -radius * 0.32, radius * 0.24, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

const PITCH_WIDTH = 74;
const PITCH_LEFT = CX - PITCH_WIDTH / 2;
const PITCH_RIGHT = CX + PITCH_WIDTH / 2;

const batsman = {
  x: CX - 20,
  y: CY + 78,
  speed: 3.5,
  halfWidth: 11,
  swingTimer: 0,
  swingDuration: 18,
};

const ball = {
  x: CX,
  y: CY - 82,
  radius: 6.5,
  speed: currentLevel.ballSpeed,
  vx: 0,
  vy: currentLevel.ballSpeed,
  hit: false,
  scored: false,
  startY: CY - 82,
  endY: CY + 130,
  resetTimer: 0,
};

function resetBall() {
  ball.x = CX + (Math.random() * currentLevel.lineSpread - currentLevel.lineSpread / 2);
  ball.y = ball.startY;
  const maxSwing = currentLevel.swingMax || 0;
  ball.vx = maxSwing > 0 ? Math.random() * maxSwing * 2 - maxSwing : 0;
  ball.vy = currentLevel.ballSpeed;
  ball.hit = false;
  ball.scored = false;
  ball.resetTimer = 0;
}

function triggerSwing() {
  if (batsman.swingTimer === 0) {
    batsman.swingTimer = batsman.swingDuration;
    playBatSwingSound();
  }
}

const runsEl = document.getElementById('runsValue');
const wicketsEl = document.getElementById('wicketsValue');
const ballsEl = document.getElementById('ballsValue');
const lastBallEl = document.getElementById('lastBallValue');
const timerEl = document.getElementById('timerValue');
const levelLabelEl = document.getElementById('levelLabel');
const levelSelectOverlay = document.getElementById('levelSelectOverlay');
const levelGridEl = document.getElementById('levelGrid');

const STORAGE_KEY = 'miniCricketUnlockedLevel';
let unlockedLevel = Math.min(5, Math.max(1, Number(localStorage.getItem(STORAGE_KEY)) || 1));

function renderLevelSelect() {
  levelGridEl.innerHTML = '';
  for (let i = 1; i <= 5; i++) {
    const level = LEVELS[i];
    const isUnlocked = i <= unlockedLevel;
    const btn = document.createElement('button');
    btn.className = 'level-card';
    btn.disabled = !isUnlocked;
    btn.innerHTML = `
      <span class="lvl-num">${i}</span>
      <span class="lvl-name">${level.name.split('·')[1].trim()}</span>
      <span class="lvl-meta">${level.duration}s · Spd ${level.ballSpeed}</span>
      <span class="lvl-status">${isUnlocked ? 'Play' : 'Locked'}</span>
    `;
    if (isUnlocked) {
      btn.addEventListener('click', () => {
        setLevel(i);
      });
    }
    levelGridEl.appendChild(btn);
  }
}

function showLevelSelect() {
  gameState.showLevelSelect = true;
  levelSelectOverlay.classList.remove('hidden');
  renderLevelSelect();
}

function hideLevelSelect() {
  gameState.showLevelSelect = false;
  levelSelectOverlay.classList.add('hidden');
}

let audioCtx = null;

function ensureAudio() {
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
}

function playBatSwingSound() {
  if (!audioCtx) return;
  const now = audioCtx.currentTime;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(220, now);
  osc.frequency.exponentialRampToValueAtTime(95, now + 0.1);
  gain.gain.setValueAtTime(0.08, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start(now);
  osc.stop(now + 0.11);
}

function playBallHitSound() {
  if (!audioCtx) return;
  const now = audioCtx.currentTime;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(520, now);
  osc.frequency.exponentialRampToValueAtTime(160, now + 0.08);
  gain.gain.setValueAtTime(0.24, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start(now);
  osc.stop(now + 0.1);
}

function playWicketSound() {
  if (!audioCtx) return;
  const now = audioCtx.currentTime;
  [360, 290, 210].forEach((freq, i) => {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    const start = now + i * 0.055;
    osc.type = 'square';
    osc.frequency.setValueAtTime(freq, start);
    osc.frequency.exponentialRampToValueAtTime(110, start + 0.09);
    gain.gain.setValueAtTime(0.11, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.1);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(start);
    osc.stop(start + 0.11);
  });
}

const STARTING_WICKETS = 3;

const gameState = {
  runs: 0,
  wickets: STARTING_WICKETS,
  balls: 0,
  timeLeft: currentLevel.duration,
  roundOver: false,
  showLevelSelect: true,
  endReason: "TIME'S UP!",
  feedbackText: '',
  feedbackColor: '#f5b942',
  feedbackTimer: 0,
};

let lastTimestamp = performance.now();

function updateScoreboard(lastBallLabel) {
  runsEl.textContent = `${gameState.runs}`;
  wicketsEl.textContent = `${gameState.wickets}`;
  ballsEl.textContent = `${gameState.balls}`;
  timerEl.textContent = `${Math.ceil(gameState.timeLeft)}s`;
  levelLabelEl.textContent = currentLevel.name;
  if (lastBallLabel !== undefined) {
    lastBallEl.textContent = lastBallLabel;
  }
}

function setLevel(levelNumber) {
  if (!LEVELS[levelNumber] || levelNumber > unlockedLevel) return;
  currentLevelNumber = levelNumber;
  currentLevel = LEVELS[levelNumber];
  SCORING_ZONES = currentLevel.zones;
  hideLevelSelect();
  restartRound();
}

function restartRound() {
  gameState.runs = 0;
  gameState.wickets = STARTING_WICKETS;
  gameState.balls = 0;
  gameState.timeLeft = currentLevel.duration;
  gameState.roundOver = false;
  gameState.endReason = "TIME'S UP!";
  gameState.feedbackText = '';
  gameState.feedbackTimer = 0;
  batsman.x = CX - 20;
  batsman.swingTimer = 0;
  lastTimestamp = performance.now();
  resetBall();
  updateScoreboard('-');
}

function drawRoundOver() {
  ctx.save();
  ctx.fillStyle = 'rgba(10, 22, 14, 0.78)';
  ctx.fillRect(0, 0, W, H);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.fillStyle = gameState.endReason === 'ALL OUT!' ? '#ff5c5c' : '#f5b942';
  ctx.font = 'bold 34px "Segoe UI", Arial, sans-serif';
  ctx.fillText(gameState.endReason, CX, CY - 46);

  ctx.fillStyle = '#f4f7f4';
  ctx.font = '18px "Segoe UI", Arial, sans-serif';
  ctx.fillText(
    `Runs: ${gameState.runs}   |   Wickets: ${gameState.wickets}   |   Balls: ${gameState.balls}`,
    CX,
    CY + 4
  );

  ctx.fillStyle = '#b7cbbd';
  ctx.font = '15px "Segoe UI", Arial, sans-serif';
  ctx.fillText('Press R to Restart  ·  Press L for Levels', CX, CY + 46);
  ctx.restore();
}

function showFeedback(text, color = '#f5b942', duration = 70) {
  gameState.feedbackText = text;
  gameState.feedbackColor = color;
  gameState.feedbackTimer = duration;
}

function drawFeedback() {
  if (gameState.feedbackTimer <= 0 || !gameState.feedbackText) return;

  const alpha = Math.min(1, gameState.feedbackTimer / 20);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.font = 'bold 20px "Segoe UI", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
  ctx.fillText(gameState.feedbackText, CX + 1.5, CY - 14 + 1.5);
  ctx.fillStyle = gameState.feedbackColor;
  ctx.fillText(gameState.feedbackText, CX, CY - 14);
  ctx.restore();
}

function checkBatHit() {
  if (ball.hit || ball.resetTimer > 0) return;

  const dx = ball.x - batsman.x;
  const dy = ball.y - batsman.y;

  // Hit window tuned by current level (wider for Level 1 beginners)
  if (
    Math.abs(dx) <= currentLevel.hitRangeX &&
    dy >= currentLevel.hitMinY &&
    dy <= currentLevel.hitMaxY
  ) {
    ball.hit = true;
    playBallHitSound();
    gameState.balls += 1;
    updateScoreboard('HIT');

    // Measure shot timing against the sweet spot slightly in front of the batsman
    const sweetSpotOffset = -6;
    const timingError = Math.abs(dy - sweetSpotOffset);

    let runs = 1;
    let power = 3.2;
    let label = '1 RUN';
    let color = '#ff9f43';

    if (timingError <= 5) {
      power = 7.4;
      label = 'PERFECT HIT!';
      color = '#f5b942';
    } else if (timingError <= 11) {
      power = 6.2;
      label = 'GOOD HIT!';
      color = '#5cf27a';
    } else if (timingError <= 17) {
      power = 4.6;
      label = 'OKAY HIT';
      color = '#f4f7f4';
    } else {
      power = 3.2;
      label = 'WEAK HIT';
      color = '#ff9f43';
    }

    showFeedback(label, color);

    ball.vx = dx * 0.22 + (Math.random() * 1.4 - 0.7);
    ball.vy = -power;
  }
}

function checkScoringZone() {
  if (!ball.hit || ball.scored) return;

  // Normalize position relative to the inner scoring ring
  const nx = (ball.x - CX) / 290;
  const ny = (ball.y - CY) / 152;
  const distSq = nx * nx + ny * ny;

  if (distSq >= 1) {
    let angle = Math.atan2(ball.y - CY, ball.x - CX);
    if (angle < 0) angle += Math.PI * 2;

    const matchedZone = SCORING_ZONES.find(
      (z) => angle >= z.startAngle && angle < z.endAngle
    );

    const runs = matchedZone ? matchedZone.runs : 1;
    const color = matchedZone ? matchedZone.border : '#ff9f43';

    ball.scored = true;
    gameState.runs += runs;
    updateScoreboard(`${runs}`);
    showFeedback(`+${runs} ${runs === 1 ? 'RUN' : 'RUNS'}!`, color);
  }
}

function checkWicketHit() {
  if (ball.hit || ball.resetTimer > 0) return false;

  const stumpCenterX = CX;
  const stumpBaseY = CY + 96;
  const hitX = Math.abs(ball.x - stumpCenterX) <= 13;
  const hitY = ball.y >= stumpBaseY - 14 && ball.y <= stumpBaseY + 2;

  if (hitX && hitY) {
    playWicketSound();
    gameState.wickets = Math.max(0, gameState.wickets - 1);
    gameState.balls += 1;
    updateScoreboard('W');
    showFeedback('WICKET!', '#ff5c5c', 80);
    ball.resetTimer = 50;

    if (gameState.wickets === 0) {
      gameState.roundOver = true;
      gameState.endReason = 'ALL OUT!';
    }
    return true;
  }

  return false;
}

function updateBall() {
  if (ball.resetTimer > 0) {
    ball.resetTimer -= 1;
    if (ball.resetTimer === 0) {
      resetBall();
    }
    return;
  }

  ball.x += ball.vx;
  ball.y += ball.vy;

  if (checkWicketHit() || checkObstacleHit()) {
    return;
  }

  checkScoringZone();

  // Reset after a hit leaves the field or a missed ball passes the crease
  if (
    ball.y > ball.endY ||
    ball.y < -20 ||
    ball.x < -20 ||
    ball.x > W + 20
  ) {
    if (!ball.hit) {
      gameState.balls += 1;
      updateScoreboard('0');
    }
    ball.resetTimer = 45;
  }
}

const keys = {
  ArrowLeft: false,
  ArrowRight: false,
};

window.addEventListener('keydown', (event) => {
  ensureAudio();
  if (event.key === 'l' || event.key === 'L') {
    showLevelSelect();
    return;
  }
  if (gameState.showLevelSelect) {
    if (['1', '2', '3', '4', '5'].includes(event.key)) {
      setLevel(Number(event.key));
    }
    return;
  }
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    keys[event.key] = true;
  } else if (event.code === 'Space' && !gameState.roundOver) {
    event.preventDefault();
    triggerSwing();
  } else if ((event.key === 'r' || event.key === 'R') && gameState.roundOver) {
    restartRound();
  } else if (['1', '2', '3', '4', '5'].includes(event.key)) {
    setLevel(Number(event.key));
  }
});

window.addEventListener('keyup', (event) => {
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    keys[event.key] = false;
  }
});

function updateBatsman() {
  if (keys.ArrowLeft) {
    batsman.x -= batsman.speed;
  }
  if (keys.ArrowRight) {
    batsman.x += batsman.speed;
  }

  const minX = PITCH_LEFT + batsman.halfWidth;
  const maxX = PITCH_RIGHT - batsman.halfWidth;
  batsman.x = Math.max(minX, Math.min(maxX, batsman.x));

  if (batsman.swingTimer > 0) {
    batsman.swingTimer -= 1;
    // Check collision during the active middle of the swing
    if (batsman.swingTimer > 4 && batsman.swingTimer < batsman.swingDuration - 2) {
      checkBatHit();
    }
  }

  if (gameState.feedbackTimer > 0) {
    gameState.feedbackTimer -= 1;
  }
}

function getBatSwingAngle() {
  if (batsman.swingTimer === 0) return 0;
  const progress = 1 - batsman.swingTimer / batsman.swingDuration;
  return Math.sin(progress * Math.PI) * -2.1;
}

const OBSTACLES = [
  { x: CX - 130, y: CY - 58, minX: CX - 210, maxX: CX - 50, speed: 2.1, dir: 1, radius: 13 },
  { x: CX, y: CY - 108, minX: CX - 95, maxX: CX + 95, speed: 2.6, dir: -1, radius: 13 },
  { x: CX + 130, y: CY - 58, minX: CX + 50, maxX: CX + 210, speed: 2.1, dir: 1, radius: 13 },
];

function updateObstacles() {
  if (currentLevelNumber < 3) return;
  const speedScale = currentLevelNumber === 5 ? 1.7 : currentLevelNumber === 4 ? 1.35 : 1;
  OBSTACLES.forEach((obs) => {
    obs.x += obs.speed * speedScale * obs.dir;
    if (obs.x <= obs.minX) {
      obs.x = obs.minX;
      obs.dir = 1;
    } else if (obs.x >= obs.maxX) {
      obs.x = obs.maxX;
      obs.dir = -1;
    }
  });
}

function drawObstacles() {
  if (currentLevelNumber < 3) return;
  OBSTACLES.forEach((obs) => {
    ctx.save();
    ctx.translate(obs.x, obs.y);

    // Ground shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
    ctx.beginPath();
    ctx.ellipse(2, 10, 11, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    // Fielder body (red jersey)
    ctx.fillStyle = '#c94a38';
    ctx.strokeStyle = '#6e1f14';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(0, 0, obs.radius - 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Cap / helmet top
    ctx.fillStyle = '#f8f0d8';
    ctx.beginPath();
    ctx.arc(0, -3, 5.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  });
}

function checkObstacleHit() {
  if (currentLevelNumber < 3 || !ball.hit || ball.scored || ball.resetTimer > 0) {
    return false;
  }

  for (const obs of OBSTACLES) {
    const dx = ball.x - obs.x;
    const dy = ball.y - obs.y;
    const dist = Math.hypot(dx, dy);
    if (dist <= obs.radius + ball.radius) {
      ball.scored = true;
      ball.vx = 0;
      ball.vy = 0;
      ball.resetTimer = 45;
      updateScoreboard('0');
      showFeedback('BLOCKED!', '#ff5c5c', 65);
      return true;
    }
  }
  return false;
}

function renderGround() {
  ctx.clearRect(0, 0, W, H);
  drawOutfield();
  drawScoringZones();
  drawBoundaryAndCircles();
  drawPitch();
  drawWickets(CX, CY - 96);
  drawObstacles();
  if (ball.resetTimer === 0) {
    drawCricketBall(ball.x, ball.y, ball.radius);
  }
  drawBatsman(batsman.x, batsman.y, getBatSwingAngle());
  drawWickets(CX, CY + 96);
  drawFeedback();

  if (gameState.roundOver) {
    drawRoundOver();
  }
}

function updateTimer(now) {
  const deltaSeconds = (now - lastTimestamp) / 1000;
  lastTimestamp = now;

  if (gameState.roundOver || gameState.showLevelSelect) return;

  gameState.timeLeft = Math.max(0, gameState.timeLeft - deltaSeconds);
  timerEl.textContent = `${Math.ceil(gameState.timeLeft)}s`;

  if (gameState.timeLeft === 0) {
    gameState.roundOver = true;
    gameState.endReason = "LEVEL COMPLETE!";
    if (currentLevelNumber === unlockedLevel && unlockedLevel < 5) {
      unlockedLevel += 1;
      localStorage.setItem(STORAGE_KEY, String(unlockedLevel));
    }
  }
}

function gameLoop(now = performance.now()) {
  updateTimer(now);
  if (!gameState.roundOver && !gameState.showLevelSelect) {
    updateObstacles();
    updateBatsman();
    updateBall();
  }
  renderGround();
  requestAnimationFrame(gameLoop);
}

updateScoreboard('-');
renderLevelSelect();
gameLoop();
