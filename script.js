const boardEl = document.getElementById("board");
const movesEl = document.getElementById("moves");
const timerEl = document.getElementById("timer");
const bestEl = document.getElementById("best");
const shuffleBtn = document.getElementById("shuffle-btn");
const playAgainBtn = document.getElementById("play-again-btn");
const winModal = document.getElementById("win-modal");
const winSummary = document.getElementById("win-summary");
const toggleButtons = document.querySelectorAll(".btn-toggle");

let size = 3;
let tiles = [];
let moves = 0;
let seconds = 0;
let timerId = null;
let started = false;

function getBestKey() {
  return `periscope_puzzle_best_${size}x${size}`;
}

function formatTime(totalSeconds) {
  const mins = String(Math.floor(totalSeconds / 60)).padStart(2, "0");
  const secs = String(totalSeconds % 60).padStart(2, "0");
  return `${mins}:${secs}`;
}

function updateBestDisplay() {
  const best = localStorage.getItem(getBestKey());
  bestEl.textContent = best ? `${best}m` : "—";
}

function startTimer() {
  if (started) return;
  started = true;
  timerId = setInterval(() => {
    seconds += 1;
    timerEl.textContent = formatTime(seconds);
  }, 1000);
}

function stopTimer() {
  if (timerId) {
    clearInterval(timerId);
    timerId = null;
  }
}

function getEmptyIndex() {
  return tiles.indexOf(0);
}

function getNeighborIndices(index) {
  const row = Math.floor(index / size);
  const col = index % size;
  const neighbors = [];
  if (row > 0) neighbors.push(index - size);
  if (row < size - 1) neighbors.push(index + size);
  if (col > 0) neighbors.push(index - 1);
  if (col < size - 1) neighbors.push(index + 1);
  return neighbors;
}

function isSolved() {
  for (let i = 0; i < tiles.length - 1; i += 1) {
    if (tiles[i] !== i + 1) return false;
  }
  return tiles[tiles.length - 1] === 0;
}

function createSolvedTiles() {
  const arr = [];
  for (let i = 1; i < size * size; i += 1) {
    arr.push(i);
  }
  arr.push(0);
  return arr;
}

function shuffleTiles() {
  tiles = createSolvedTiles();
  let lastEmpty = -1;
  const steps = size * size * 20;

  for (let i = 0; i < steps; i += 1) {
    const emptyIdx = getEmptyIndex();
    const neighbors = getNeighborIndices(emptyIdx).filter((n) => n !== lastEmpty);
    const pick = neighbors[Math.floor(Math.random() * neighbors.length)];
    [tiles[emptyIdx], tiles[pick]] = [tiles[pick], tiles[emptyIdx]];
    lastEmpty = emptyIdx;
  }

  if (isSolved()) {
    shuffleTiles();
  }
}

function render() {
  boardEl.style.gridTemplateColumns = `repeat(${size}, 1fr)`;
  boardEl.innerHTML = "";

  tiles.forEach((value, index) => {
    const tile = document.createElement("button");
    tile.type = "button";
    tile.className = "tile";
    tile.setAttribute("role", "gridcell");

    if (value === 0) {
      tile.classList.add("empty");
      tile.disabled = true;
      tile.setAttribute("aria-label", "Empty slot");
    } else {
      tile.textContent = String(value);
      tile.setAttribute("aria-label", `Tile ${value}`);
      if (value === index + 1) {
        tile.classList.add("correct");
      }
      tile.addEventListener("click", () => moveTile(index));
    }

    boardEl.appendChild(tile);
  });
}

function handleWin() {
  stopTimer();
  const key = getBestKey();
  const prevBest = Number(localStorage.getItem(key) || Infinity);
  if (moves < prevBest) {
    localStorage.setItem(key, String(moves));
  }
  updateBestDisplay();
  winSummary.textContent = `Solved ${size} × ${size} in ${moves} moves and ${formatTime(seconds)}.`;
  winModal.classList.remove("hidden");
}

function moveTile(index) {
  const emptyIdx = getEmptyIndex();
  const neighbors = getNeighborIndices(emptyIdx);
  if (!neighbors.includes(index)) return;

  startTimer();
  [tiles[emptyIdx], tiles[index]] = [tiles[index], tiles[emptyIdx]];
  moves += 1;
  movesEl.textContent = String(moves);
  render();

  if (isSolved()) {
    handleWin();
  }
}

function newGame() {
  stopTimer();
  started = false;
  moves = 0;
  seconds = 0;
  movesEl.textContent = "0";
  timerEl.textContent = "00:00";
  winModal.classList.add("hidden");
  updateBestDisplay();
  shuffleTiles();
  render();
}

toggleButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    const nextSize = Number(btn.dataset.size);
    if (nextSize === size) return;
    size = nextSize;
    toggleButtons.forEach((b) => b.classList.toggle("active", b === btn));
    newGame();
  });
});

shuffleBtn.addEventListener("click", newGame);
playAgainBtn.addEventListener("click", newGame);

document.addEventListener("keydown", (event) => {
  if (!winModal.classList.contains("hidden")) return;
  const emptyIdx = getEmptyIndex();
  const row = Math.floor(emptyIdx / size);
  const col = emptyIdx % size;

  if (event.key === "ArrowUp" && row < size - 1) {
    event.preventDefault();
    moveTile(emptyIdx + size);
  } else if (event.key === "ArrowDown" && row > 0) {
    event.preventDefault();
    moveTile(emptyIdx - size);
  } else if (event.key === "ArrowLeft" && col < size - 1) {
    event.preventDefault();
    moveTile(emptyIdx + 1);
  } else if (event.key === "ArrowRight" && col > 0) {
    event.preventDefault();
    moveTile(emptyIdx - 1);
  }
});

newGame();

/* =========================================================
   Phase 4: HTML5 Canvas & Ambient Game Animation Loop
   ========================================================= */
const canvas = document.getElementById("tidepool-canvas");
const ctx = canvas.getContext("2d");

let canvasWidth = 0;
let canvasHeight = 0;
let lastTime = 0;

const bubbles = [];
const ripples = [];

function createBubble(randomY = true) {
  return {
    x: Math.random() * canvasWidth,
    y: randomY ? Math.random() * canvasHeight : canvasHeight + 20,
    radius: 2 + Math.random() * 6,
    speed: 18 + Math.random() * 28,
    drift: (Math.random() - 0.5) * 14,
    phase: Math.random() * Math.PI * 2,
    alpha: 0.14 + Math.random() * 0.24,
  };
}

function createRipple() {
  return {
    x: Math.random() * canvasWidth,
    y: Math.random() * canvasHeight,
    radius: 10 + Math.random() * 20,
    maxRadius: 90 + Math.random() * 140,
    speed: 20 + Math.random() * 18,
    alpha: 0.22,
  };
}

function resizeCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvasWidth = window.innerWidth;
  canvasHeight = window.innerHeight;
  canvas.width = Math.floor(canvasWidth * dpr);
  canvas.height = Math.floor(canvasHeight * dpr);
  canvas.style.width = `${canvasWidth}px`;
  canvas.style.height = `${canvasHeight}px`;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function initCanvas() {
  resizeCanvas();
  bubbles.length = 0;
  ripples.length = 0;

  for (let i = 0; i < 28; i += 1) {
    bubbles.push(createBubble(true));
  }
  for (let i = 0; i < 5; i += 1) {
    const r = createRipple();
    r.radius = Math.random() * r.maxRadius;
    ripples.push(r);
  }
}

function updateCanvas(dt) {
  bubbles.forEach((b, i) => {
    b.y -= b.speed * dt;
    b.phase += dt * 1.4;
    b.x += Math.sin(b.phase) * b.drift * dt;
    if (b.y < -20) {
      bubbles[i] = createBubble(false);
    }
  });

  ripples.forEach((r, i) => {
    r.radius += r.speed * dt;
    if (r.radius >= r.maxRadius) {
      ripples[i] = createRipple();
    }
  });
}

function drawCoveEnvironment(timeSec) {
  // Warm sandy cove floor along the bottom
  ctx.beginPath();
  ctx.moveTo(0, canvasHeight);
  ctx.lineTo(0, canvasHeight * 0.86);
  ctx.quadraticCurveTo(
    canvasWidth * 0.25,
    canvasHeight * 0.91,
    canvasWidth * 0.5,
    canvasHeight * 0.88
  );
  ctx.quadraticCurveTo(
    canvasWidth * 0.78,
    canvasHeight * 0.84,
    canvasWidth,
    canvasHeight * 0.9
  );
  ctx.lineTo(canvasWidth, canvasHeight);
  ctx.closePath();
  const sandGrad = ctx.createLinearGradient(0, canvasHeight * 0.82, 0, canvasHeight);
  sandGrad.addColorStop(0, "rgba(246, 231, 203, 0.58)");
  sandGrad.addColorStop(1, "rgba(230, 204, 178, 0.88)");
  ctx.fillStyle = sandGrad;
  ctx.fill();

  // Left sheltered rock ledge
  ctx.beginPath();
  ctx.moveTo(0, canvasHeight * 0.18);
  ctx.quadraticCurveTo(canvasWidth * 0.08, canvasHeight * 0.22, canvasWidth * 0.12, canvasHeight * 0.44);
  ctx.quadraticCurveTo(canvasWidth * 0.14, canvasHeight * 0.68, canvasWidth * 0.06, canvasHeight * 0.9);
  ctx.lineTo(0, canvasHeight * 0.9);
  ctx.closePath();
  ctx.fillStyle = "rgba(38, 70, 83, 0.52)";
  ctx.fill();

  // Right sheltered rock ledge
  ctx.beginPath();
  ctx.moveTo(canvasWidth, canvasHeight * 0.22);
  ctx.quadraticCurveTo(canvasWidth * 0.9, canvasHeight * 0.3, canvasWidth * 0.88, canvasHeight * 0.54);
  ctx.quadraticCurveTo(canvasWidth * 0.86, canvasHeight * 0.75, canvasWidth * 0.94, canvasHeight * 0.92);
  ctx.lineTo(canvasWidth, canvasHeight * 0.92);
  ctx.closePath();
  ctx.fillStyle = "rgba(38, 70, 83, 0.48)";
  ctx.fill();

  // Gently swaying kelp fronds
  const kelpPositions = [
    { x: canvasWidth * 0.08, height: 110, phase: 0 },
    { x: canvasWidth * 0.11, height: 85, phase: 1.4 },
    { x: canvasWidth * 0.9, height: 100, phase: 0.7 },
    { x: canvasWidth * 0.93, height: 125, phase: 2.1 },
  ];

  ctx.strokeStyle = "rgba(42, 157, 143, 0.65)";
  ctx.lineWidth = 6;
  ctx.lineCap = "round";

  kelpPositions.forEach((k) => {
    const sway = Math.sin(timeSec * 1.6 + k.phase) * 14;
    const baseY = canvasHeight * 0.92;
    ctx.beginPath();
    ctx.moveTo(k.x, baseY);
    ctx.quadraticCurveTo(
      k.x + sway * 0.6,
      baseY - k.height * 0.5,
      k.x + sway,
      baseY - k.height
    );
    ctx.stroke();
  });
}

/* =========================================================
   Phase 6: Two-Node Periscope with Rotating Prism Stalks
   ========================================================= */
const periscopeNodes = [
  { id: "left", rx: 0.14, ry: 0.62, stalkLen: 82, angle: -0.45, targetAngle: -0.45 },
  { id: "right", rx: 0.86, ry: 0.62, stalkLen: 82, angle: Math.PI + 0.45, targetAngle: Math.PI + 0.45 },
];

function updatePeriscope(dt) {
  periscopeNodes.forEach((node) => {
    const diff = node.targetAngle - node.angle;
    node.angle += diff * Math.min(1, dt * 8);
  });
}

function drawPeriscope() {
  periscopeNodes.forEach((node) => {
    const baseX = canvasWidth * node.rx;
    const baseY = canvasHeight * node.ry;
    const headX = baseX + Math.cos(node.angle) * node.stalkLen;
    const headY = baseY + Math.sin(node.angle) * node.stalkLen;

    // Soft prism light beam
    ctx.save();
    ctx.translate(headX, headY);
    ctx.rotate(node.angle);
    const beamGrad = ctx.createLinearGradient(0, 0, 220, 0);
    beamGrad.addColorStop(0, "rgba(184, 242, 230, 0.34)");
    beamGrad.addColorStop(1, "rgba(184, 242, 230, 0)");
    ctx.beginPath();
    ctx.moveTo(10, -6);
    ctx.lineTo(220, -48);
    ctx.lineTo(220, 48);
    ctx.lineTo(10, 6);
    ctx.closePath();
    ctx.fillStyle = beamGrad;
    ctx.fill();
    ctx.restore();

    // Articulated stalk
    ctx.beginPath();
    ctx.moveTo(baseX, baseY);
    ctx.lineTo(headX, headY);
    ctx.strokeStyle = "#d9c3a3";
    ctx.lineWidth = 10;
    ctx.lineCap = "round";
    ctx.stroke();
    ctx.strokeStyle = "#264653";
    ctx.lineWidth = 4;
    ctx.stroke();

    // Base node collar
    ctx.beginPath();
    ctx.arc(baseX, baseY, 16, 0, Math.PI * 2);
    ctx.fillStyle = "#264653";
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = "#f6e7cb";
    ctx.stroke();

    // Rotating prism head
    ctx.save();
    ctx.translate(headX, headY);
    ctx.rotate(node.angle);
    ctx.beginPath();
    ctx.moveTo(18, 0);
    ctx.lineTo(-10, -14);
    ctx.lineTo(-10, 14);
    ctx.closePath();
    ctx.fillStyle = "rgba(184, 242, 230, 0.92)";
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = "#0b4f6c";
    ctx.stroke();
    ctx.restore();
  });
}

/* =========================================================
   Phase 7: Mouse Drag Controls for Rotating Prism Stalks
   ========================================================= */
let activeNode = null;

function findNodeAtPoint(x, y) {
  for (const node of periscopeNodes) {
    const baseX = canvasWidth * node.rx;
    const baseY = canvasHeight * node.ry;
    const headX = baseX + Math.cos(node.angle) * node.stalkLen;
    const headY = baseY + Math.sin(node.angle) * node.stalkLen;
    const distBase = Math.hypot(x - baseX, y - baseY);
    const distHead = Math.hypot(x - headX, y - headY);
    if (distBase < 52 || distHead < 52) {
      return node;
    }
  }
  return null;
}

window.addEventListener("pointerdown", (event) => {
  if (event.target.closest(".app")) return;
  const hit = findNodeAtPoint(event.clientX, event.clientY);
  if (hit) {
    activeNode = hit;
    const baseX = canvasWidth * activeNode.rx;
    const baseY = canvasHeight * activeNode.ry;
    activeNode.targetAngle = Math.atan2(event.clientY - baseY, event.clientX - baseX);
  }
});

window.addEventListener("pointermove", (event) => {
  if (!activeNode) return;
  const baseX = canvasWidth * activeNode.rx;
  const baseY = canvasHeight * activeNode.ry;
  activeNode.targetAngle = Math.atan2(event.clientY - baseY, event.clientX - baseX);
});

window.addEventListener("pointerup", () => {
  activeNode = null;
});

document.addEventListener("keydown", (event) => {
  const step = 0.22;
  if (event.key === "q" || event.key === "Q") {
    periscopeNodes[0].targetAngle -= step;
  } else if (event.key === "e" || event.key === "E") {
    periscopeNodes[0].targetAngle += step;
  } else if (event.key === "a" || event.key === "A") {
    periscopeNodes[1].targetAngle -= step;
  } else if (event.key === "d" || event.key === "D") {
    periscopeNodes[1].targetAngle += step;
  }
});

/* =========================================================
   Phase 8: Light Paths & Safe Corridor Detection
   ========================================================= */
function getRayIntersection(x1, y1, a1, x2, y2, a2) {
  const dx1 = Math.cos(a1);
  const dy1 = Math.sin(a1);
  const dx2 = Math.cos(a2);
  const dy2 = Math.sin(a2);
  const denom = dx1 * dy2 - dy1 * dx2;
  if (Math.abs(denom) < 0.05) return null;

  const t1 = ((x2 - x1) * dy2 - (y2 - y1) * dx2) / denom;
  const t2 = ((x2 - x1) * dy1 - (y2 - y1) * dx1) / denom;
  if (t1 < 10 || t2 < 10) return null;

  return { x: x1 + dx1 * t1, y: y1 + dy1 * t1 };
}

function drawSafeCorridor() {
  const [leftNode, rightNode] = periscopeNodes;
  const lx = canvasWidth * leftNode.rx + Math.cos(leftNode.angle) * leftNode.stalkLen;
  const ly = canvasHeight * leftNode.ry + Math.sin(leftNode.angle) * leftNode.stalkLen;
  const rx = canvasWidth * rightNode.rx + Math.cos(rightNode.angle) * rightNode.stalkLen;
  const ry = canvasHeight * rightNode.ry + Math.sin(rightNode.angle) * rightNode.stalkLen;

  // Draw crisp centerline light paths
  [
    { x: lx, y: ly, angle: leftNode.angle },
    { x: rx, y: ry, angle: rightNode.angle },
  ].forEach((ray) => {
    const endX = ray.x + Math.cos(ray.angle) * Math.max(canvasWidth, canvasHeight);
    const endY = ray.y + Math.sin(ray.angle) * Math.max(canvasWidth, canvasHeight);
    ctx.save();
    ctx.setLineDash([10, 8]);
    ctx.beginPath();
    ctx.moveTo(ray.x, ray.y);
    ctx.lineTo(endX, endY);
    ctx.strokeStyle = "rgba(184, 242, 230, 0.55)";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  });

  // Safe corridor target zone at the center of the cove
  const hit = getRayIntersection(lx, ly, leftNode.angle, rx, ry, rightNode.angle);
  if (!hit) return;

  const isInsideScreen =
    hit.x >= 20 && hit.x <= canvasWidth - 20 && hit.y >= 20 && hit.y <= canvasHeight - 20;
  if (!isInsideScreen) return;

  // Safe corridor is active when the two beams cross inside the upper/middle cove
  const isInZone =
    hit.x > canvasWidth * 0.2 &&
    hit.x < canvasWidth * 0.8 &&
    hit.y > canvasHeight * 0.08 &&
    hit.y < canvasHeight * 0.78;

  const isBlockedByEddy =
    typeof eddies !== "undefined" &&
    eddies.some((e) => Math.hypot(hit.x - canvasWidth * e.rx, hit.y - canvasHeight * e.ry) < e.baseR);

  const isSafe = isInZone && !isBlockedByEddy;

  const pulseRadius = isSafe ? 26 : 20;
  ctx.beginPath();
  ctx.arc(hit.x, hit.y, pulseRadius, 0, Math.PI * 2);
  ctx.fillStyle = isSafe ? "rgba(100, 223, 223, 0.28)" : "rgba(242, 132, 130, 0.26)";
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = isSafe ? "rgba(184, 242, 230, 0.95)" : "rgba(242, 132, 130, 0.9)";
  ctx.stroke();

  if (isSafe || isBlockedByEddy) {
    ctx.font = "700 11px 'Segoe UI', system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillStyle = isBlockedByEddy ? "#ffd6d6" : "#f6e7cb";
    ctx.fillText(
      isBlockedByEddy ? "ROUTE BLOCKED" : "SAFE CORRIDOR",
      hit.x,
      hit.y - pulseRadius - 8
    );
  }
}

/* =========================================================
   Phase 10: Different Patrol Movement Patterns
   ========================================================= */
const sentries = [
  { pattern: "horizontal", rx: 0.24, ry: 0.22, minRx: 0.14, maxRx: 0.34, speed: 0.065, dir: 1, radius: 13 },
  { pattern: "vertical", rx: 0.88, ry: 0.36, minRy: 0.18, maxRy: 0.56, speed: 0.08, dir: 1, radius: 13 },
  { pattern: "circle", cx: 0.2, cy: 0.78, orbitR: 0.055, angle: 0, speed: 1.3, rx: 0.255, ry: 0.78, dir: 1, radius: 12 },
  { pattern: "wave", rx: 0.78, ry: 0.8, baseRy: 0.8, minRx: 0.62, maxRx: 0.88, waveAmp: 0.04, phase: 0, speed: 0.075, dir: -1, radius: 12 },
];

function updateSentries(dt) {
  sentries.forEach((s) => {
    if (s.pattern === "horizontal") {
      s.rx += s.speed * s.dir * dt;
      if (s.rx >= s.maxRx) {
        s.rx = s.maxRx;
        s.dir = -1;
      } else if (s.rx <= s.minRx) {
        s.rx = s.minRx;
        s.dir = 1;
      }
    } else if (s.pattern === "vertical") {
      s.ry += s.speed * s.dir * dt;
      if (s.ry >= s.maxRy) {
        s.ry = s.maxRy;
        s.dir = -1;
      } else if (s.ry <= s.minRy) {
        s.ry = s.minRy;
        s.dir = 1;
      }
    } else if (s.pattern === "circle") {
      s.angle += s.speed * dt;
      s.rx = s.cx + Math.cos(s.angle) * s.orbitR;
      s.ry = s.cy + Math.sin(s.angle) * (s.orbitR * 1.45);
      s.dir = -Math.sin(s.angle) >= 0 ? 1 : -1;
    } else if (s.pattern === "wave") {
      s.rx += s.speed * s.dir * dt;
      s.phase += dt * 3.5;
      s.ry = s.baseRy + Math.sin(s.phase) * s.waveAmp;
      if (s.rx >= s.maxRx) {
        s.rx = s.maxRx;
        s.dir = -1;
      } else if (s.rx <= s.minRx) {
        s.rx = s.minRx;
        s.dir = 1;
      }
    }
  });
}

function drawSentries() {
  const [leftNode, rightNode] = periscopeNodes;
  const lx = canvasWidth * leftNode.rx + Math.cos(leftNode.angle) * leftNode.stalkLen;
  const ly = canvasHeight * leftNode.ry + Math.sin(leftNode.angle) * leftNode.stalkLen;
  const rx = canvasWidth * rightNode.rx + Math.cos(rightNode.angle) * rightNode.stalkLen;
  const ry = canvasHeight * rightNode.ry + Math.sin(rightNode.angle) * rightNode.stalkLen;
  const hit = getRayIntersection(lx, ly, leftNode.angle, rx, ry, rightNode.angle);

  sentries.forEach((s) => {
    const x = canvasWidth * s.rx;
    const y = canvasHeight * s.ry;
    const nearBeam = hit ? Math.hypot(hit.x - x, hit.y - y) < 60 : false;

    // Pattern-specific patrol track
    ctx.strokeStyle = "rgba(246, 231, 203, 0.22)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    if (s.pattern === "horizontal") {
      ctx.moveTo(canvasWidth * s.minRx, y);
      ctx.lineTo(canvasWidth * s.maxRx, y);
    } else if (s.pattern === "vertical") {
      ctx.moveTo(x, canvasHeight * s.minRy);
      ctx.lineTo(x, canvasHeight * s.maxRy);
    } else if (s.pattern === "circle") {
      ctx.ellipse(
        canvasWidth * s.cx,
        canvasHeight * s.cy,
        canvasWidth * s.orbitR,
        canvasHeight * s.orbitR * 1.45,
        0,
        0,
        Math.PI * 2
      );
    } else if (s.pattern === "wave") {
      for (let i = 0; i <= 24; i += 1) {
        const px = s.minRx + ((s.maxRx - s.minRx) * i) / 24;
        const py = s.baseRy + Math.sin(i * 0.6) * s.waveAmp;
        if (i === 0) ctx.moveTo(canvasWidth * px, canvasHeight * py);
        else ctx.lineTo(canvasWidth * px, canvasHeight * py);
      }
    }
    ctx.stroke();

    // Detection aura ring
    ctx.beginPath();
    ctx.arc(x, y, s.radius + 14, 0, Math.PI * 2);
    ctx.fillStyle = nearBeam ? "rgba(242, 132, 130, 0.28)" : "rgba(242, 132, 130, 0.14)";
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = nearBeam ? "rgba(242, 132, 130, 0.95)" : "rgba(242, 132, 130, 0.45)";
    ctx.stroke();

    // Sentry body
    ctx.beginPath();
    ctx.arc(x, y, s.radius, 0, Math.PI * 2);
    ctx.fillStyle = nearBeam ? "#e56b6f" : "#d96b6b";
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = "#f6e7cb";
    ctx.stroke();

    // Direction eye
    ctx.beginPath();
    ctx.arc(x + s.dir * 5, y - 2, 3, 0, Math.PI * 2);
    ctx.fillStyle = "#fff8dc";
    ctx.fill();
  });
}

/* =========================================================
   Phase 11: Player Marker & Sentry Collision Detection
   ========================================================= */
const player = {
  x: 0,
  y: 0,
  radius: 10,
  hits: 0,
  invulnTimer: 0,
  alertTextTimer: 0,
  initialized: false,
};

window.addEventListener("pointermove", (event) => {
  if (activeNode) return;
  player.x = event.clientX;
  player.y = event.clientY;
  player.initialized = true;
});

function checkPlayerSentryCollisions(dt) {
  if (!player.initialized) {
    player.x = canvasWidth * 0.5;
    player.y = canvasHeight * 0.5;
  }

  if (player.invulnTimer > 0) player.invulnTimer -= dt;
  if (player.alertTextTimer > 0) player.alertTextTimer -= dt;

  for (const s of sentries) {
    const sx = canvasWidth * s.rx;
    const sy = canvasHeight * s.ry;
    const dist = Math.hypot(player.x - sx, player.y - sy);
    const hitDist = player.radius + s.radius + 8;

    if (dist < hitDist && player.invulnTimer <= 0) {
      player.hits += 1;
      player.invulnTimer = 1.2;
      player.alertTextTimer = 1.0;
      batteries.left = Math.max(0, batteries.left - 10);
      batteries.right = Math.max(0, batteries.right - 10);
      break;
    }
  }
}

function drawPlayer() {
  if (!player.initialized) return;

  const isAlert = player.invulnTimer > 0;
  ctx.beginPath();
  ctx.arc(player.x, player.y, player.radius + 6, 0, Math.PI * 2);
  ctx.fillStyle = isAlert ? "rgba(242, 132, 130, 0.35)" : "rgba(184, 242, 230, 0.22)";
  ctx.fill();

  ctx.beginPath();
  ctx.arc(player.x, player.y, player.radius, 0, Math.PI * 2);
  ctx.fillStyle = isAlert ? "#f28482" : "#b8f2e6";
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = "#0b4f6c";
  ctx.stroke();

  if (player.alertTextTimer > 0) {
    ctx.font = "800 12px 'Segoe UI', system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillStyle = "#ffe5e5";
    ctx.fillText("DETECTED!", player.x, player.y - 22);
  }

  // Small collision counter badge in top-left corner
  ctx.fillStyle = "rgba(11, 79, 108, 0.65)";
  ctx.beginPath();
  ctx.roundRect(14, 14, 128, 32, 10);
  ctx.fill();
  ctx.strokeStyle = "rgba(255, 255, 255, 0.35)";
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.font = "700 12px 'Segoe UI', system-ui, sans-serif";
  ctx.textAlign = "left";
  ctx.fillStyle = "#f6e7cb";
  ctx.fillText(`Collisions: ${player.hits}`, 26, 34);
}

/* =========================================================
   Phase 12: Dual Battery Gauge for the Periscope Nodes
   ========================================================= */
const batteries = {
  left: 100,
  right: 100,
};

function updateBatteries(dt) {
  const [leftNode, rightNode] = periscopeNodes;
  const leftMoving = Math.abs(leftNode.targetAngle - leftNode.angle) > 0.02;
  const rightMoving = Math.abs(rightNode.targetAngle - rightNode.angle) > 0.02;

  if (leftMoving) {
    batteries.left = Math.max(0, batteries.left - 18 * dt);
  } else {
    batteries.left = Math.min(100, batteries.left + 8 * dt);
  }

  if (rightMoving) {
    batteries.right = Math.max(0, batteries.right - 18 * dt);
  } else {
    batteries.right = Math.min(100, batteries.right + 8 * dt);
  }
}

function getBatteryColor(level) {
  if (level > 55) return "#64dfdf";
  if (level > 25) return "#f6e7cb";
  return "#f28482";
}

function drawDualBatteryGauge() {
  const panelW = 166;
  const panelH = 62;
  const x = canvasWidth - panelW - 14;
  const y = 14;

  // Frosted glass panel
  ctx.fillStyle = "rgba(11, 79, 108, 0.65)";
  ctx.beginPath();
  ctx.roundRect(x, y, panelW, panelH, 12);
  ctx.fill();
  ctx.strokeStyle = "rgba(255, 255, 255, 0.35)";
  ctx.lineWidth = 1;
  ctx.stroke();

  const items = [
    { label: "L", level: batteries.left, rowY: y + 22 },
    { label: "R", level: batteries.right, rowY: y + 46 },
  ];

  items.forEach((item) => {
    ctx.font = "700 11px 'Segoe UI', system-ui, sans-serif";
    ctx.textAlign = "left";
    ctx.fillStyle = "#f6e7cb";
    ctx.fillText(item.label, x + 12, item.rowY + 1);

    const barX = x + 30;
    const barY = item.rowY - 8;
    const barW = 88;
    const barH = 10;

    // Bar track
    ctx.fillStyle = "rgba(6, 30, 42, 0.55)";
    ctx.beginPath();
    ctx.roundRect(barX, barY, barW, barH, 5);
    ctx.fill();

    // Bar fill
    const fillW = Math.max(0, (barW * item.level) / 100);
    if (fillW > 0) {
      ctx.fillStyle = getBatteryColor(item.level);
      ctx.beginPath();
      ctx.roundRect(barX, barY, fillW, barH, 5);
      ctx.fill();
    }

    ctx.font = "700 11px 'Segoe UI', system-ui, sans-serif";
    ctx.textAlign = "right";
    ctx.fillStyle = "#ffffff";
    ctx.fillText(`${Math.round(item.level)}%`, x + panelW - 10, item.rowY + 1);
  });
}

/* =========================================================
   Phase 13: High-Speed Dash Consuming Battery Energy
   ========================================================= */
let dashTimer = 0;
let dashVx = 0;
let dashVy = 0;
let lastPointerX = 0;
let lastPointerY = 0;
const dashTrail = [];

window.addEventListener("pointermove", (event) => {
  if (activeNode) return;
  const dx = event.clientX - lastPointerX;
  const dy = event.clientY - lastPointerY;
  if (Math.hypot(dx, dy) > 1) {
    lastPointerX = event.clientX;
    lastPointerY = event.clientY;
    dashVx = dx;
    dashVy = dy;
  }
});

function triggerDash() {
  const costEach = 10;
  if (dashTimer > 0 || batteries.left < costEach || batteries.right < costEach) return;

  batteries.left = Math.max(0, batteries.left - costEach);
  batteries.right = Math.max(0, batteries.right - costEach);

  const len = Math.hypot(dashVx, dashVy) || 1;
  dashVx = (dashVx / len) * 680;
  dashVy = (dashVy / len) * 680;
  dashTimer = 0.22;
}

document.addEventListener("keydown", (event) => {
  if (event.code === "Space") {
    event.preventDefault();
    triggerDash();
  }
});

function updateDash(dt) {
  if (dashTimer > 0) {
    dashTimer -= dt;
    player.x = Math.max(16, Math.min(canvasWidth - 16, player.x + dashVx * dt));
    player.y = Math.max(16, Math.min(canvasHeight - 16, player.y + dashVy * dt));
    dashTrail.push({ x: player.x, y: player.y, alpha: 0.75 });
  }

  for (let i = dashTrail.length - 1; i >= 0; i -= 1) {
    dashTrail[i].alpha -= dt * 3.2;
    if (dashTrail[i].alpha <= 0) dashTrail.splice(i, 1);
  }
}

function drawDashTrail() {
  dashTrail.forEach((p) => {
    ctx.beginPath();
    ctx.arc(p.x, p.y, player.radius * p.alpha, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(100, 223, 223, ${(p.alpha * 0.65).toFixed(3)})`;
    ctx.fill();
  });
}

/* =========================================================
   Phase 15: Puzzle Completion & Transition to Level 2
   ========================================================= */
const levelBadgeEl = document.getElementById("level-badge");

const introPuzzle = {
  level: 1,
  targetRx: 0.5,
  targetRy: 0.14,
  targetRadius: 28,
  holdTime: 0,
  solved: false,
  transitionTimer: 0,
};

function startLevel2() {
  introPuzzle.level = 2;
  introPuzzle.targetRx = 0.72;
  introPuzzle.targetRy = 0.16;
  introPuzzle.targetRadius = 24;
  introPuzzle.holdTime = 0;
  introPuzzle.solved = false;
  introPuzzle.transitionTimer = 0;

  batteries.left = 100;
  batteries.right = 100;

  sentries.forEach((s) => {
    s.speed *= 1.35;
  });

  if (levelBadgeEl) {
    levelBadgeEl.textContent = "PHASE 15 · LEVEL 2";
  }
}

function updateIntroPuzzle(dt) {
  if (introPuzzle.solved) {
    if (introPuzzle.level === 1 && introPuzzle.transitionTimer > 0) {
      introPuzzle.transitionTimer -= dt;
      if (introPuzzle.transitionTimer <= 0) {
        startLevel2();
      }
    }
    return;
  }

  const [leftNode, rightNode] = periscopeNodes;
  const lx = canvasWidth * leftNode.rx + Math.cos(leftNode.angle) * leftNode.stalkLen;
  const ly = canvasHeight * leftNode.ry + Math.sin(leftNode.angle) * leftNode.stalkLen;
  const rx = canvasWidth * rightNode.rx + Math.cos(rightNode.angle) * rightNode.stalkLen;
  const ry = canvasHeight * rightNode.ry + Math.sin(rightNode.angle) * rightNode.stalkLen;
  const hit = getRayIntersection(lx, ly, leftNode.angle, rx, ry, rightNode.angle);

  const tx = canvasWidth * introPuzzle.targetRx;
  const ty = canvasHeight * introPuzzle.targetRy;
  const aligned = hit ? Math.hypot(hit.x - tx, hit.y - ty) <= introPuzzle.targetRadius + 14 : false;

  if (aligned) {
    introPuzzle.holdTime += dt;
    if (introPuzzle.holdTime >= 0.8) {
      introPuzzle.solved = true;
      if (introPuzzle.level === 1) {
        introPuzzle.transitionTimer = 1.4;
      }
    }
  } else {
    introPuzzle.holdTime = Math.max(0, introPuzzle.holdTime - dt * 1.5);
  }
}

function drawIntroPuzzle(timeSec) {
  const tx = canvasWidth * introPuzzle.targetRx;
  const ty = canvasHeight * introPuzzle.targetRy;
  const pulse = Math.sin(timeSec * 3.2) * 3;
  const r = introPuzzle.targetRadius + pulse;

  // Target beacon ring
  ctx.beginPath();
  ctx.arc(tx, ty, r, 0, Math.PI * 2);
  ctx.fillStyle = introPuzzle.solved
    ? "rgba(100, 223, 223, 0.35)"
    : "rgba(246, 231, 203, 0.16)";
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = introPuzzle.solved ? "#64dfdf" : "#f6e7cb";
  ctx.stroke();

  // Hold progress arc
  if (!introPuzzle.solved && introPuzzle.holdTime > 0) {
    const pct = Math.min(1, introPuzzle.holdTime / 0.8);
    ctx.beginPath();
    ctx.arc(tx, ty, r + 6, -Math.PI / 2, -Math.PI / 2 + pct * Math.PI * 2);
    ctx.strokeStyle = "#64dfdf";
    ctx.lineWidth = 4;
    ctx.stroke();
  }

  // Objective label
  ctx.font = "700 11px 'Segoe UI', system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillStyle = introPuzzle.solved ? "#b8f2e6" : "#f6e7cb";
  let label = `L${introPuzzle.level}: AIM BOTH BEAMS HERE`;
  if (introPuzzle.solved) {
    label = introPuzzle.level === 1 ? "LEVEL 1 COMPLETE! NEXT →" : "LEVEL 2 COMPLETE!";
  }
  ctx.fillText(label, tx, ty + r + 18);
}

/* =========================================================
   Phase 16: Challenging Tidepool Reef Obstacles
   ========================================================= */
const reefRocks = [
  { rx: 0.22, ry: 0.44, radius: 22 },
  { rx: 0.78, ry: 0.46, radius: 22 },
  { rx: 0.3, ry: 0.86, radius: 18 },
  { rx: 0.7, ry: 0.88, radius: 18 },
];

function drawReefObstacles() {
  reefRocks.forEach((rock) => {
    const x = canvasWidth * rock.rx;
    const y = canvasHeight * rock.ry;

    // Sea-foam ring
    ctx.beginPath();
    ctx.arc(x, y, rock.radius + 5, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(235, 252, 250, 0.52)";
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Reef boulder body
    ctx.beginPath();
    ctx.arc(x, y, rock.radius, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(28, 56, 68, 0.82)";
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = "rgba(246, 231, 203, 0.45)";
    ctx.stroke();
  });
}

/* =========================================================
   Phase 18: Moving Eddies That Block Safe Routes
   ========================================================= */
const eddies = [
  { rx: 0.16, ry: 0.34, minRx: 0.12, maxRx: 0.38, vx: 0.045, dir: 1, baseR: 38, spinDir: 1 },
  { rx: 0.84, ry: 0.34, minRx: 0.62, maxRx: 0.88, vx: 0.04, dir: -1, baseR: 38, spinDir: -1 },
  { rx: 0.18, ry: 0.72, minRx: 0.12, maxRx: 0.34, vx: 0.05, dir: 1, baseR: 30, spinDir: -1 },
  { rx: 0.82, ry: 0.72, minRx: 0.66, maxRx: 0.88, vx: 0.048, dir: -1, baseR: 30, spinDir: 1 },
];

function updateEddies(dt) {
  eddies.forEach((e) => {
    e.rx += e.vx * e.dir * dt;
    if (e.rx >= e.maxRx) {
      e.rx = e.maxRx;
      e.dir = -1;
    } else if (e.rx <= e.minRx) {
      e.rx = e.minRx;
      e.dir = 1;
    }
  });
}

function drawMoonTideEddies(timeSec) {
  // Slow receding / rising moon-tide pulse between 0.65 and 1.15
  const tideFactor = 0.9 + Math.sin(timeSec * 0.65) * 0.25;

  eddies.forEach((e) => {
    const cx = canvasWidth * e.rx;
    const cy = canvasHeight * e.ry;
    const rot = timeSec * 1.1 * e.spinDir;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot);

    for (let ring = 0; ring < 3; ring += 1) {
      const r = (e.baseR - ring * 10) * tideFactor;
      if (r <= 4) continue;
      ctx.beginPath();
      ctx.arc(0, 0, r, ring * 1.2, ring * 1.2 + Math.PI * 1.25);
      ctx.strokeStyle = `rgba(210, 248, 250, ${(0.34 - ring * 0.08).toFixed(2)})`;
      ctx.lineWidth = 2.2 - ring * 0.4;
      ctx.lineCap = "round";
      ctx.stroke();
    }

    ctx.restore();
  });
}

/* =========================================================
   Phase 19: Unified Status HUD (Periscope, Eddies, Battery)
   ========================================================= */
function drawSystemStatusHUD() {
  const panelW = 212;
  const panelH = 48;
  const x = 14;
  const y = canvasHeight - panelH - 14;

  const dashReady = batteries.left >= 10 && batteries.right >= 10;
  const statusText = dashReady ? "DASH READY" : "LOW BATTERY";

  ctx.fillStyle = "rgba(11, 79, 108, 0.65)";
  ctx.beginPath();
  ctx.roundRect(x, y, panelW, panelH, 12);
  ctx.fill();
  ctx.strokeStyle = "rgba(255, 255, 255, 0.35)";
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.font = "700 11px 'Segoe UI', system-ui, sans-serif";
  ctx.textAlign = "left";
  ctx.fillStyle = "#f6e7cb";
  ctx.fillText(`LVL ${introPuzzle.level}  ·  HITS: ${player.hits}`, x + 12, y + 20);
  ctx.fillStyle = dashReady ? "#64dfdf" : "#f28482";
  ctx.fillText(statusText, x + 12, y + 36);
}

function drawCanvas(timestamp) {
  ctx.clearRect(0, 0, canvasWidth, canvasHeight);
  drawCoveEnvironment(timestamp / 1000);
  drawMoonTideEddies(timestamp / 1000);
  drawReefObstacles();
  drawIntroPuzzle(timestamp / 1000);
  drawSentries();
  drawPeriscope();
  drawSafeCorridor();
  drawDashTrail();
  drawPlayer();
  drawDualBatteryGauge();
  drawSystemStatusHUD();

  // Soft expanding tidepool ripples
  ripples.forEach((r) => {
    const progress = r.radius / r.maxRadius;
    const opacity = (1 - progress) * r.alpha;
    ctx.beginPath();
    ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(235, 252, 250, ${opacity.toFixed(3)})`;
    ctx.lineWidth = 1.5;
    ctx.stroke();
  });

  // Rising sunlit bubbles
  bubbles.forEach((b) => {
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255, 255, 255, ${b.alpha.toFixed(3)})`;
    ctx.fill();
    ctx.strokeStyle = `rgba(235, 252, 250, ${(b.alpha * 1.4).toFixed(3)})`;
    ctx.lineWidth = 1;
    ctx.stroke();
  });
}

/* =========================================================
   Phase 20: Winning & Losing Conditions for Both Levels
   ========================================================= */
let gameEnded = false;

function endGame(won, message) {
  if (gameEnded) return;
  gameEnded = true;
  stopTimer();

  const titleEl = document.getElementById("win-title");
  if (titleEl) {
    titleEl.textContent = won ? "You Win!" : "Game Over!";
  }
  winSummary.textContent = message;
  playAgainBtn.textContent = won ? "Play Again" : "Try Again";
  winModal.classList.remove("hidden");
}

function checkWinLoseConditions() {
  if (gameEnded) return;

  // Losing condition 1: too many sentry collisions
  if (player.hits >= 5) {
    endGame(false, `Detected ${player.hits} times on Level ${introPuzzle.level}. Watch the patrolling sentries!`);
    return;
  }

  // Losing condition 2: both periscope batteries depleted
  if (batteries.left <= 0 && batteries.right <= 0) {
    endGame(false, `Both periscope batteries drained on Level ${introPuzzle.level}. Conserve dash power!`);
    return;
  }

  // Winning condition: Level 2 beacon calibrated
  if (introPuzzle.level === 2 && introPuzzle.solved) {
    endGame(true, `Both Level 1 and Level 2 calibrated with ${player.hits} hits!`);
  }
}

/* =========================================================
   Phase 21: Instant Restart & Full Puzzle Reset
   ========================================================= */
function resetAll() {
  gameEnded = false;
  player.hits = 0;
  player.invulnTimer = 0;
  player.alertTextTimer = 0;
  dashTimer = 0;
  dashTrail.length = 0;

  batteries.left = 100;
  batteries.right = 100;

  periscopeNodes[0].angle = -0.45;
  periscopeNodes[0].targetAngle = -0.45;
  periscopeNodes[1].angle = Math.PI + 0.45;
  periscopeNodes[1].targetAngle = Math.PI + 0.45;

  sentries[0].speed = 0.065;
  sentries[1].speed = 0.08;
  sentries[2].speed = 1.3;
  sentries[3].speed = 0.075;

  introPuzzle.level = 1;
  introPuzzle.targetRx = 0.5;
  introPuzzle.targetRy = 0.14;
  introPuzzle.targetRadius = 28;
  introPuzzle.holdTime = 0;
  introPuzzle.solved = false;
  introPuzzle.transitionTimer = 0;

  if (levelBadgeEl) {
    levelBadgeEl.textContent = "PHASE 21 · LEVEL 1";
  }

  newGame();
}

shuffleBtn.addEventListener("click", resetAll);

document.addEventListener("keydown", (event) => {
  if (event.key === "r" || event.key === "R") {
    resetAll();
  }
});

playAgainBtn.addEventListener("click", () => {
  resetAll();
});

function animate(timestamp) {
  if (!lastTime) lastTime = timestamp;
  const dt = Math.min((timestamp - lastTime) / 1000, 0.05);
  lastTime = timestamp;

  updateCanvas(dt);
  if (!gameEnded) {
    updatePeriscope(dt);
    updateBatteries(dt);
    updateDash(dt);
    updateEddies(dt);
    updateSentries(dt);
    updateIntroPuzzle(dt);
    checkPlayerSentryCollisions(dt);
    checkWinLoseConditions();
  }
  drawCanvas(timestamp);
  requestAnimationFrame(animate);
}

window.addEventListener("resize", resizeCanvas);
initCanvas();
requestAnimationFrame(animate);

