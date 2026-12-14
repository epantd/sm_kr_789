'use strict';

// ==========================================
// КОНФИГУРАЦИЯ
// ==========================================
const SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbyF2x-qnIPerEebab8j4PXEr_U7csUGruQROCLgsKYGRUgeBvMjiHnBSEfpGhE881Wk/exec';
const WORK_ID = '8-3sm';

// ==========================================
// УТИЛИТЫ
// ==========================================
const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

// ==========================================
// ГЕНЕРАТОРЫ ЗАДАНИЙ
// ==========================================

// Задание 1: Одна вертикальная стена (без прохода)
function genTask1() {
  const len = randInt(3, 5);
  const y = randInt(2, 4);
  const x = randInt(5, 7);
  
  const walls = [];
  const target = [];
  
  for (let i = 0; i < len; i++) {
    walls.push([x, y + i, 'left']);
    target.push(`${x-1},${y+i}`);
  }

  return {
    desc: "Напишите программу, чтобы закрасить все клетки слева от вертикальной стены.",
    walls: walls,
    start: { x: x - 1, y: y },
    target: target
  };
}

// Задание 2: Две стены с проходами
function genTask2() {
  const x_v = randInt(4, 5);
  const y_v_start = 1, y_v_end = 6;
  const y_gap = randInt(3, 4);
  
  const y_h = randInt(7, 8);
  const x_h_start = 1, x_h_end = 6;
  const x_gap = randInt(2, 4);

  const walls = [];
  const target = new Set();

  // Вертикальная стена
  for (let y = y_v_start; y <= y_v_end; y++) {
    if (y !== y_gap) {
      walls.push([x_v, y, 'left']);
      target.add(`${x_v - 1},${y}`);
    }
  }
  
  // Горизонтальная стена
  for (let x = x_h_start; x <= x_h_end; x++) {
    if (x !== x_gap) {
      walls.push([x, y_h, 'top']);
      target.add(`${x},${y_h - 1}`);
    }
  }

  // Исключаем пересечение целевых клеток (если есть)
  target.delete(`${x_v-1},${y_h-1}`);

  return {
    desc: "Напишите программу, чтобы закрасить клетки слева от вертикальной стены (с проходом) и над горизонтальной стеной (с проходом).",
    walls: walls,
    start: { x: x_v - 1, y: y_v_start },
    target: Array.from(target)
  };
}

// Задание 3: П-образная стена
function genTask3() {
  const x1 = randInt(2, 3);
  const x2 = randInt(6, 7);
  const y1 = randInt(2, 3);
  const y2 = randInt(6, 7);

  const walls = [];
  const target = [];

  // Левая стена
  for (let y = y1; y <= y2; y++) walls.push([x1, y, 'left']);
  // Правая стена
  for (let y = y1; y <= y2; y++) walls.push([x2, y, 'right']);
  // Нижняя стена
  for (let x = x1; x <= x2; x++) walls.push([x, y2, 'top']);

  // Внутренняя область
  for (let x = x1 + 1; x < x2; x++) {
    for (let y = y1; y < y2; y++) {
      target.push(`${x},${y}`);
    }
  }

  return {
    desc: "Напишите программу, чтобы закрасить внутреннюю часть П-образной стены.",
    walls: walls,
    start: { x: x1 + 1, y: y1 },
    target: target
  };
}

// ==========================================
// СОСТОЯНИЕ
// ==========================================
const state = {
  student: { lastName: '', firstName: '', grade: '', letter: '' },
  tasks: [],
  index: 0,
  scores: [],
  submitted: false
};

const CELL_SIZE = 40;
const GRID_ROWS = 10;
const GRID_COLS = 10;

const COLOR_BG = '#2e8b57';
const COLOR_EDIT_BG = '#add8e6';
const COLOR_WALL = '#d4d400';
const COLOR_PAINT = '#9370db';
const COLOR_ROBOT = '#ffffff';

let robot = { x: 5, y: 5 };
let initialRobot = { x: 5, y: 5 };
let paintedCells = new Set();
let walls = new Set();

let isExecuting = false;
let executionInterval = null;
let isEditMode = false;

// ==========================================
// DOM
// ==========================================
const el = {
  screenStart: document.getElementById('screen-start'),
  screenQuiz:  document.getElementById('screen-quiz'),
  screenDone:  document.getElementById('screen-done'),
  startForm:   document.getElementById('startForm'),
  lastName:    document.getElementById('lastName'),
  firstName:   document.getElementById('firstName'),
  grade:       document.getElementById('grade'),
  letter:      document.getElementById('letter'),
  progressText: document.getElementById('progressText'),
  progressFill: document.getElementById('progressFill'),
  taskTitle:   document.getElementById('taskTitle'),
  taskDescription: document.getElementById('taskDescription'),
  progressTextToolbar: document.getElementById('progressTextToolbar'),
  finishEmoji: document.getElementById('finishEmoji'),
  finishTitle: document.getElementById('finishTitle'),
  finishText:  document.getElementById('finishText')
};

// ==========================================
// ИНИЦИАЛИЗАЦИЯ
// ==========================================
function init() {
  setupAutoIndent();

  document.addEventListener('click', (e) => {
    document.getElementById('robotMenu').classList.remove('active');
    document.getElementById('programMenu').classList.remove('active');
  });

  el.startForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const ln = el.lastName.value.trim();
    const fn = el.firstName.value.trim();
    const gr = el.grade.value.trim();
    const lt = el.letter.value.trim();
    if (!ln || !fn || !gr || !lt) { alert('Заполните все поля.'); return; }

    state.student = { lastName: ln, firstName: fn, grade: gr, letter: lt };
    state.index = 0;
    state.scores = [0, 0, 0];
    state.submitted = false;
    
    // Генерация уникальных заданий
    state.tasks = [genTask1(), genTask2(), genTask3()];

    el.screenStart.hidden = true;
    el.screenQuiz.hidden = false;
    loadTask(0);
  });
}

// ==========================================
// ЗАГРУЗКА ЗАДАНИЯ
// ==========================================
function loadTask(index) {
  state.index = index;
  const task = state.tasks[index];

  document.getElementById('taskTitle').textContent = `Задание ${index + 1} из ${state.tasks.length}`;
  document.getElementById('taskDescription').textContent = task.desc;
  document.getElementById('progressText').textContent = `Задание ${index + 1} из ${state.tasks.length}`;
  document.getElementById('progressTextToolbar').textContent = `Задание ${index + 1} из ${state.tasks.length}`;
  document.getElementById('progressFill').style.width = `${(index / state.tasks.length) * 100}%`;

  drawTargetPreview(task);

  walls.clear();
  paintedCells.clear();
  initialRobot = { x: task.start.x, y: task.start.y };
  robot = { x: initialRobot.x, y: initialRobot.y };

  for (let i = 0; i < GRID_COLS; i++) { toggleWall(i, 0, 'top', true); toggleWall(i, GRID_ROWS - 1, 'bottom', true); }
  for (let i = 0; i < GRID_ROWS; i++) { toggleWall(0, i, 'left', true); toggleWall(GRID_COLS - 1, i, 'right', true); }

  task.walls.forEach(w => toggleWall(w[0], w[1], w[2]));

  document.getElementById('codeArea').value = '';

  isEditMode = false;
  document.getElementById('btnEditMode').style.color = '#000';
  document.getElementById('btnEditMode').style.fontWeight = 'normal';
  document.getElementById('statusMessage').textContent = "Постройте обстановку по картинке и напишите код";
  document.getElementById('statusMessage').style.color = '#333';

  drawGrid();
}

// ==========================================
// ПРЕВЬЮ
// ==========================================
function drawTargetPreview(task) {
  const previewCanvas = document.getElementById('targetEnvCanvas');
  const pCtx = previewCanvas.getContext('2d');
  const pSize = 20;

  pCtx.fillStyle = COLOR_BG;
  pCtx.fillRect(0, 0, previewCanvas.width, previewCanvas.height);

  pCtx.strokeStyle = '#1e5b37'; pCtx.lineWidth = 1;
  for (let i = 0; i <= GRID_COLS; i++) { pCtx.beginPath(); pCtx.moveTo(i * pSize, 0); pCtx.lineTo(i * pSize, GRID_ROWS * pSize); pCtx.stroke(); }
  for (let i = 0; i <= GRID_ROWS; i++) { pCtx.beginPath(); pCtx.moveTo(0, i * pSize); pCtx.lineTo(GRID_COLS * pSize, i * pSize); pCtx.stroke(); }

  pCtx.strokeStyle = COLOR_WALL; pCtx.lineWidth = 3;

  let tempWalls = new Set();
  const toggle = (x, y, dir) => {
    const opposite = { top: 'bottom', bottom: 'top', left: 'right', right: 'left' };
    let oppX = x, oppY = y;
    if (dir === 'top') oppY--; if (dir === 'bottom') oppY++;
    if (dir === 'left') oppX--; if (dir === 'right') oppX++;
    tempWalls.add(`${x},${y},${dir}`); tempWalls.add(`${oppX},${oppY},${opposite[dir]}`);
  };
  for (let i = 0; i < GRID_COLS; i++) { toggle(i, 0, 'top'); toggle(i, GRID_ROWS-1, 'bottom'); }
  for (let i = 0; i < GRID_ROWS; i++) { toggle(0, i, 'left'); toggle(GRID_COLS-1, i, 'right'); }
  task.walls.forEach(w => toggle(w[0], w[1], w[2]));

  tempWalls.forEach(wall => {
    const [x, y, dir] = wall.split(',');
    const cx = parseInt(x), cy = parseInt(y);
    pCtx.beginPath();
    if (dir === 'top') { pCtx.moveTo(cx * pSize, cy * pSize); pCtx.lineTo((cx + 1) * pSize, cy * pSize); }
    if (dir === 'bottom') { pCtx.moveTo(cx * pSize, (cy + 1) * pSize); pCtx.lineTo((cx + 1) * pSize, (cy + 1) * pSize); }
    if (dir === 'left') { pCtx.moveTo(cx * pSize, cy * pSize); pCtx.lineTo(cx * pSize, (cy + 1) * pSize); }
    if (dir === 'right') { pCtx.moveTo((cx + 1) * pSize, cy * pSize); pCtx.lineTo((cx + 1) * pSize, (cy + 1) * pSize); }
    pCtx.stroke();
  });

  const rx = task.start.x * pSize + pSize / 2; const ry = task.start.y * pSize + pSize / 2;
  pCtx.fillStyle = COLOR_ROBOT; pCtx.strokeStyle = '#000'; pCtx.lineWidth = 1;
  pCtx.beginPath(); pCtx.moveTo(rx, ry - 5); pCtx.lineTo(rx + 5, ry); pCtx.lineTo(rx, ry + 5); pCtx.lineTo(rx - 5, ry); pCtx.closePath(); pCtx.fill(); pCtx.stroke();
}

// ==========================================
// СТЕНЫ И МЕНЮ
// ==========================================
function toggleWall(x, y, dir, forceAdd = false) {
  const opposite = { top: 'bottom', bottom: 'top', left: 'right', right: 'left' };
  let oppX = x, oppY = y;
  if (dir === 'top') oppY--; if (dir === 'bottom') oppY++;
  if (dir === 'left') oppX--; if (dir === 'right') oppX++;
  const key1 = `${x},${y},${dir}`; const key2 = `${oppX},${oppY},${opposite[dir]}`;

  if (forceAdd) { walls.add(key1); walls.add(key2); }
  else {
    if (walls.has(key1)) { walls.delete(key1); walls.delete(key2); }
    else { walls.add(key1); walls.add(key2); }
  }
}

function toggleRobotMenu(e) { e.stopPropagation(); document.getElementById('robotMenu').classList.toggle('active'); document.getElementById('programMenu').classList.remove('active'); }
function toggleProgramMenu(e) { e.stopPropagation(); document.getElementById('programMenu').classList.toggle('active'); document.getElementById('robotMenu').classList.remove('active'); }
function toggleEditMode() { isEditMode = !isEditMode; document.getElementById('btnEditMode').style.color = isEditMode ? '#0000ff' : '#000'; document.getElementById('btnEditMode').style.fontWeight = isEditMode ? 'bold' : 'normal'; document.getElementById('statusMessage').textContent = isEditMode ? "Клик по краю - стена, клик в центр - робот" : "Готов к работе"; drawGrid(); }
function toggleExecutorWindow() { const win = document.getElementById('executorWindow'); win.style.display = win.style.display === 'none' ? 'flex' : 'none'; }

// ==========================================
// РИСОВАНИЕ
// ==========================================
const canvas = document.getElementById('robotCanvas');
const ctx = canvas.getContext('2d');

function drawGrid() {
  ctx.fillStyle = isEditMode ? COLOR_EDIT_BG : COLOR_BG;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = '#1e5b37'; ctx.lineWidth = 1;
  for (let i = 0; i <= GRID_COLS; i++) { ctx.beginPath(); ctx.moveTo(i * CELL_SIZE, 0); ctx.lineTo(i * CELL_SIZE, GRID_ROWS * CELL_SIZE); ctx.stroke(); }
  for (let i = 0; i <= GRID_ROWS; i++) { ctx.beginPath(); ctx.moveTo(0, i * CELL_SIZE); ctx.lineTo(GRID_COLS * CELL_SIZE, i * CELL_SIZE); ctx.stroke(); }

  ctx.fillStyle = '#333'; ctx.font = '12px Arial';
  for (let i = 0; i < GRID_COLS; i++) { ctx.fillText(i, i * CELL_SIZE + CELL_SIZE / 2 - 3, 15); }
  for (let i = 0; i < GRID_ROWS; i++) { ctx.fillText(i, 5, i * CELL_SIZE + CELL_SIZE / 2 + 4); }

  ctx.fillStyle = COLOR_PAINT;
  paintedCells.forEach(cell => { const [x, y] = cell.split(',').map(Number); ctx.fillRect(x * CELL_SIZE, y * CELL_SIZE, CELL_SIZE, CELL_SIZE); });

  ctx.strokeStyle = COLOR_WALL; ctx.lineWidth = 4;
  walls.forEach(wall => {
    const [x, y, dir] = wall.split(','); const cx = parseInt(x), cy = parseInt(y);
    ctx.beginPath();
    if (dir === 'top') { ctx.moveTo(cx * CELL_SIZE, cy * CELL_SIZE); ctx.lineTo((cx + 1) * CELL_SIZE, cy * CELL_SIZE); }
    if (dir === 'bottom') { ctx.moveTo(cx * CELL_SIZE, (cy + 1) * CELL_SIZE); ctx.lineTo((cx + 1) * CELL_SIZE, (cy + 1) * CELL_SIZE); }
    if (dir === 'left') { ctx.moveTo(cx * CELL_SIZE, cy * CELL_SIZE); ctx.lineTo(cx * CELL_SIZE, (cy + 1) * CELL_SIZE); }
    if (dir === 'right') { ctx.moveTo((cx + 1) * CELL_SIZE, cy * CELL_SIZE); ctx.lineTo((cx + 1) * CELL_SIZE, (cy + 1) * CELL_SIZE); }
    ctx.stroke();
  });

  const rx = robot.x * CELL_SIZE + CELL_SIZE / 2; const ry = robot.y * CELL_SIZE + CELL_SIZE / 2;
  ctx.fillStyle = COLOR_ROBOT; ctx.strokeStyle = '#000'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(rx, ry - 10); ctx.lineTo(rx + 10, ry); ctx.lineTo(rx, ry + 10); ctx.lineTo(rx - 10, ry); ctx.closePath(); ctx.fill(); ctx.stroke();
}

canvas.addEventListener('click', (e) => {
  if (!isEditMode) return;
  const rect = canvas.getBoundingClientRect(); const clickX = e.clientX - rect.left; const clickY = e.clientY - rect.top;
  const gridX = Math.floor(clickX / CELL_SIZE); const gridY = Math.floor(clickY / CELL_SIZE);
  const offsetX = clickX % CELL_SIZE; const offsetY = clickY % CELL_SIZE;

  if (offsetX < 10) toggleWall(gridX, gridY, 'left');
  else if (offsetX > CELL_SIZE - 10) toggleWall(gridX, gridY, 'right');
  else if (offsetY < 10) toggleWall(gridX, gridY, 'top');
  else if (offsetY > CELL_SIZE - 10) toggleWall(gridX, gridY, 'bottom');
  else { initialRobot.x = gridX; initialRobot.y = gridY; robot.x = gridX; robot.y = gridY; }
  drawGrid();
});

// ==========================================
// АВТООТСТУПЫ
// ==========================================
function setupAutoIndent() {
  const codeArea = document.getElementById('codeArea');
  codeArea.addEventListener('keydown', function(e) {
    if (e.key === 'Tab') {
      e.preventDefault(); const start = this.selectionStart; const end = this.selectionEnd;
      this.value = this.value.substring(0, start) + "    " + this.value.substring(end);
      this.selectionStart = this.selectionEnd = start + 4;
    } else if (e.key === 'Enter') {
      e.preventDefault(); const start = this.selectionStart; const textBefore = this.value.substring(0, start);
      const lines = textBefore.split('\n'); const currentLine = lines[lines.length - 1];
      let indent = currentLine.match(/^\s*/)[0]; const trimmed = currentLine.trim();
      if (trimmed.startsWith('кц') || trimmed.startsWith('все')) { indent = indent.substring(0, Math.max(0, indent.length - 4)); }
      else if (trimmed.match(/^(нц|если)/) || trimmed.endsWith('то') || trimmed.startsWith('иначе')) { indent += "    "; }
      this.value = textBefore + '\n' + indent + this.value.substring(start);
      this.selectionStart = this.selectionEnd = start + 1 + indent.length;
    }
  });
}

// ==========================================
// СОХРАНЕНИЕ И ПРОВЕРКА (БЕЗ ВИЗУАЛЬНОГО ФИДБЕКА)
// ==========================================
function openSaveDialog() {
  document.getElementById('saveModal').style.display = 'flex';
  document.getElementById('robotMenu').classList.remove('active');
  document.getElementById('programMenu').classList.remove('active');
  setTimeout(() => {
    const input = document.getElementById('fileNameInput');
    input.value = "newfile.kum";
    input.focus();
    input.select();
  }, 100);
}

function closeSaveDialog() {
  document.getElementById('saveModal').style.display = 'none';
}

function saveFile() {
  const name = document.getElementById('fileNameInput').value.trim();
  if (!name || name === 'newfile.kum') {
    // Тихо требуем нормальное имя — подсвечиваем поле, ничего не сообщая
    const input = document.getElementById('fileNameInput');
    input.focus();
    input.select();
    return;
  }

  closeSaveDialog();

  // Проверяем и записываем результат в фоне
  evaluateAndScore();

  // Сразу переходим к следующему заданию или отправляем работу
  if (state.index + 1 < state.tasks.length) {
    loadTask(state.index + 1);
  } else {
    submitResults();
  }
}

// Тихо проверяем программу и записываем 0/1 в state.scores
function evaluateAndScore() {
  state.scores[state.index] = 0; // по умолчанию 0

  try {
    const code = document.getElementById('codeArea').value;
    const ast = parseCode(code);

    robot = { x: initialRobot.x, y: initialRobot.y };
    paintedCells.clear();
    runSync(ast);

    const target = state.tasks[state.index].target;
    const isCorrect = target.length === paintedCells.size && target.every(cell => paintedCells.has(cell));
    state.scores[state.index] = isCorrect ? 1 : 0;
  } catch (e) {
    // Синтаксическая ошибка или робот разбился — просто 0, ученик ничего не видит
    state.scores[state.index] = 0;
    console.warn('Ошибка выполнения (скрыто от ученика):', e.message);
  }
}

// ==========================================
// ПАРСЕР
// ==========================================
function parseCode(code) {
  const rawLines = code.split('\n');
  const lines = rawLines.map(l => l.replace(/\/\/.*/, '').trim()).filter(l => l !== '');

  if (lines.length < 4) throw new Error("Программа слишком короткая. Ожидается каркас: использовать Робот, алг, нач, кон.");

  if (!lines[0].toLowerCase().startsWith('использовать робот')) throw new Error("Первая строка должна быть 'использовать Робот'");
  if (lines[1] !== 'алг') throw new Error("Вторая строка должна быть 'алг'");
  if (lines[2] !== 'нач') throw new Error("Третья строка должна быть 'нач'");
  if (lines[lines.length - 1] !== 'кон') throw new Error("Последняя строка должна быть 'кон'");

  const bodyLines = lines.slice(3, lines.length - 1);
  const ast = []; let stack = [{ block: ast, type: 'root' }];

  for (let line of bodyLines) {
    if (line.startsWith('нц пока')) {
      const cond = line.replace('нц пока', '').trim();
      if (!cond) throw new Error("Отсутствует условие после 'нц пока'");
      const node = { type: 'while', cond, body: [] };
      stack[stack.length-1].block.push(node); 
      stack.push({ block: node.body, type: 'while' });
    } 
    else if (line === 'кц') {
      if (stack.length === 1) throw new Error("Лишний 'кц' без 'нц'");
      const top = stack.pop();
      if (top.type !== 'while') throw new Error("'кц' закрывает не тот блок");
    } 
    else if (line.startsWith('если')) {
      let cond = line.replace('если', '').trim();
      if (cond.endsWith('то')) cond = cond.slice(0, -2).trim();
      else throw new Error("Отсутствует 'то' в условии 'если'");
      
      if (!cond) throw new Error("Отсутствует условие после 'если'");
      const node = { type: 'if', cond, thenBody: [], elseBody: [], inElse: false };
      stack[stack.length-1].block.push(node); 
      stack.push({ block: node.thenBody, type: 'if', node });
    }
    else if (line === 'иначе') {
      const top = stack[stack.length-1];
      if (top.type !== 'if') throw new Error("'иначе' без 'если'");
      if (top.node.inElse) throw new Error("Два 'иначе' в одном 'если'");
      top.node.inElse = true; 
      top.block = top.node.elseBody;
    }
    else if (line === 'все') {
      if (stack.length === 1) throw new Error("Лишний 'все' без 'если'");
      const top = stack.pop();
      if (top.type !== 'if') throw new Error("'все' закрывает не тот блок");
    } 
    else {
      const validCmds = ['вниз', 'вверх', 'влево', 'вправо', 'закрасить'];
      if (!validCmds.includes(line)) throw new Error(`Неизвестная команда: ${line}`);
      stack[stack.length-1].block.push({ type: 'cmd', name: line });
    }
  }

  if (stack.length > 1) {
    const unclosed = stack[stack.length-1].type === 'while' ? "'нц'" : "'если'";
    throw new Error(`Не закрыт блок ${unclosed}. Не хватает 'кц' или 'все'.`);
  }

  return ast;
}

// ==========================================
// ЛОГИКА ИСПОЛНЕНИЯ
// ==========================================
function isFree(dir) {
  const x = robot.x; const y = robot.y;
  if (dir === 'down' || dir === 'снизу') return !walls.has(`${x},${y},bottom`);
  if (dir === 'right' || dir === 'справа') return !walls.has(`${x},${y},right`);
  if (dir === 'left' || dir === 'слева') return !walls.has(`${x},${y},left`);
  if (dir === 'up' || dir === 'сверху') return !walls.has(`${x},${y},top`);
  return false;
}

function evalCond(condStr) {
  condStr = condStr.toLowerCase();
  if (condStr.includes('снизу свободно')) return isFree('down');
  if (condStr.includes('снизу стена')) return !isFree('down');
  if (condStr.includes('справа свободно')) return isFree('right');
  if (condStr.includes('справа стена')) return !isFree('right');
  if (condStr.includes('слева свободно')) return isFree('left');
  if (condStr.includes('слева стена')) return !isFree('left');
  if (condStr.includes('сверху свободно')) return isFree('up');
  if (condStr.includes('сверху стена')) return !isFree('up');
  return false;
}

function runSync(nodes) {
  for (const node of nodes) {
    if (node.type === 'cmd') {
      if (node.name === 'вниз') { if (!isFree('down')) throw new Error('Робот разбился о стену'); robot.y++; }
      else if (node.name === 'вверх') { if (!isFree('up')) throw new Error('Робот разбился о стену'); robot.y--; }
      else if (node.name === 'вправо') { if (!isFree('right')) throw new Error('Робот разбился о стену'); robot.x++; }
      else if (node.name === 'влево') { if (!isFree('left')) throw new Error('Робот разбился о стену'); robot.x--; }
      else if (node.name === 'закрасить') { paintedCells.add(`${robot.x},${robot.y}`); }
    } 
    else if (node.type === 'while') {
      let maxIter = 1000;
      while (evalCond(node.cond)) { runSync(node.body); if (--maxIter < 0) throw new Error('Бесконечный цикл'); }
    } 
    else if (node.type === 'if') { if (evalCond(node.cond)) { runSync(node.thenBody); } else { runSync(node.elseBody); } }
  }
}

// ==========================================
// ВЫПОЛНЕНИЕ (КНОПКИ ПУСК/ШАГ)
// ==========================================
let execGen = null;

function startExecution() {
  if (isExecuting) return;
  if (isEditMode) { isEditMode = false; document.getElementById('btnEditMode').style.color = '#000'; document.getElementById('btnEditMode').style.fontWeight = 'normal'; }
  
  const code = document.getElementById('codeArea').value;
  let execAST;
  try {
    execAST = parseCode(code);
  } catch (syntaxError) {
    document.getElementById('statusMessage').textContent = "❌ Синтаксическая ошибка";
    document.getElementById('statusMessage').style.color = "red";
    return;
  }

  robot = { x: initialRobot.x, y: initialRobot.y }; paintedCells.clear(); drawGrid();
  isExecuting = true; document.getElementById('btnRun').disabled = true; document.getElementById('btnStep').disabled = true;
  document.getElementById('statusMessage').textContent = "Выполнение..."; document.getElementById('statusMessage').style.color = '#333';
  execGen = runBlock(execAST); tick();
}

function stepExecution() {
  if (isExecuting) return;
  if (!execGen) {
    const code = document.getElementById('codeArea').value;
    let execAST;
    try { execAST = parseCode(code); } 
    catch (syntaxError) {
      document.getElementById('statusMessage').textContent = "❌ Синтаксическая ошибка";
      document.getElementById('statusMessage').style.color = "red";
      return;
    }
    robot = { x: initialRobot.x, y: initialRobot.y }; paintedCells.clear(); drawGrid(); execGen = runBlock(execAST);
  }
  try {
    const res = execGen.next();
    if (res.done) { document.getElementById('statusMessage').textContent = "Выполнение завершено"; execGen = null; } 
    else { drawGrid(); document.getElementById('statusMessage').textContent = "Шаг..."; }
  } catch (error) { document.getElementById('statusMessage').textContent = "❌ " + error.message; document.getElementById('statusMessage').style.color = 'red'; execGen = null; }
}

function tick() {
  if (!isExecuting) return;
  try {
    const res = execGen.next();
    if (res.done) {
      document.getElementById('statusMessage').textContent = "Выполнение завершено"; isExecuting = false;
      document.getElementById('btnRun').disabled = false; document.getElementById('btnStep').disabled = false; execGen = null; return;
    }
    drawGrid(); executionInterval = setTimeout(tick, 300);
  } catch (error) {
    document.getElementById('statusMessage').textContent = "❌ " + error.message; document.getElementById('statusMessage').style.color = 'red';
    isExecuting = false; document.getElementById('btnRun').disabled = false; document.getElementById('btnStep').disabled = false; execGen = null;
  }
}

function stopExecution() { isExecuting = false; clearTimeout(executionInterval); execGen = null; document.getElementById('btnRun').disabled = false; document.getElementById('btnStep').disabled = false; document.getElementById('statusMessage').textContent = "Остановлено"; }

function* runBlock(nodes) {
  for (const node of nodes) {
    if (node.type === 'cmd') {
      if (node.name === 'вниз') { if (!isFree('down')) throw new Error('Робот разбился о стену'); robot.y++; }
      else if (node.name === 'вверх') { if (!isFree('up')) throw new Error('Робот разбился о стену'); robot.y--; }
      else if (node.name === 'вправо') { if (!isFree('right')) throw new Error('Робот разбился о стену'); robot.x++; }
      else if (node.name === 'влево') { if (!isFree('left')) throw new Error('Робот разбился о стену'); robot.x--; }
      else if (node.name === 'закрасить') { paintedCells.add(`${robot.x},${robot.y}`); }
      yield; 
    } 
    else if (node.type === 'while') {
      let maxIter = 1000;
      while (evalCond(node.cond)) { yield* runBlock(node.body); if (--maxIter < 0) throw new Error('Бесконечный цикл'); }
    } 
    else if (node.type === 'if') { if (evalCond(node.cond)) { yield* runBlock(node.thenBody); } else { yield* runBlock(node.elseBody); } }
  }
}

// ==========================================
// ОТПРАВКА РЕЗУЛЬТАТОВ
// ==========================================
function submitResults() {
  el.progressFill.style.width = '100%';
  el.progressText.textContent = 'Отправка…';

  const total = state.scores.reduce((a, b) => a + b, 0);
  const now = new Date();
  const dateStr = now.toLocaleString('ru-RU', {
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit'
  });

  fetch(SCRIPT_URL, {
    method: 'POST',
    mode: 'no-cors',
    headers: { 'Content-Type': 'text/plain' },
    body: JSON.stringify({
      work: WORK_ID,
      lastName: state.student.lastName,
      firstName: state.student.firstName,
      grade: state.student.grade,
      letter: state.student.letter,
      date: dateStr,
      scores: state.scores,
      total: total
    })
  })
    .then(() => showDone(true))
    .catch(() => showDone(false));
}

function showDone(ok) {
  state.submitted = true;
  el.screenQuiz.hidden = true;
  el.screenDone.hidden = false;
  el.finishEmoji.textContent = '✅';
  el.finishTitle.textContent = 'Ответы отправлены';
  el.finishText.textContent = 'Спасибо! Оценку вы узнаете от учителя.';
}

// ==========================================
// СТАРТ
// ==========================================
init();