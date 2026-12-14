'use strict';

/* ==========================================================
   САМОСТОЯТЕЛЬНАЯ РАБОТА 7 КЛАСС · Единицы измерения
   12 заданий: 2 перевода · 3 выражения · 1 сортировка
               3 файла (ровно) · 3 файла (округление)
   ========================================================== */

const SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbyF2x-qnIPerEebab8j4PXEr_U7csUGruQROCLgsKYGRUgeBvMjiHnBSEfpGhE881Wk/exec';
const WORK_ID = '7-3sm';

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
  return String(s).replace(/[&<>"']/g, c => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
  ));
}

/* ==========================================================
   ГЕНЕРАТОРЫ
   ========================================================== */

/* ----- 1. Перевод одного числа (2 задания) ----- */
function genSimpleConvert() {
  const variants = [
    () => { const b = pick([16, 24, 32, 48, 64]);
      return { q: `Переведи ${b} бит в байты.`, ans: b / 8 }; },
    () => { const b = pick([2, 3, 4, 6, 8]);
      return { q: `Переведи ${b} байт в биты.`, ans: b * 8 }; },
    () => { const k = pick([1, 2, 4]);
      return { q: `Переведи ${k * 1024} байт в Кбайты.`, ans: k }; },
    () => { const k = pick([1, 2, 3]);
      return { q: `Переведи ${k} Кбайт в байты.`, ans: k * 1024 }; },
    () => { const m = pick([1, 2]);
      return { q: `Переведи ${m * 1024} Кбайт в Мбайты.`, ans: m }; },
    () => { const m = pick([1, 2]);
      return { q: `Переведи ${m} Мбайт в Кбайты.`, ans: m * 1024 }; }
  ];
  const v = pick(variants)();
  return {
    topic: 'Перевод единиц',
    type: 'input',
    title: `${v.q} В ответе укажи только число.`,
    answer: String(v.ans)
  };
}

/* ----- 2. Выражение (3 задания) ----- */
function genExpression() {
  const type = randInt(1, 4);

  if (type === 1) {
    // биты + байты → байты
    const bits = pick([8, 16, 24, 32, 48, 64]);
    const bytes = randInt(1, 8);
    return {
      topic: 'Выражения',
      type: 'input',
      title: `Вычисли и запиши ответ в БАЙТАХ: ${bits} бит + ${bytes} байт.\nВ ответе укажи только число.`,
      answer: String(bits / 8 + bytes)
    };
  }

  if (type === 2) {
    // байты − биты → байты
    const bytes = randInt(3, 10);
    const validBits = [8, 16, 24, 32].filter(b => bytes > b / 8);
    if (validBits.length === 0) return genExpression();
    const bits = pick(validBits);
    return {
      topic: 'Выражения',
      type: 'input',
      title: `Вычисли и запиши ответ в БАЙТАХ: ${bytes} байт − ${bits} бит.\nВ ответе укажи только число.`,
      answer: String(bytes - bits / 8)
    };
  }

  if (type === 3) {
    // байты / биты — во сколько раз
    const bits = pick([8, 16, 32]);
    const mult = randInt(2, 6);
    const bytes = (bits / 8) * mult;
    return {
      topic: 'Выражения',
      type: 'input',
      title: `Вычисли (во сколько раз): ${bytes} байт / ${bits} бит.\nВ ответе укажи только число.`,
      answer: String(mult)
    };
  }

  // type === 4: Кбайт / байт — во сколько раз
  const kb = randInt(1, 2);
  const bytes = pick([256, 512, 1024]);
  const kbInBytes = kb * 1024;
  if (kbInBytes % bytes !== 0) return genExpression();
  return {
    topic: 'Выражения',
    type: 'input',
    title: `Вычисли (во сколько раз): ${kb} Кбайт / ${bytes} байт.\nВ ответе укажи только число.`,
    answer: String(kbInBytes / bytes)
  };
}

/* ----- 3. Сортировка (1 задание) ----- */
function genSort() {
  const pool = [
    { text: '8 бит',   bytes: 1 },
    { text: '16 бит',  bytes: 2 },
    { text: '24 бит',  bytes: 3 },
    { text: '32 бит',  bytes: 4 },
    { text: '64 бит',  bytes: 8 },
    { text: '128 бит', bytes: 16 },
    { text: '256 бит', bytes: 32 },
    { text: '512 бит', bytes: 64 },
    { text: '8 байт',   bytes: 8 },
    { text: '16 байт',  bytes: 16 },
    { text: '32 байт',  bytes: 32 },
    { text: '64 байт',  bytes: 64 },
    { text: '128 байт', bytes: 128 },
    { text: '256 байт', bytes: 256 },
    { text: '512 байт', bytes: 512 },
    { text: '1 Кбайт',  bytes: 1024 },
    { text: '2 Кбайт',  bytes: 2048 }
  ];

  const shuffled = shuffle([...pool]);
  const picked = [];
  for (const item of shuffled) {
    if (!picked.some(p => p.bytes === item.bytes)) {
      picked.push(item);
      if (picked.length === 4) break;
    }
  }

  const isAsc = Math.random() > 0.5;
  const sorted = [...picked].sort((a, b) => isAsc ? a.bytes - b.bytes : b.bytes - a.bytes);

  return {
    topic: 'Сортировка',
    type: 'sort',
    title: `Расположите значения в порядке ${isAsc
      ? 'возрастания (от меньшего к большему)'
      : 'убывания (от большего к меньшему)'}.\nНажимайте на элемент, чтобы переместить его в правую колонку.`,
    items: shuffle(picked.map(p => p.text)),
    correct: sorted.map(p => p.text)
  };
}

/* ----- 4. Количество файлов — ровное (3 задания) ----- */
function genEvenFiles() {
  const options = [
    { drive: 32, file: 1,   du: 'ГБ', fu: 'ГБ' },  // 32
    { drive: 16, file: 2,   du: 'ГБ', fu: 'ГБ' },  // 8
    { drive: 64, file: 8,   du: 'ГБ', fu: 'ГБ' },  // 8
    { drive: 8,  file: 1,   du: 'ГБ', fu: 'ГБ' },  // 8
    { drive: 4,  file: 1,   du: 'ГБ', fu: 'ГБ' },  // 4
    { drive: 4,  file: 512, du: 'ГБ', fu: 'МБ' },  // 8
    { drive: 2,  file: 512, du: 'ГБ', fu: 'МБ' },  // 4
    { drive: 8,  file: 512, du: 'ГБ', fu: 'МБ' },  // 16
    { drive: 4,  file: 256, du: 'ГБ', fu: 'МБ' },  // 16
    { drive: 2,  file: 256, du: 'ГБ', fu: 'МБ' },  // 8
    { drive: 16, file: 4,   du: 'ГБ', fu: 'ГБ' },  // 4
    { drive: 32, file: 8,   du: 'ГБ', fu: 'ГБ' },  // 4
    { drive: 16, file: 1,   du: 'ГБ', fu: 'ГБ' },  // 16
    { drive: 8,  file: 2,   du: 'ГБ', fu: 'ГБ' },  // 4
    { drive: 64, file: 4,   du: 'ГБ', fu: 'ГБ' }   // 16
  ];
  const o = pick(options);

  let answer;
  if (o.du === 'ГБ' && o.fu === 'ГБ') {
    answer = o.drive / o.file;
  } else {
    answer = (o.drive * 1024) / o.file;
  }

  return {
    topic: 'Количество файлов',
    type: 'input',
    title: `Сколько файлов размером ${o.file} ${o.fu} может уместиться на носителе объёмом ${o.drive} ${o.du}?\nВ ответе укажи только число.`,
    answer: String(answer)
  };
}

/* ----- 5. Количество файлов — с округлением (3 задания) ----- */
function genOddFiles() {
  const options = [
    { drive: 16, file: 3,    du: 'ГБ', fu: 'ГБ' },  // 5
    { drive: 32, file: 5,    du: 'ГБ', fu: 'ГБ' },  // 6
    { drive: 8,  file: 3,    du: 'ГБ', fu: 'ГБ' },  // 2
    { drive: 16, file: 5,    du: 'ГБ', fu: 'ГБ' },  // 3
    { drive: 32, file: 6,    du: 'ГБ', fu: 'ГБ' },  // 5
    { drive: 4,  file: 1500, du: 'ГБ', fu: 'МБ' },  // 2
    { drive: 8,  file: 3000, du: 'ГБ', fu: 'МБ' },  // 2
    { drive: 2,  file: 600,  du: 'ГБ', fu: 'МБ' },  // 3
    { drive: 4,  file: 700,  du: 'ГБ', fu: 'МБ' },  // 5
    { drive: 8,  file: 1500, du: 'ГБ', fu: 'МБ' },  // 5
    { drive: 4,  file: 600,  du: 'ГБ', fu: 'МБ' },  // 6
    { drive: 2,  file: 500,  du: 'ГБ', fu: 'МБ' },  // 4
    { drive: 32, file: 7,    du: 'ГБ', fu: 'ГБ' },  // 4
    { drive: 8,  file: 5,    du: 'ГБ', fu: 'ГБ' }   // 1
  ];
  const o = pick(options);

  let answer;
  if (o.du === 'ГБ' && o.fu === 'ГБ') {
    answer = Math.floor(o.drive / o.file);
  } else {
    answer = Math.floor((o.drive * 1024) / o.file);
  }

  return {
    topic: 'Количество файлов',
    type: 'input',
    title: `Определите максимальное количество файлов размером ${o.file} ${o.fu} каждый, которые можно сохранить на носителе объёмом ${o.drive} ${o.du}.\nВ ответе укажи только число.`,
    answer: String(answer)
  };
}

/* ==========================================================
   СБОРКА 12 ЗАДАНИЙ
   ========================================================== */
function generateTasks() {
  const tasks = [];
  // 2 перевода
  tasks.push(genSimpleConvert());
  tasks.push(genSimpleConvert());
  // 3 выражения
  tasks.push(genExpression());
  tasks.push(genExpression());
  tasks.push(genExpression());
  // 1 сортировка
  tasks.push(genSort());
  // 3 файла (ровное)
  tasks.push(genEvenFiles());
  tasks.push(genEvenFiles());
  tasks.push(genEvenFiles());
  // 3 файла (округление)
  tasks.push(genOddFiles());
  tasks.push(genOddFiles());
  tasks.push(genOddFiles());
  return tasks;
}

/* ==========================================================
   СОСТОЯНИЕ
   ========================================================== */
const state = {
  student: { lastName: '', firstName: '', grade: '', letter: '' },
  tasks: [],
  index: 0,
  answers: [],
  scores: [],
  warnedSkip: false,
  sortPool: [],
  sortTarget: []
};

/* ==========================================================
   DOM
   ========================================================== */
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
  updateProgress();

  let html = '';
  html += `<p class="task-topic">${escapeHtml(task.topic)} · Задание ${state.index + 1} из ${state.tasks.length}</p>`;
  html += `<p class="task-instruction">${escapeHtml(task.title)}</p>`;

  if (task.type === 'input') {
    html += '<div class="input-wrap">';
    html += '<input type="text" inputmode="numeric" id="inputAnswer" class="input-answer" placeholder="Введите ответ" autocomplete="off">';
    html += '</div>';
  } else if (task.type === 'sort') {
    html += '<div class="sort-columns">';
    html += '<div class="sort-column"><div class="sort-column-header">Доступные</div><div id="sortPool" class="sort-list"></div></div>';
    html += '<div class="sort-column" style="border-color:var(--accent)"><div class="sort-column-header">Ваш порядок</div><div id="sortTarget" class="sort-list"></div></div>';
    html += '</div>';
  }

  html += '<div class="feedback" id="feedback"></div>';
  html += `<div class="actions">
             <button type="button" class="btn btn-primary" id="nextBtn">
               ${state.index === state.tasks.length - 1 ? 'Завершить и отправить' : 'Далее →'}
             </button>
           </div>`;

  el.taskCard.innerHTML = html;

  if (task.type === 'input') {
    state.answers[state.index] = null;
    const inp = document.getElementById('inputAnswer');
    inp.addEventListener('input', () => {
      state.answers[state.index] = inp.value;
      document.getElementById('feedback').textContent = '';
    });
    inp.addEventListener('keydown', e => {
      if (e.key === 'Enter') { e.preventDefault(); document.getElementById('nextBtn').click(); }
    });
    setTimeout(() => inp.focus(), 100);
  } else if (task.type === 'sort') {
    state.sortPool = [...task.items];
    state.sortTarget = [];
    state.answers[state.index] = null;
    updateSortUI(task);
  }

  document.getElementById('nextBtn').addEventListener('click', onNext);
}

function updateProgress() {
  const total = state.tasks.length;
  el.progressText.textContent = `Задание ${state.index + 1} из ${total}`;
  el.progressFill.style.width = `${(state.index / total) * 100}%`;
}

function updateSortUI(task) {
  const poolList = document.getElementById('sortPool');
  const targetList = document.getElementById('sortTarget');
  if (!poolList || !targetList) return;
  poolList.innerHTML = '';
  targetList.innerHTML = '';

  state.sortPool.forEach((item, idx) => {
    const div = document.createElement('div');
    div.className = 'sort-item';
    div.textContent = item;
    div.addEventListener('click', () => {
      if (state.answers[state.index] !== null) return;
      state.sortTarget.push(item);
      state.sortPool.splice(idx, 1);
      updateSortUI(task);
    });
    poolList.appendChild(div);
  });

  state.sortTarget.forEach((item, idx) => {
    const div = document.createElement('div');
    div.className = 'sort-item in-target';
    div.textContent = item;
    div.addEventListener('click', () => {
      if (state.answers[state.index] !== null) return;
      state.sortPool.push(item);
      state.sortTarget.splice(idx, 1);
      updateSortUI(task);
    });
    targetList.appendChild(div);
  });

  state.answers[state.index] = state.sortTarget.length === task.items.length
    ? state.sortTarget.slice()
    : null;
}

/* ==========================================================
   ПЕРЕХОД
   ========================================================== */
function onNext() {
  const task = state.tasks[state.index];
  const ans = state.answers[state.index];

  if (isEmpty(task, ans)) {
    if (!state.warnedSkip) {
      state.warnedSkip = true;
      document.getElementById('feedback').textContent =
        'Вы не заполнили ответ. Нажмите «Далее» ещё раз, чтобы пропустить без балла.';
      return;
    }
    state.scores[state.index] = 0;
  } else {
    state.scores[state.index] = isCorrect(task, ans) ? 1 : 0;
  }

  if (state.index < state.tasks.length - 1) {
    state.index++;
    renderTask();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  } else {
    submitResults();
  }
}

function isEmpty(task, ans) {
  if (task.type === 'input') return !ans || !String(ans).trim();
  if (task.type === 'sort') return !Array.isArray(ans) || ans.length !== task.items.length;
  return true;
}

function isCorrect(task, ans) {
  if (task.type === 'input') {
    return String(ans).trim().replace(/\s/g, '') === task.answer;
  }
  if (task.type === 'sort') {
    return ans.join('|') === task.correct.join('|');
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
      total: total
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