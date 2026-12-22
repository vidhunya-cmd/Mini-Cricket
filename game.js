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

function renderGround() {
  ctx.clearRect(0, 0, W, H);
  drawOutfield();
  drawBoundaryAndCircles();
  drawPitch();
  drawWickets(CX, CY - 96);
  drawWickets(CX, CY + 96);
}

renderGround();
