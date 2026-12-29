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
