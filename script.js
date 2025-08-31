const grid = document.getElementById("grid");
const sizeInput = document.getElementById("size");
const colorPicker = document.getElementById("color");

const btnNewGrid = document.getElementById("newGrid");
const btnToolOutline = document.getElementById("toolOutline");
const btnToolPaint = document.getElementById("toolPaint");
const btnToolEraseFill = document.getElementById("toolEraseFill");
const btnClearOutline = document.getElementById("clearOutline");
const btnToolEraseAll = document.getElementById("toolEraseAll");
const btnRandom = document.getElementById("random");
const btnDownload = document.getElementById("download");

let isDrawing = false;
let tool = "outline"; // 'outline' | 'paint' | 'eraseFill'
let currentColor = colorPicker.value;

// ---------- Grid ----------
function createGrid(size) {
  grid.innerHTML = "";
  grid.style.gridTemplateColumns = `repeat(${size}, 1fr)`;
  grid.style.gridTemplateRows = `repeat(${size}, 1fr)`;
  const total = size * size;

  for (let i = 0; i < total; i++) {
    const cell = document.createElement("div");
    cell.className = "pixel";
    cell.dataset.color = "";
    cell.dataset.outline = "false";

    cell.addEventListener("mousedown", () => actOnCell(cell));
    cell.addEventListener("mouseover", () => { if (isDrawing) actOnCell(cell); });

    grid.appendChild(cell);
  }
}

function actOnCell(cell) {
  if (tool === "outline") {
    cell.classList.add("outlined");
    cell.dataset.outline = "true";
  } else if (tool === "paint") {
    if (cell.dataset.outline === "true") {
      cell.style.backgroundColor = currentColor;
      cell.classList.add("painted");
      cell.dataset.color = currentColor;
    }
  } else if (tool === "eraseFill") {
    cell.style.backgroundColor = "#ffffff";
    cell.classList.remove("painted");
    cell.dataset.color = "";
  }
}

// ---------- Tool switching ----------
function setTool(next) {
  tool = next;
  [btnToolOutline, btnToolPaint, btnToolEraseFill].forEach(b => b.classList.remove("active"));
  if (next === "outline") btnToolOutline.classList.add("active");
  if (next === "paint") btnToolPaint.classList.add("active");
  if (next === "eraseFill") btnToolEraseFill.classList.add("active");
}

// ---------- Buttons / Inputs ----------
btnNewGrid.addEventListener("click", () => {
  let n = clampInt(sizeInput.value, 5, 100);
  sizeInput.value = n;
  createGrid(n);
});

btnToolOutline.addEventListener("click", () => setTool("outline"));
btnToolPaint.addEventListener("click", () => setTool("paint"));
btnToolEraseFill.addEventListener("click", () => setTool("eraseFill"));

btnClearOutline.addEventListener("click", () => {
  [...grid.children].forEach(cell => {
    if (cell.classList.contains("outlined")) {
      cell.classList.remove("outlined");
      cell.dataset.outline = "false";
      // keep paint if applied
    }
  });
});

btnToolEraseAll.addEventListener("click", () => {
  [...grid.children].forEach(cell => {
    cell.classList.remove("outlined", "painted");
    cell.style.backgroundColor = "#ffffff";
    cell.dataset.color = "";
    cell.dataset.outline = "false";
    cell.style.borderColor = "transparent";
  });
});

btnRandom.addEventListener("click", () => {
  const c = randomColor();
  currentColor = c;
  colorPicker.value = c;
});

btnDownload.addEventListener("click", () => downloadPNG());

colorPicker.addEventListener("input", e => {
  currentColor = e.target.value;
});

document.body.addEventListener("mousedown", () => (isDrawing = true));
document.body.addEventListener("mouseup",   () => (isDrawing = false));

// ---------- Helpers ----------
function clampInt(val, min, max) {
  let n = parseInt(val, 10);
  if (isNaN(n)) n = min;
  return Math.max(min, Math.min(max, n));
}

function randomColor() {
  return `hsl(${Math.floor(Math.random() * 360)}, 80%, 50%)`;
}

function downloadPNG() {
  const size = Math.sqrt(grid.children.length);
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  [...grid.children].forEach((cell, i) => {
    const x = i % size;
    const y = Math.floor(i / size);
    const fill = cell.dataset.color || "#ffffff";
    ctx.fillStyle = fill;
    ctx.fillRect(x, y, 1, 1);
  });

  const link = document.createElement("a");
  link.download = "pixel-art.png";
  link.href = canvas.toDataURL();
  link.click();
}

// ---------- Init ----------
createGrid(clampInt(sizeInput.value, 5, 100));
setTool("outline");
