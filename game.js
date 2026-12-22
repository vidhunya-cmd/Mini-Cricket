const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Keep the canvas transparent so the HTML/CSS cricket ground is visible.
function clearCanvas() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
}

clearCanvas();
