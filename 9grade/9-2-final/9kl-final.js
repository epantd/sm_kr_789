'use strict';

/* ==========================================================
   КОНТРОЛЬНАЯ 9 КЛАСС — 18 заданий
   6 БД · 6 старых графов A→G · 6 новых графов A-E
   ========================================================== */

const SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbyF2x-qnIPerEebab8j4PXEr_U7csUGruQROCLgsKYGRUgeBvMjiHnBSEfpGhE881Wk/exec';
const WORK_ID = '9-2-final';
const STUDENTS_COUNT = 20;

/* ---------------------- УТИЛИТЫ ---------------------- */

function randInt(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

/* ==========================================================
   БЛОК 1: БД (6 заданий)
   ========================================================== */

const SURNAMES = ['Иванов','Смирнов','Кузнецов','Попов','Васильев','Петров','Соколов','Михайлов','Новиков','Фёдоров','Морозов','Волков','Алексеев','Лебедев','Семёнов','Козлов','Степанов','Николаев','Орлов','Андреев','Макаров','Никитин','Захаров','Зайцев','Соловьёв','Борисов','Яковлев','Григорьев','Романов','Воробьёв','Сергеев','Кузьмин','Фролов','Александров','Дмитриев'];
const CITIES = ['Москва', 'Казань', 'Сочи'];
const GENDERS = ['М', 'Ж'];
const GRADES = [3, 4, 5];

const DB_COLUMNS = [
  { key: 'name',   label: 'Фамилия',    numeric: false },
  { key: 'city',   label: 'Город',      numeric: false },
  { key: 'gender', label: 'Пол',        numeric: false },
  { key: 'math',   label: 'Математика', numeric: true },
  { key: 'rus',    label: 'Русский',    numeric: true },
  { key: 'eng',    label: 'Английский', numeric: true }
];

const DB_TASK_CONFIGS = [
  // 1
  [
    { text: 'Из Москвы получили «5» по математике', fn: s => s.city === 'Москва' && s.math === 5 },
    { text: 'Девочки получили «4» или «5» по русскому', fn: s => s.gender === 'Ж' && s.rus >= 4 },
    { text: 'Из Казани получили «4» или «5» по английскому', fn: s => s.city === 'Казань' && s.eng >= 4 },
    { type: 'avg', text: 'Средний балл по математике у учеников из Сочи', filterFn: s => s.city === 'Сочи', column: 'math' }
  ],
  // 2
  [
    { text: 'Мальчики из Сочи получили «5» по русскому', fn: s => s.city === 'Сочи' && s.gender === 'М' && s.rus === 5 },
    { text: 'Девочки получили «5» по английскому', fn: s => s.gender === 'Ж' && s.eng === 5 },
    { text: 'Ученики с «4» и «5» по всем трём предметам', fn: s => s.math >= 4 && s.rus >= 4 && s.eng >= 4 },
    { type: 'avg', text: 'Средний балл по английскому у девочек', filterFn: s => s.gender === 'Ж', column: 'eng' }
  ],
  // 3
  [
    { text: 'Из Казани получили «4» по математике', fn: s => s.city === 'Казань' && s.math === 4 },
    { text: 'Девочки из Москвы получили «3» по русскому', fn: s => s.city === 'Москва' && s.gender === 'Ж' && s.rus === 3 },
    { text: 'Мальчики получили «5» по математике', fn: s => s.gender === 'М' && s.math === 5 },
    { type: 'avg', text: 'Средний балл по русскому у учеников из Казани', filterFn: s => s.city === 'Казань', column: 'rus' }
  ],
  // 4
  [
    { text: 'Из Москвы получили «4» по математике', fn: s => s.city === 'Москва' && s.math === 4 },
    { text: 'Девочки получили «5» и по русскому, и по английскому', fn: s => s.gender === 'Ж' && s.rus === 5 && s.eng === 5 },
    { text: 'Из Сочи получили «5» по всем трём предметам', fn: s => s.city === 'Сочи' && s.math === 5 && s.rus === 5 && s.eng === 5 },
    { type: 'avg', text: 'Средний балл по математике у мальчиков', filterFn: s => s.gender === 'М', column: 'math' }
  ],
  // 5
  [
    { text: 'Мальчики из Москвы получили «4» по математике', fn: s => s.city === 'Москва' && s.gender === 'М' && s.math === 4 },
    { text: 'Девочки из Казани получили «5» по русскому', fn: s => s.city === 'Казань' && s.gender === 'Ж' && s.rus === 5 },
    { text: 'Ученики из Сочи получили «3» по английскому', fn: s => s.city === 'Сочи' && s.eng === 3 },
    { type: 'avg', text: 'Средний балл по математике у девочек из Казани', filterFn: s => s.city === 'Казань' && s.gender === 'Ж', column: 'math' }
  ],
  // 6
  [
    { text: 'Мальчики получили «5» по английскому', fn: s => s.gender === 'М' && s.eng === 5 },
    { text: 'Из Москвы получили «3» по русскому', fn: s => s.city === 'Москва' && s.rus === 3 },
    { text: 'Девочки из Сочи получили «4» или «5» по математике', fn: s => s.city === 'Сочи' && s.gender === 'Ж' && s.math >= 4 },
    { type: 'avg', text: 'Средний балл по английскому у мальчиков из Москвы', filterFn: s => s.city === 'Москва' && s.gender === 'М', column: 'eng' }
  ]
];

function generateStudents() {
  const names = shuffle([...SURNAMES]).slice(0, STUDENTS_COUNT);
  return names.map(name => ({
    name, city: pick(CITIES), gender: pick(GENDERS),
    math: pick(GRADES), rus: pick(GRADES), eng: pick(GRADES)
  }));
}

function computeAverage(students, filterFn, column) {
  const matching = students.filter(filterFn);
  if (!matching.length) return null;
  const vals = matching.map(s => Number(s[column])).filter(v => !isNaN(v));
  if (!vals.length) return null;
  return vals.reduce((a, b) => a + b, 0) / vals.length;
}

function generateDBTask(taskIndex) {
  const config = DB_TASK_CONFIGS[taskIndex];
  const filterConfigs = config.filter(c => c.type !== 'avg');
  const avgConfig = config.find(c => c.type === 'avg');

  let students = null, values = null, avgInfo = null;

  for (let attempt = 0; attempt < 500; attempt++) {
    const candidate = generateStudents();
    const cValues = filterConfigs.map(cfg => candidate.filter(cfg.fn).length);
    if (cValues.some(v => v < 2 || v > 10)) continue;
    if (cValues[0] === cValues[1] || cValues[1] === cValues[2] || cValues[0] === cValues[2]) continue;
    if (Math.max(...cValues) / Math.min(...cValues) > 4) continue;

    const matching = candidate.filter(avgConfig.filterFn);
    if (matching.length < 3) continue;
    const avg = computeAverage(candidate, avgConfig.filterFn, avgConfig.column);
    if (avg === null) continue;
    if (Math.abs(avg - Math.round(avg)) < 0.05) continue;

    students = candidate;
    values = cValues;
    avgInfo = { text: avgConfig.text, filterFn: avgConfig.filterFn, column: avgConfig.column, correct: avg.toFixed(2) };
    break;
  }

  if (!students) {
    students = generateStudents();
    values = filterConfigs.map(cfg => students.filter(cfg.fn).length);
    const avg = computeAverage(students, avgConfig.filterFn, avgConfig.column) || 0;
    avgInfo = { text: avgConfig.text, filterFn: avgConfig.filterFn, column: avgConfig.column, correct: avg.toFixed(2) };
  }

  return {
    type: 'db_chart',
    students,
    subQuestions: filterConfigs.map((c, i) => ({ text: c.text, correct: String(values[i]) })),
    avgQuestion: avgInfo
  };
}

/* ==========================================================
   БЛОК 2: СТАРЫЕ ГРАФЫ A→G (6 заданий)
   ========================================================== */

const NODES = {
  A: { x: 80,  y: 200 }, B: { x: 180, y: 100 }, C: { x: 200, y: 300 },
  E: { x: 300, y: 200 }, D: { x: 320, y: 120 }, F: { x: 340, y: 280 },
  G: { x: 440, y: 200 }
};
const POSSIBLE_EDGES = [
  ['A','B'],['A','C'],['A','E'],['B','D'],['B','E'],
  ['C','E'],['C','F'],['D','G'],['E','D'],['E','F'],['E','G'],['F','G']
];
const SAFE_FALLBACK_EDGES = [
  ['A','B'],['A','C'],['B','D'],['B','E'],
  ['C','E'],['C','F'],['D','G'],['E','G'],['F','G']
];

function countPaths(edges, start, end) {
  if (start === end) return 1;
  const dp = {};
  for (let n in NODES) dp[n] = 0;
  dp[start] = 1;
  const sortedNodes = Object.keys(NODES).sort((a, b) => NODES[a].x - NODES[b].x);
  sortedNodes.forEach(u => {
    edges.forEach(([from, to]) => { if (from === u) dp[to] += dp[u]; });
  });
  return dp[end];
}
function getIntermediateNodes(edges, start, end) {
  const valid = [];
  const all = Object.keys(NODES).filter(n => n !== start && n !== end);
  all.forEach(node => {
    if (countPaths(edges, start, node) > 0 && countPaths(edges, node, end) > 0) valid.push(node);
  });
  return valid;
}
function generateRandomEdges(targetMin, targetMax) {
  let bestEdges = null, bestDiff = Infinity;
  const target = (targetMin + targetMax) / 2;
  for (let attempt = 0; attempt < 300; attempt++) {
    const edges = [];
    POSSIBLE_EDGES.forEach(([u, v]) => { if (Math.random() < 0.55) edges.push([u, v]); });
    let valid = true;
    for (const node of Object.keys(NODES)) {
      if (node === 'A' || node === 'G') continue;
      if (!edges.some(([u, v]) => v === node) || !edges.some(([u, v]) => u === node)) { valid = false; break; }
    }
    if (!valid) continue;
    const paths = countPaths(edges, 'A', 'G');
    if (paths >= targetMin && paths <= targetMax) return edges;
    if (paths > 0) {
      const diff = Math.abs(paths - target);
      if (diff < bestDiff) { bestDiff = diff; bestEdges = edges; }
    }
  }
  return bestEdges || SAFE_FALLBACK_EDGES.slice();
}
function renderGraphToSVG(edges) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 520 400');
  svg.setAttribute('class', 'graph-svg');
  const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
  defs.innerHTML = `<marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" fill="#b45309" /></marker>`;
  svg.appendChild(defs);
  edges.forEach(([u, v]) => {
    const p1 = NODES[u], p2 = NODES[v];
    if (!p1 || !p2) return;
    const dx = p2.x - p1.x, dy = p2.y - p1.y;
    const len = Math.sqrt(dx * dx + dy * dy);
    const ux = dx / len, uy = dy / len;
    const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    line.setAttribute('x1', p1.x + ux * 6);
    line.setAttribute('y1', p1.y + uy * 6);
    line.setAttribute('x2', p2.x - ux * 14);
    line.setAttribute('y2', p2.y - uy * 14);
    line.setAttribute('stroke', '#b45309');
    line.setAttribute('stroke-width', '2');
    line.setAttribute('marker-end', 'url(#arrow)');
    svg.appendChild(line);
  });
  for (const [label, pos] of Object.entries(NODES)) {
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    c.setAttribute('cx', pos.x); c.setAttribute('cy', pos.y);
    c.setAttribute('r', '4'); c.setAttribute('fill', '#b45309');
    g.appendChild(c);
    const t = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    t.setAttribute('x', pos.x); t.setAttribute('y', pos.y - 10);
    t.setAttribute('text-anchor', 'middle');
    t.setAttribute('font-family', 'Arial, sans-serif');
    t.setAttribute('font-size', '16'); t.setAttribute('font-weight', 'bold');
    t.setAttribute('fill', '#1e293b'); t.textContent = label;
    g.appendChild(t); svg.appendChild(g);
  }
  return svg;
}
function generateSimpleGraphTask(lastAnswer) {
  for (let a = 0; a < 100; a++) {
    const edges = generateRandomEdges(4, 25);
    const paths = countPaths(edges, 'A', 'G');
    if (paths > 0 && paths !== lastAnswer) return { edges, paths };
  }
  return { edges: SAFE_FALLBACK_EDGES.slice(), paths: countPaths(SAFE_FALLBACK_EDGES, 'A', 'G') };
}
function generateThroughTask(lastAnswer) {
  for (let a = 0; a < 100; a++) {
    const edges = generateRandomEdges(4, 25);
    const inter = getIntermediateNodes(edges, 'A', 'G');
    if (!inter.length) continue;
    const t = pick(inter);
    const p = countPaths(edges, 'A', t) * countPaths(edges, t, 'G');
    if (p > 0 && p !== lastAnswer) return { edges, targetNode: t, paths: p };
  }
  const edges = SAFE_FALLBACK_EDGES.slice();
  return { edges, targetNode: 'E', paths: countPaths(edges, 'A', 'E') * countPaths(edges, 'E', 'G') };
}
function generateNotThroughTask(lastAnswer) {
  for (let a = 0; a < 100; a++) {
    const edges = generateRandomEdges(4, 25);
    const inter = getIntermediateNodes(edges, 'A', 'G');
    if (!inter.length) continue;
    const t = pick(inter);
    const total = countPaths(edges, 'A', 'G');
    const through = countPaths(edges, 'A', t) * countPaths(edges, t, 'G');
    const p = total - through;
    if (p > 0 && p !== lastAnswer) return { edges, targetNode: t, paths: p };
  }
  const edges = SAFE_FALLBACK_EDGES.slice();
  const total = countPaths(edges, 'A', 'G');
  const through = countPaths(edges, 'A', 'E') * countPaths(edges, 'E', 'G');
  return { edges, targetNode: 'E', paths: total - through };
}

/* ==========================================================
   БЛОК 3: НОВЫЕ ГРАФЫ A-E (6 заданий, все — build + min path)
   ========================================================== */

const NODES_LAST = ['A', 'B', 'C', 'D', 'E'];
const COORDS_LAST = {
  'A': { x: 80,  y: 150 },
  'B': { x: 220, y: 80 },
  'C': { x: 420, y: 80 },
  'D': { x: 320, y: 200 },
  'E': { x: 220, y: 270 }
};

function getTableHTMLLast(graph) {
  let html = '<table class="data-table"><tr><th></th>';
  NODES_LAST.forEach(n => html += `<th>${n}</th>`);
  html += '</tr>';
  NODES_LAST.forEach(r => {
    html += `<tr><th>${r}</th>`;
    NODES_LAST.forEach(c => {
      if (r === c) html += `<td class="empty"></td>`;
      else if (graph[r] && graph[r][c]) html += `<td>${graph[r][c]}</td>`;
      else html += `<td></td>`;
    });
    html += '</tr>';
  });
  html += '</table>';
  return html;
}

function getGraphHTMLLast(graph, options = {}) {
  let lines = '', texts = '', nodes = '';
  const showEdges = options.showEdges;
  const showWeights = options.showWeights !== false;
  const okEdges = options.okEdges || [];
  const wrongEdges = options.wrongEdges || [];
  const missedEdges = options.missedEdges || [];
  const activeNode = options.activeNode;

  const edgesToDraw = [];
  for (let u in graph) {
    for (let v in graph[u]) {
      const id = [u, v].sort().join('-');
      if (edgesToDraw.find(e => e.id === id)) continue;
      const exists = showEdges === undefined || showEdges.includes(id);
      if (!exists) continue;
      edgesToDraw.push({ id, u, v, weight: graph[u][v], exists: true });
    }
  }
  if (showEdges) {
    showEdges.forEach(id => {
      if (edgesToDraw.find(e => e.id === id)) return;
      const [u, v] = id.split('-');
      edgesToDraw.push({ id, u, v, weight: null, exists: false });
    });
  }

  edgesToDraw.forEach(e => {
    const p1 = COORDS_LAST[e.u], p2 = COORDS_LAST[e.v];
    if (!p1 || !p2) return;
    let cls = 'graph-edge';
    if (okEdges.includes(e.id)) cls += ' ok';
    else if (wrongEdges.includes(e.id)) cls += ' wrong';
    else if (missedEdges.includes(e.id)) cls += ' missed';
    else if (!e.exists) cls += ' unknown';
    lines += `<line x1="${p1.x}" y1="${p1.y}" x2="${p2.x}" y2="${p2.y}" class="${cls}"/>`;
    if (showWeights && e.weight !== null) {
      const mx = (p1.x + p2.x) / 2, my = (p1.y + p2.y) / 2;
      texts += `<circle cx="${mx}" cy="${my}" r="12" fill="#f8fafc" pointer-events="none"/>`;
      texts += `<text x="${mx}" y="${my}" class="graph-weight">${e.weight}</text>`;
    }
  });

  NODES_LAST.forEach(n => {
    const p = COORDS_LAST[n];
    let cls = 'graph-node';
    if (options.startNode === n) cls += ' start';
    if (options.endNode === n) cls += ' end';
    if (activeNode === n) cls += ' active';
    nodes += `<circle cx="${p.x}" cy="${p.y}" r="18" class="${cls}" data-node="${n}"/>`;
    nodes += `<text x="${p.x}" y="${p.y}" class="graph-text">${n}</text>`;
  });

  return `<div class="graph-container">
    <svg viewBox="0 0 500 320" class="graph-svg-last" id="mainGraphLast">
      ${lines}${texts}${nodes}
    </svg>
  </div>`;
}

function getAllEdgeIdsLast(graph) {
  const edges = [];
  for (let u in graph) {
    for (let v in graph[u]) {
      if (u < v) edges.push(u + '-' + v);
    }
  }
  return edges;
}
function findAllPathsLast(graph, start, end) {
  const paths = [];
  const visited = new Set();
  function dfs(current, path) {
    visited.add(current);
    path.push(current);
    if (current === end) paths.push([...path]);
    else {
      for (let next in graph[current]) if (!visited.has(next)) dfs(next, path);
    }
    path.pop();
    visited.delete(current);
  }
  dfs(start, []);
  return paths;
}
function getPathLengthLast(graph, path) {
  let len = 0;
  for (let i = 0; i < path.length - 1; i++) len += graph[path[i]][path[i + 1]];
  return len;
}
function generateRandomGraphLast() {
  const graph = {};
  NODES_LAST.forEach(n => graph[n] = {});
  for (let i = 1; i < NODES_LAST.length; i++) {
    const parent = NODES_LAST[randInt(0, i - 1)];
    const child = NODES_LAST[i];
    const w = randInt(1, 9);
    graph[parent][child] = w;
    graph[child][parent] = w;
  }
  const extra = randInt(1, 2);
  let added = 0;
  for (let attempt = 0; attempt < 50 && added < extra; attempt++) {
    const u = NODES_LAST[randInt(0, 4)];
    const v = NODES_LAST[randInt(0, 4)];
    if (u === v || graph[u][v] !== undefined) continue;
    const w = randInt(1, 9);
    graph[u][v] = w;
    graph[v][u] = w;
    added++;
  }
  return graph;
}

// Генератор «построить + мин. длина», уникальный граф
function genNewGraphTask(start, end, usedSignatures) {
  for (let attempt = 0; attempt < 300; attempt++) {
    const g = generateRandomGraphLast();
    const sig = JSON.stringify(g);
    if (usedSignatures.has(sig)) continue;
    const paths = findAllPathsLast(g, start, end);
    if (paths.length < 1) continue;
    usedSignatures.add(sig);
    const minLen = Math.min(...paths.map(p => getPathLengthLast(g, p)));
    return {
      type: 'graph_full',
      instruction:
        `Постройте граф по таблице (кликайте узлы, чтобы соединить) ` +
        `и найдите длину <b>кратчайшего пути</b> из <b>${start}</b> в <b>${end}</b>.`,
      table: getTableHTMLLast(g),
      graph: g,
      requiredEdges: getAllEdgeIdsLast(g),
      startNode: start,
      endNode: end,
      minLength: minLen
    };
  }
  // fallback — гарантированно связный граф с путём A→C
  const g = {
    A: { B: 2, C: 5 }, B: { A: 2, C: 1 }, C: { A: 5, B: 1, D: 3 },
    D: { C: 3 }, E: {}
  };
  return {
    type: 'graph_full',
    instruction:
      `Постройте граф по таблице и найдите длину <b>кратчайшего пути</b> из <b>${start}</b> в <b>${end}</b>.`,
    table: getTableHTMLLast(g),
    graph: g,
    requiredEdges: getAllEdgeIdsLast(g),
    startNode: start,
    endNode: end,
    minLength: 3
  };
}

/* ==========================================================
   СБОРКА 18 ЗАДАНИЙ
   ========================================================== */

function generateTasks() {
  const tasks = [];

  // 1–6: БД
  for (let i = 0; i < 6; i++) tasks.push(generateDBTask(i));

  // 7–12: старые графы A→G: 2 простых + 2 НЕ через + 2 через
  let lastAnswer = null;

  for (let i = 0; i < 2; i++) {
    const r = generateSimpleGraphTask(lastAnswer);
    lastAnswer = r.paths;
    tasks.push({
      type: 'graph',
      instruction: 'На рисунке — схема дорог. По каждой дороге можно двигаться только в одном направлении (по стрелке).\nСколько существует различных путей из города A в город G?',
      graphEdges: r.edges,
      correct: String(r.paths)
    });
  }
  for (let i = 0; i < 2; i++) {
    const r = generateNotThroughTask(lastAnswer);
    lastAnswer = r.paths;
    tasks.push({
      type: 'graph',
      instruction: `На рисунке — схема дорог.\nСколько существует различных путей из города A в город G, **не проходящих** через город ${r.targetNode}?`,
      graphEdges: r.edges,
      correct: String(r.paths)
    });
  }
  for (let i = 0; i < 2; i++) {
    const r = generateThroughTask(lastAnswer);
    lastAnswer = r.paths;
    tasks.push({
      type: 'graph',
      instruction: `На рисунке — схема дорог.\nСколько существует различных путей из города A в город G, **проходящих** через город ${r.targetNode}?`,
      graphEdges: r.edges,
      correct: String(r.paths)
    });
  }

  // 13–18: новые графы, все «построить + мин. путь», разные пары start→end и уникальные графы
  const usedSignatures = new Set();
  const pairs = [
    ['A', 'C'],
    ['A', 'D'],
    ['A', 'E'],
    ['B', 'D'],
    ['B', 'E'],
    ['C', 'E']
  ];
  pairs.forEach(([s, e]) => {
    tasks.push(genNewGraphTask(s, e, usedSignatures));
  });

  return tasks;
}

/* ==========================================================
   СОСТОЯНИЕ / DOM
   ========================================================== */

const state = {
  student: { lastName: '', firstName: '', grade: '', letter: '' },
  tasks: [],
  index: 0,
  answers: [],
  scores: [],
  warnedSkip: false
};

const el = {
  screenStart: document.getElementById('screen-start'),
  screenQuiz:  document.getElementById('screen-quiz'),
  screenDone:  document.getElementById('screen-done'),
  startForm:   document.getElementById('startForm'),
  lastName:    document.getElementById('lastName'),
  firstName:   document.getElementById('firstName'),
  grade:       document.getElementById('grade'),
  letter:      document.getElementById('letter'),
  taskCard:    document.getElementById('taskCard'),
  progressText: document.getElementById('progressText'),
  progressFill: document.getElementById('progressFill'),
  finishEmoji: document.getElementById('finishEmoji'),
  finishTitle: document.getElementById('finishTitle'),
  finishText:  document.getElementById('finishText')
};

/* ==========================================================
   СТАРТ
   ========================================================== */

el.startForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const ln = el.lastName.value.trim();
  const fn = el.firstName.value.trim();
  const gr = el.grade.value.trim();
  const lt = el.letter.value.trim();
  if (!ln || !fn || !gr || !lt) { alert('Заполните все поля.'); return; }

  state.student = { lastName: ln, firstName: fn, grade: gr, letter: lt };
  state.tasks = generateTasks();
  state.index = 0;
  state.answers = [];
  state.scores = [];
  state.warnedSkip = false;

  el.screenStart.hidden = true;
  el.screenQuiz.hidden = false;
  renderTask();
});

/* ==========================================================
   РЕНДЕР
   ========================================================== */

function renderTask() {
  const task = state.tasks[state.index];
  state.warnedSkip = false;

  el.progressText.textContent = `Задание ${state.index + 1} из ${state.tasks.length}`;
  el.progressFill.style.width = `${(state.index / state.tasks.length) * 100}%`;

  if (task.type === 'db_chart') {
    renderDBChart(task);
  } else if (task.type === 'graph') {
    renderGraphAtoG(task);
  } else if (task.type === 'graph_full') {
    renderGraphFull(task);
  }

  document.getElementById('nextBtn').addEventListener('click', onNext);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function renderDBChart(task) {
  state.answers[state.index] = { values: ['', '', ''], avgValue: '', chartBuilt: false, chartType: null };
  let html = `<p class="task-topic">Задание ${state.index + 1} · База данных</p>`;
  html += `<p class="task-instruction">Выделите заголовки нужных столбцов, нажмите «🔽 Фильтр» в верхней панели, настройте фильтры, подсчитайте строки. Заполните мини-таблицу и поле среднего балла, выделите мини-таблицу, постройте круговую диаграмму через «Вставка → Диаграмма...» (тип выбирайте сами).</p>`;
  html += renderDBTaskHTML(task);
  html += '<div class="feedback" id="feedback"></div>';
  html += `<div class="actions"><button type="button" class="btn btn-primary" id="nextBtn">${state.index === state.tasks.length - 1 ? 'Завершить и отправить' : 'Далее →'}</button></div>`;
  el.taskCard.innerHTML = html;

  document.querySelectorAll('.table-input').forEach(inp => {
    inp.addEventListener('input', () => {
      const i = +inp.dataset.qidx;
      if (!isNaN(i)) state.answers[state.index].values[i] = inp.value.trim();
    });
  });
  const avgInput = document.getElementById('avgInput');
  if (avgInput) {
    avgInput.addEventListener('input', () => {
      state.answers[state.index].avgValue = avgInput.value.trim();
    });
  }
  attachDBEvents(task, state.answers[state.index]);
}

function renderGraphAtoG(task) {
  state.answers[state.index] = '';
  let html = `<p class="task-topic">Задание ${state.index + 1} · Графы</p>`;
  html += `<p class="task-instruction">${escapeHtml(task.instruction).replace(/\*\*(.*?)\*\*/g, '<b>$1</b>')}</p>`;
  html += `<div class="graph-container" id="graph-container"></div>`;
  html += `<div class="input-wrap"><input type="text" inputmode="numeric" id="inputAnswer" class="input-answer" placeholder="Ответ" autocomplete="off"></div>`;
  html += '<div class="feedback" id="feedback"></div>';
  html += `<div class="actions"><button type="button" class="btn btn-primary" id="nextBtn">${state.index === state.tasks.length - 1 ? 'Завершить и отправить' : 'Далее →'}</button></div>`;
  el.taskCard.innerHTML = html;

  document.getElementById('graph-container').appendChild(renderGraphToSVG(task.graphEdges));
  const inp = document.getElementById('inputAnswer');
  inp.addEventListener('input', () => { state.answers[state.index] = inp.value.trim(); });
  inp.addEventListener('keydown', e => {
    if (e.key === 'Enter') { e.preventDefault(); document.getElementById('nextBtn').click(); }
  });
  setTimeout(() => inp.focus(), 100);
}

function renderGraphFull(task) {
  state.answers[state.index] = { edges: [], activeNode: null, minLength: '' };
  let html = `<p class="task-topic">Задание ${state.index + 1} · Граф и кратчайший путь</p>`;
  html += `<p class="task-instruction">${task.instruction}</p>`;
  html += '<div class="table-wrap">' + task.table + '</div>';
  html += '<div id="graphBuildArea"></div>';
  html += `<div class="min-len-row">
    <span>Длина кратчайшего пути ${task.startNode} → ${task.endNode}:</span>
    <input type="text" inputmode="numeric" id="minLenInput" placeholder="?" maxlength="3" autocomplete="off">
  </div>`;
  html += '<div class="feedback" id="feedback"></div>';
  html += `<div class="actions"><button type="button" class="btn btn-primary" id="nextBtn">${state.index === state.tasks.length - 1 ? 'Завершить и отправить' : 'Далее →'}</button></div>`;
  el.taskCard.innerHTML = html;

  const container = document.getElementById('graphBuildArea');
  const ans = state.answers[state.index];

  function redraw() {
    container.innerHTML = getGraphHTMLLast(task.graph, {
      showEdges: ans.edges,
      showWeights: false,
      activeNode: ans.activeNode
    });

    const counter = document.createElement('p');
    counter.className = 'edge-counter';
    counter.innerHTML = `Построено рёбер: <b>${ans.edges.length}</b>`;
    container.appendChild(counter);

    container.querySelectorAll('.graph-node').forEach(node => {
      node.addEventListener('click', () => {
        const nodeId = node.dataset.node;
        if (!ans.activeNode) {
          ans.activeNode = nodeId;
          redraw();
        } else if (ans.activeNode === nodeId) {
          ans.activeNode = null;
          redraw();
        } else {
          const edgeId = [ans.activeNode, nodeId].sort().join('-');
          const idx = ans.edges.indexOf(edgeId);
          if (idx >= 0) ans.edges.splice(idx, 1);
          else ans.edges.push(edgeId);
          ans.activeNode = null;
          redraw();
        }
      });
    });
  }
  redraw();

  const inp = document.getElementById('minLenInput');
  inp.addEventListener('input', () => { ans.minLength = inp.value.trim(); });
  inp.addEventListener('keydown', e => {
    if (e.key === 'Enter') { e.preventDefault(); document.getElementById('nextBtn').click(); }
  });
}

/* ==========================================================
   РЕНДЕР БД-ЗАДАНИЯ (из самостоятельной)
   ========================================================== */

function renderDBTaskHTML(task) {
  let html = '';
  html += '<div class="data-toolbar">';
  html += '<span class="data-toolbar-label">Таблица данных</span>';
  html += '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">';
  html += '<div class="menu-wrapper">';
  html += '<button type="button" class="toolbar-btn" id="insertMainBtn">Вставка ▾</button>';
  html += '<div class="dropdown-menu" id="insertMainMenu" hidden>';
  html += '<button type="button" class="dropdown-item" id="insertMainChart">📊 Диаграмма...</button>';
  html += '</div></div>';
  html += '<button type="button" class="toolbar-btn" id="sortMainBtn">↕ Сортировка</button>';
  html += '<button type="button" class="toolbar-btn" id="filterMainBtn">🔽 Фильтр</button>';
  html += '<button type="button" class="toolbar-btn" id="resetMainBtn">✖ Сбросить</button>';
  html += '</div></div>';
  html += '<div class="table-wrap"><table class="data-table" id="dbTable"><thead><tr>';
  DB_COLUMNS.forEach(col => {
    html += `<th class="header-cell" data-col="${col.key}"><div class="th-inner"><span>${col.label}</span></div></th>`;
  });
  html += '</tr></thead><tbody></tbody></table></div>';
  html += '<div class="db-status-bar" id="dbStatsBar"></div>';
  html += '<p class="task-instruction" style="margin-top:16px;">Подсчитайте с помощью фильтров и впишите значения в мини-таблицу:</p>';
  html += '<table class="mini-table" id="dbMiniTable"><thead><tr><th>№</th><th>Вопрос</th><th>Ответ</th></tr></thead><tbody>';
  task.subQuestions.forEach((q, i) => {
    html += `<tr><td>${i + 1}</td><td style="text-align:left">${escapeHtml(q.text)}</td><td><input type="text" inputmode="numeric" class="table-input" data-qidx="${i}" placeholder="?" maxlength="3"></td></tr>`;
  });
  html += '</tbody></table>';
  html += `<div style="margin:18px auto;padding:14px 18px;background:#fef3c7;border-left:4px solid #b45309;border-radius:10px;max-width:650px;">
    <p style="margin:0 0 10px;font-size:14px;line-height:1.5;"><b>🧮 Дополнительный вопрос:</b> ${escapeHtml(task.avgQuestion.text)}</p>
    <input type="text" class="table-input" id="avgInput" placeholder="Среднее" style="width:140px;margin:0 auto;display:block;">
    <p style="margin:8px 0 0;font-size:12px;color:#b45309;text-align:center;">💡 Примените нужный фильтр, кликните по заголовку числового столбца — среднее появится в панели под таблицей.</p>
  </div>`;
  html += '<p class="table-info" style="text-align:center;color:var(--muted);">Выделите мини-таблицу (кликните по ней), затем нажмите «Вставка → Диаграмма...» в верхней панели.</p>';
  html += '<div id="dbChartContainer"></div>';
  return html;
}

function attachDBEvents(task, ansObj) {
  const students = task.students;
  const stateFilters = {};
  const selectedHeaders = new Set();
  const filterHeaders = new Set();
  let sortCol = null, sortDir = 'asc';
  let miniTableSelected = false;
  let lastSelectedCol = null;

  const tableEl = document.getElementById('dbTable');
  const tbody = tableEl.querySelector('tbody');
  const statsBar = document.getElementById('dbStatsBar');
  const miniTableEl = document.getElementById('dbMiniTable');
  const chartContainer = document.getElementById('dbChartContainer');
  const insertMenu = document.getElementById('insertMainMenu');

  function getFilteredData() {
    let data = [...students];
    for (const col in stateFilters) {
      const v = stateFilters[col];
      if (v && v !== 'all') data = data.filter(r => String(r[col]) === String(v));
    }
    if (sortCol) {
      data.sort((a, b) => {
        const va = a[sortCol], vb = b[sortCol];
        if (typeof va === 'string') return sortDir === 'asc' ? va.localeCompare(vb) : vb.localeCompare(va);
        return sortDir === 'asc' ? va - vb : vb - va;
      });
    }
    return data;
  }
  function renderStatsBar(data) {
    let html = `<span>Строк: <b>${data.length}</b></span>`;
    if (lastSelectedCol) {
      const col = DB_COLUMNS.find(c => c.key === lastSelectedCol);
      if (col) {
        html += `<span>Столбец: <b>${col.label}</b></span>`;
        if (col.numeric) {
          const vals = data.map(s => Number(s[lastSelectedCol])).filter(v => !isNaN(v));
          if (vals.length) {
            const sum = vals.reduce((a, b) => a + b, 0);
            html += `<span>Сумма: <b>${sum}</b></span>`;
            html += `<span>Среднее: <b>${(sum / vals.length).toFixed(2)}</b></span>`;
          }
        }
      }
    }
    statsBar.innerHTML = html;
  }
  function renderRows() {
    const data = getFilteredData();
    tbody.innerHTML = '';
    if (!data.length) {
      tbody.innerHTML = `<tr><td colspan="${DB_COLUMNS.length}" style="color:var(--muted);padding:14px;">Нет строк по фильтру</td></tr>`;
    } else {
      data.forEach(s => {
        const tr = document.createElement('tr');
        DB_COLUMNS.forEach(col => {
          const td = document.createElement('td');
          td.textContent = s[col.key];
          tr.appendChild(td);
        });
        tbody.appendChild(tr);
      });
    }
    renderStatsBar(data);
  }
  function renderHeader() {
    tableEl.querySelectorAll('th.header-cell').forEach(th => {
      const col = th.dataset.col;
      th.classList.toggle('selected-header', selectedHeaders.has(col));
      const thInner = th.querySelector('.th-inner');
      thInner.querySelectorAll('.filter-select').forEach(x => x.remove());
      if (filterHeaders.has(col)) {
        const uniq = [...new Set(students.map(s => s[col]))].sort();
        const sel = document.createElement('select');
        sel.className = 'filter-select';
        sel.style.cssText = 'font-family:inherit;font-size:11px;padding:2px 4px;border-radius:4px;border:1px solid var(--border);background:#fff;max-width:90px;cursor:pointer;';
        sel.innerHTML = `<option value="all">Все</option>` + uniq.map(v => `<option value="${v}">${v}</option>`).join('');
        if (stateFilters[col]) sel.value = stateFilters[col];
        sel.addEventListener('click', e => e.stopPropagation());
        sel.addEventListener('change', () => {
          if (sel.value === 'all') delete stateFilters[col];
          else stateFilters[col] = sel.value;
          renderRows();
        });
        thInner.appendChild(sel);
      }
    });
  }

  tableEl.querySelectorAll('th.header-cell').forEach(th => {
    th.addEventListener('click', (e) => {
      if (e.target.closest('.filter-select')) return;
      const col = th.dataset.col;
      if (selectedHeaders.has(col)) selectedHeaders.delete(col);
      else selectedHeaders.add(col);
      lastSelectedCol = col;
      renderHeader();
      renderRows();
    });
  });

  document.getElementById('filterMainBtn').addEventListener('click', () => {
    if (selectedHeaders.size === 0) {
      if (filterHeaders.size > 0) {
        filterHeaders.clear();
        for (const k in stateFilters) delete stateFilters[k];
        renderHeader(); renderRows();
      } else alert('Сначала выделите заголовки столбцов, затем нажмите «Фильтр».');
    } else {
      selectedHeaders.forEach(h => filterHeaders.add(h));
      selectedHeaders.clear();
      renderHeader(); renderRows();
    }
  });

  document.getElementById('sortMainBtn').addEventListener('click', () => {
    const lastCol = [...selectedHeaders].pop() || lastSelectedCol;
    if (!lastCol) { alert('Сначала выделите столбец.'); return; }
    if (sortCol === lastCol) sortDir = sortDir === 'asc' ? 'desc' : 'asc';
    else { sortCol = lastCol; sortDir = 'asc'; }
    renderRows();
  });

  document.getElementById('resetMainBtn').addEventListener('click', () => {
    filterHeaders.clear(); selectedHeaders.clear();
    for (const k in stateFilters) delete stateFilters[k];
    sortCol = null; lastSelectedCol = null;
    renderHeader(); renderRows();
  });

  const insertBtn = document.getElementById('insertMainBtn');
  insertBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    insertMenu.hidden = !insertMenu.hidden;
  });

  document.getElementById('insertMainChart').addEventListener('click', (e) => {
    e.stopPropagation();
    insertMenu.hidden = true;
    if (!miniTableSelected) { alert('Сначала выделите мини-таблицу.'); return; }
    const inputs = miniTableEl.querySelectorAll('.table-input');
    const vals = [];
    let allFilled = true;
    inputs.forEach(inp => {
      const v = inp.value.trim();
      if (!v) allFilled = false;
      vals.push(v);
    });
    const avgInput = document.getElementById('avgInput');
    const avgVal = avgInput.value.trim();
    if (!avgVal) allFilled = false;
    if (!allFilled) { alert('Заполните все поля.'); return; }

    openChartWizard({
      onInsert: (type) => {
        ansObj.chartBuilt = true;
        ansObj.chartType = type;
        if (type === 'pie') {
          chartContainer.innerHTML = buildPieHTML(vals.map(v => parseInt(v, 10) || 0));
        } else {
          chartContainer.innerHTML = '<p style="text-align:center;color:var(--muted);">Для этого задания нужна круговая.</p>';
        }
      }
    });
  });

  miniTableEl.addEventListener('click', (e) => {
    if (e.target.tagName === 'INPUT') return;
    miniTableSelected = true;
    miniTableEl.classList.add('selected');
  });
  miniTableEl.querySelectorAll('.table-input').forEach(inp => {
    inp.addEventListener('focus', () => { miniTableSelected = true; miniTableEl.classList.add('selected'); });
  });

  document.addEventListener('click', () => { insertMenu.hidden = true; }, { once: true });

  renderHeader();
  renderRows();
}

function openChartWizard({ onInsert }) {
  const ov = document.createElement('div');
  ov.className = 'modal-overlay';
  ov.innerHTML = `
    <div class="modal-content">
      <button type="button" class="modal-close" id="cwClose">&times;</button>
      <h2 style="margin:0 0 14px;font-size:20px;">Мастер диаграмм</h2>
      <p style="font-size:13px;color:var(--muted);margin:0 0 12px;">Выберите тип диаграммы:</p>
      <div class="chart-type-options">
        <label class="chart-type-option"><input type="radio" name="ct" value="bar"><span>📊 Столбчатая</span></label>
        <label class="chart-type-option"><input type="radio" name="ct" value="pie"><span>🥧 Круговая</span></label>
        <label class="chart-type-option"><input type="radio" name="ct" value="line"><span>📈 Линейная</span></label>
      </div>
      <p id="cwMsg" style="color:var(--red);font-size:13px;text-align:center;min-height:18px;margin:6px 0;"></p>
      <div style="display:flex;gap:10px;justify-content:flex-end;">
        <button type="button" class="btn" style="background:#fff;color:var(--accent-dark);border:1px solid #c7d5f0;padding:10px 18px;" id="cwCancel">Отмена</button>
        <button type="button" class="btn btn-primary" style="padding:10px 18px;" id="cwOk">Готово</button>
      </div>
    </div>`;
  document.body.appendChild(ov);

  const msgEl = ov.querySelector('#cwMsg');
  const updateActive = () => {
    ov.querySelectorAll('.chart-type-option').forEach(l => l.classList.remove('active'));
    const c = ov.querySelector('input[name="ct"]:checked');
    if (c) { c.closest('.chart-type-option').classList.add('active'); msgEl.textContent = ''; }
  };
  ov.querySelectorAll('input[name="ct"]').forEach(r => r.addEventListener('change', updateActive));

  const close = () => ov.remove();
  ov.querySelector('#cwClose').addEventListener('click', close);
  ov.querySelector('#cwCancel').addEventListener('click', close);
  ov.querySelector('#cwOk').addEventListener('click', () => {
    const c = ov.querySelector('input[name="ct"]:checked');
    if (!c) { msgEl.textContent = 'Выберите тип диаграммы.'; return; }
    close(); onInsert(c.value);
  });
}

function buildPieHTML(vals) {
  const total = vals.reduce((a, b) => a + b, 0);
  if (!total) return '<p style="text-align:center;color:var(--muted)">Нет данных</p>';
  const colors = ['#4f6ef7', '#16a34a', '#f59e0b'];
  const labels = ['Вопрос 1', 'Вопрос 2', 'Вопрос 3'];
  let acc = 0;
  const parts = [], legend = [];
  vals.forEach((v, i) => {
    const pct = (v / total) * 100;
    parts.push(`${colors[i]} ${acc}% ${acc + pct}%`);
    acc += pct;
    legend.push(`<span><i style="background:${colors[i]}"></i>${labels[i]}: ${v}</span>`);
  });
  return `<div class="chart-container">
    <div class="pie-chart" style="background:conic-gradient(${parts.join(', ')})"></div>
    <div class="chart-legend">${legend.join('')}</div>
  </div>`;
}

/* ==========================================================
   ПЕРЕХОД / ОЦЕНКА
   ========================================================== */

function onNext() {
  const task = state.tasks[state.index];
  const ans = state.answers[state.index];

  if (isEmpty(task, ans)) {
    if (!state.warnedSkip) {
      state.warnedSkip = true;
      const fb = document.getElementById('feedback');
      if (fb) fb.textContent = 'Вы не заполнили ответ полностью. Нажмите «Далее» ещё раз, чтобы пропустить без балла.';
      return;
    }
    state.scores[state.index] = 0;
  } else {
    state.scores[state.index] = isCorrect(task, ans) ? 1 : 0;
  }

  if (state.index < state.tasks.length - 1) {
    state.index++;
    renderTask();
  } else {
    submitResults();
  }
}

function isEmpty(task, ans) {
  if (task.type === 'db_chart') {
    if (!ans) return true;
    if (ans.values.some(v => !String(v).trim())) return true;
    if (!ans.avgValue || !String(ans.avgValue).trim()) return true;
    if (!ans.chartBuilt) return true;
    return false;
  }
  if (task.type === 'graph') return !ans || !String(ans).trim();
  if (task.type === 'graph_full') {
    if (!ans) return true;
    if (!ans.edges || ans.edges.length === 0) return true;
    if (!ans.minLength || !String(ans.minLength).trim()) return true;
    return false;
  }
  return true;
}

function checkAvgAnswer(avgQuestion, students, userVal) {
  const matching = students.filter(avgQuestion.filterFn);
  if (!matching.length) return false;
  const vals = matching.map(s => Number(s[avgQuestion.column])).filter(v => !isNaN(v));
  if (!vals.length) return false;
  const avg = vals.reduce((a, b) => a + b, 0) / vals.length;
  const userNum = parseFloat(String(userVal).trim().replace(',', '.'));
  if (isNaN(userNum)) return false;
  return Math.abs(userNum - avg) < 0.005;
}

function isCorrect(task, ans) {
  if (task.type === 'db_chart') {
    const valsOk = task.subQuestions.every((q, i) => String(ans.values[i]).trim() === q.correct);
    const avgOk = checkAvgAnswer(task.avgQuestion, task.students, ans.avgValue);
    return valsOk && avgOk && ans.chartBuilt && ans.chartType === 'pie';
  }
  if (task.type === 'graph') {
    return String(ans).trim().replace(/\s/g, '') === task.correct;
  }
  if (task.type === 'graph_full') {
    const ue = ans.edges.slice().sort().join(',');
    const ce = task.requiredEdges.slice().sort().join(',');
    const lenOk = parseInt(ans.minLength, 10) === task.minLength;
    return ue === ce && lenOk;
  }
  return false;
}

/* ==========================================================
   ОТПРАВКА
   ========================================================== */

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
      total
    })
  })
    .then(() => showDone(true))
    .catch(() => showDone(false));
}

function showDone(ok) {
  el.screenQuiz.hidden = true;
  el.screenDone.hidden = false;
  el.finishEmoji.textContent = ok ? '✅' : '⚠️';
  el.finishTitle.textContent = ok ? 'Ответы отправлены' : 'Проблема с отправкой';
  el.finishText.textContent = ok
    ? 'Спасибо! Ваши ответы переданы учителю. Оценку вы узнаете от учителя.'
    : 'Не удалось отправить ответы. Сообщите учителю.';
}