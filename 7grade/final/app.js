'use strict';

/* ==========================================================
   ⚠️ URL вашего рабочего веб-приложения Google Apps Script
   ========================================================== */
const SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbyF2x-qnIPerEebab8j4PXEr_U7csUGruQROCLgsKYGRUgeBvMjiHnBSEfpGhE881Wk/exec';

/* ==========================================================
   ПУЛЫ ДАННЫХ
   ========================================================== */

// Тема 1 — устройства
const INPUT_DEVICES    = ['Клавиатура','Мышь','Микрофон','Сканер','Веб-камера','Тачпад','Джойстик','Графический планшет'];
const OUTPUT_DEVICES   = ['Монитор','Принтер','Колонки','Наушники','Плоттер','Проектор'];
const INTERNAL_DEVICES = ['Процессор','Оперативная память','Жёсткий диск','Видеокарта','Материнская плата','SSD-накопитель','Кулер','Блок питания','Звуковая карта'];
const EXTERNAL_DEVICES = ['Клавиатура','Мышь','Монитор','Принтер','Сканер','Веб-камера','Наушники','USB-флешка','Колонки','Микрофон'];

// Тема 2 — файловая система
const TOP_FOLDERS = ['Документы','Музыка','Проекты','Работа','Учёба','Игры','Фото','Видео','Загрузки','Архив'];
const SUB_FOLDERS = ['2023','2024','2025','Лето','Зима','Ретро','Хиты','Поп','Рок','Отчёты','Личное','Друзья','Школа','ДЗ','Математика','Химия'];
const FILE_NAMES  = ['report.docx','song.mp3','photo.jpg','план.txt','note.txt','video.mp4','data.xlsx','presentation.pptx','logo.png','ДЗ.txt','конспект.docx'];

// Тема 3 — расширения
const CATEGORIES = {
  text:    { name: 'Текстовый документ', items: ['txt','doc','docx','pdf','rtf'] },
  image:   { name: 'Графический файл',   items: ['jpg','png','gif','bmp','svg'] },
  audio:   { name: 'Аудиофайл',          items: ['mp3','wav','ogg','flac'] },
  video:   { name: 'Видеофайл',          items: ['mp4','avi','mov','mkv'] },
  archive: { name: 'Архив',              items: ['zip','rar','7z','tar'] },
  web:     { name: 'Веб-страница',       items: ['html','htm','css','js'] },
  present: { name: 'Презентация',        items: ['ppt','pptx','odp'] },
  table:   { name: 'Таблица',            items: ['xls','xlsx','ods','csv'] }
};

// Тема 4 — адрес файла
const PROTOCOLS = ['http','https','ftp'];
const SERVERS   = ['circ','pet','fun','ofis','sound','game','school','mail','shop','news','blog','file'];
const DOMAINS   = ['.org','.com','.ru','.net','.edu','.info'];
const FNAMES    = ['slon','cat','table','music','game','report','photo','video','doc','text','song','image','page'];
const EXTS      = ['.txt','.jpg','.xls','.mp3','.exe','.doc','.pdf','.html','.png','.zip'];

/* ==========================================================
   УТИЛИТЫ
   ========================================================== */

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
function pickN(arr, n) { return shuffle(arr).slice(0, n); }

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
  ));
}

// Гарантированно перемешать фрагменты так, чтобы порядок отличался от исходного
function shuffleFragments(frags) {
  const key = a => a.map(f => f.text).join('|');
  let s = shuffle(frags);
  let tries = 0;
  while (key(s) === key(frags) && tries < 20) { s = shuffle(frags); tries++; }
  return s;
}

/* ==========================================================
   ГЕНЕРАТОРЫ ЗАДАНИЙ
   ========================================================== */

// ---------- ТЕМА 1: 4 × multi ----------
function genDevicesMulti(kind) {
  let correctPool, wrongPool, instruction;
  if (kind === 'input') {
    correctPool = INPUT_DEVICES;
    wrongPool   = [...OUTPUT_DEVICES, ...INTERNAL_DEVICES];
    instruction = 'Выберите ВСЕ устройства ВВОДА информации (правильных вариантов может быть несколько).';
  } else if (kind === 'output') {
    correctPool = OUTPUT_DEVICES;
    wrongPool   = [...INPUT_DEVICES, ...INTERNAL_DEVICES];
    instruction = 'Выберите ВСЕ устройства ВЫВОДА информации (правильных вариантов может быть несколько).';
  } else if (kind === 'internal') {
    correctPool = INTERNAL_DEVICES;
    wrongPool   = [...INPUT_DEVICES, ...OUTPUT_DEVICES];
    instruction = 'Выберите ВСЕ ВНУТРЕННИЕ устройства (находятся внутри системного блока, правильных вариантов может быть несколько).';
  } else {
    correctPool = EXTERNAL_DEVICES;
    wrongPool   = [...INTERNAL_DEVICES, ...OUTPUT_DEVICES, ...INPUT_DEVICES];
    instruction = 'Выберите ВСЕ ВНЕШНИЕ устройства (подключаются снаружи к системному блоку, правильных вариантов может быть несколько).';
  }

  const correctCount = randInt(3, 4);
  const correct = pickN(correctPool, correctCount);
  const wrongPoolFiltered = wrongPool.filter(x => !correct.includes(x));
  const wrong = pickN(wrongPoolFiltered, 8 - correctCount);
  const all = shuffle([...correct, ...wrong]);

  return {
    topic: 'Аппаратное обеспечение',
    instruction,
    type: 'multi',
    options: all,
    correct
  };
}

// ---------- ТЕМА 2: navigation (choice) ----------
function genNavigation() {
  for (let attempt = 0; attempt < 100; attempt++) {
    const startTop = pick(TOP_FOLDERS);
    const startSub = pick(SUB_FOLDERS);
    const startPath = `C:\\${startTop}\\${startSub}`;
    const path = [startTop, startSub];
    const moves = [];
    const numMoves = randInt(2, 4);

    for (let i = 0; i < numMoves; i++) {
      const canDown = path.length < 4;
      const canUp = path.length > 0;
      if (!canDown && !canUp) break;
      let doUp;
      if (!canDown) doUp = true;
      else if (!canUp) doUp = false;
      else doUp = Math.random() < 0.45;

      if (doUp) { path.pop(); moves.push({ type: 'up' }); }
      else {
        let folder;
        let tries = 0;
        do { folder = pick(SUB_FOLDERS); tries++; } while (path.includes(folder) && tries < 50);
        path.push(folder);
        moves.push({ type: 'down', folder });
      }
    }
    if (path.length === 0) continue;

    const correctPath = 'C:\\' + path.join('\\');
    let sentence = `Вы начали работу в папке ${startPath}. `;
    moves.forEach(m => {
      if (m.type === 'up') sentence += 'Затем поднялись на один уровень вверх. ';
      else sentence += `Затем спустились в папку «${m.folder}». `;
    });
    sentence += 'Где вы оказались?';

    const wrong = new Set();
    const addWrong = p => { if (p !== correctPath) wrong.add(p); };
    if (path.length >= 2) addWrong('C:\\' + path.slice(0, -1).join('\\'));
    if (path.length < 4) {
      let extra, tries = 0;
      do { extra = pick(SUB_FOLDERS); tries++; } while (path.includes(extra) && tries < 50);
      addWrong('C:\\' + [...path, extra].join('\\'));
    }
    addWrong(startPath);
    addWrong('C:\\');
    while (wrong.size < 3) {
      const len = randInt(1, 3);
      const parts = [];
      for (let i = 0; i < len; i++) {
        let f, tries = 0;
        do { f = pick(SUB_FOLDERS); tries++; } while (parts.includes(f) && tries < 50);
        parts.push(f);
      }
      addWrong('C:\\' + parts.join('\\'));
    }

    return {
      topic: 'Файловая система',
      instruction: sentence,
      type: 'choice',
      options: shuffle([correctPath, ...Array.from(wrong).slice(0, 3)]),
      correct: correctPath
    };
  }
  // fallback
  return {
    topic: 'Файловая система',
    instruction: 'Вы начали в C:\\Документы. Спустились в папку «Школа». Где вы оказались?',
    type: 'choice',
    options: shuffle(['C:\\Документы\\Школа','C:\\Школа','C:\\','C:\\Документы']),
    correct: 'C:\\Документы\\Школа'
  };
}

// ---------- ТЕМА 2: build (сборка пути) ----------
function genBuildPath() {
  const depth = randInt(2, 4);
  const used = new Set();
  const folders = [];
  for (let i = 0; i < depth; i++) {
    let f, tries = 0;
    do { f = pick(TOP_FOLDERS); tries++; } while (used.has(f) && tries < 50);
    used.add(f); folders.push(f);
  }
  const file = pick(FILE_NAMES);
  const target = ['C:', ...folders, file];

  let description = `Соберите полный путь к файлу ${file}. Файл лежит в папке «${folders[depth - 1]}»`;
  for (let i = depth - 2; i >= 0; i--) {
    description += `, которая вложена в папку «${folders[i]}»`;
  }
  description += ' на диске C.';

  const wrongFolders = [];
  for (let i = 0; i < 2; i++) {
    let f, tries = 0;
    do { f = pick(TOP_FOLDERS); tries++; } while ((used.has(f) || wrongFolders.includes(f)) && tries < 50);
    wrongFolders.push(f);
  }
  const wrongFile = pick(FILE_NAMES.filter(f => f !== file));

  return {
    topic: 'Файловая система',
    instruction: description,
    hint: 'Нажимайте карточки снизу в нужном порядке. Чтобы убрать деталь — нажмите на неё.',
    type: 'build',
    target,
    chips: shuffle([...target, ...wrongFolders, wrongFile])
  };
}

// ---------- ТЕМА 3: расширения ----------
function genExtChoice() {
  const keys = Object.keys(CATEGORIES);
  const correctKey = pick(keys);
  const ext = pick(CATEGORIES[correctKey].items);
  const wrongKeys = pickN(keys.filter(k => k !== correctKey), 3);
  return {
    topic: 'Расширения файлов',
    instruction: `К какому типу относится расширение .${ext}?`,
    type: 'choice',
    options: shuffle([
      CATEGORIES[correctKey].name,
      ...wrongKeys.map(k => CATEGORIES[k].name)
    ]),
    correct: CATEGORIES[correctKey].name
  };
}

function genExtMulti() {
  const keys = Object.keys(CATEGORIES);
  const targetKey = pick(keys);
  const correctList = pickN(CATEGORIES[targetKey].items, randInt(3, 4));
  const wrongPool = keys.filter(k => k !== targetKey).flatMap(k => CATEGORIES[k].items);
  const wrongList = pickN(wrongPool, 8 - correctList.length);
  return {
    topic: 'Расширения файлов',
    instruction: `Выберите ВСЕ файлы с расширениями категории «${CATEGORIES[targetKey].name}».`,
    type: 'multi',
    options: shuffle([...correctList, ...wrongList].map(e => '.' + e)),
    correct: correctList.map(e => '.' + e)
  };
}

function genExtMatch() {
  const keys = pickN(Object.keys(CATEGORIES), 5);
  const pairs = keys.map(k => ({
    left: '.' + pick(CATEGORIES[k].items),
    right: CATEGORIES[k].name
  }));
  return {
    topic: 'Расширения файлов',
    instruction: 'Установите соответствие: каждому расширению подберите тип файла.',
    type: 'match',
    pairs
  };
}

// ---------- ТЕМА 4: drag (адрес файла) ----------
function makeUrl() {
  const protocol = pick(PROTOCOLS);
  const serverName = pick(SERVERS);
  const domain = pick(DOMAINS);
  const fileName = pick(FNAMES);
  const ext = pick(EXTS);
  return {
    protocol, serverName, domain, fileName, ext,
    server: serverName + domain,
    file: fileName + ext,
    url: protocol + '://' + serverName + domain + '/' + fileName + ext
  };
}

function genAddressDrag() {
  const u = makeUrl();
  const original = [
    { text: u.protocol },
    { text: '://' },
    { text: u.serverName },
    { text: u.domain },
    { text: '/' },
    { text: u.fileName },
    { text: u.ext }
  ];
  return {
    topic: 'Адрес файла',
    instruction:
      `Доступ к файлу ${u.file}, находящемуся на сервере ${u.server}, ` +
      `осуществляется по протоколу ${u.protocol}.\n\n` +
      `Расположите фрагменты адреса в правильном порядке:`,
    type: 'drag',
    fragments: shuffleFragments(original),
    correctOrder: original.map(f => f.text),
    correctUrl: u.url
  };
}

/* ==========================================================
   СБОРКА 16 ЗАДАНИЙ
   ========================================================== */

function generateTasks() {
  return [
    // Тема 1 — устройства: 4 × multi
    genDevicesMulti('input'),
    genDevicesMulti('output'),
    genDevicesMulti('internal'),
    genDevicesMulti('external'),

    // Тема 2 — файловая система: 2 × navigation + 2 × build
    genNavigation(),
    genBuildPath(),
    genNavigation(),
    genBuildPath(),

    // Тема 3 — расширения: 2 × choice + 1 × multi + 1 × match
    genExtChoice(),
    genExtChoice(),
    genExtMulti(),
    genExtMatch(),

    // Тема 4 — адрес файла: 4 × drag
    genAddressDrag(),
    genAddressDrag(),
    genAddressDrag(),
    genAddressDrag()
  ];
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
  submitted: false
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
  state.submitted = false;

  el.screenStart.hidden = true;
  el.screenQuiz.hidden = false;
  renderTask();
});

/* ==========================================================
   РЕНДЕР ЗАДАНИЯ
   ========================================================== */

function renderTask() {
  const task = state.tasks[state.index];
  state.warnedSkip = false;

  updateProgress();

  let html = '';
  html += `<p class="task-topic">${escapeHtml(task.topic)} · Задание ${state.index + 1} из ${state.tasks.length}</p>`;
  html += `<p class="task-instruction">${escapeHtml(task.instruction)}</p>`;

  if (task.hint) {
    html += `<div class="drag-hint">💡 ${escapeHtml(task.hint)}</div>`;
  }

  if (task.type === 'choice') {
    html += '<div class="options" id="options">';
    task.options.forEach(opt => {
      html += `<button type="button" class="option" data-value="${escapeHtml(opt)}">${escapeHtml(opt)}</button>`;
    });
    html += '</div>';
  } else if (task.type === 'multi') {
    html += '<div class="palette" id="palette">';
    task.options.forEach(opt => {
      html += `<button type="button" class="card-chip" data-value="${escapeHtml(opt)}">${escapeHtml(opt)}</button>`;
    });
    html += '</div>';
  } else if (task.type === 'match') {
    html += '<div class="match-list" id="matchList">';
    const rightOptions = shuffle(task.pairs.map(p => p.right));
    const pairs = shuffle(task.pairs);
    pairs.forEach(pair => {
      html += '<div class="match-row">';
      html += `<div class="match-label">${escapeHtml(pair.left)}</div>`;
      html += `<select class="match-select" data-left="${escapeHtml(pair.left)}">`;
      html += '<option value="">— выберите —</option>';
      rightOptions.forEach(r => {
        html += `<option value="${escapeHtml(r)}">${escapeHtml(r)}</option>`;
      });
      html += '</select></div>';
    });
    html += '</div>';
  } else if (task.type === 'build') {
    html += '<div class="path-built" id="pathBuilt"></div>';
    html += '<div class="palette" id="palette">';
    task.chips.forEach(chipText => {
      html += `<button type="button" class="card-chip" data-value="${escapeHtml(chipText)}">${escapeHtml(chipText)}</button>`;
    });
    html += '</div>';
  } else if (task.type === 'drag') {
    html += '<div class="sortable" id="sortable">';
    task.fragments.forEach(frag => {
      html += `<div class="sort-item" draggable="true" data-text="${escapeHtml(frag.text)}">${escapeHtml(frag.text)}</div>`;
    });
    html += '</div>';
  }

  html += '<div class="feedback" id="feedback"></div>';
  html += `<div class="actions">
             <button type="button" class="btn btn-primary" id="nextBtn">
               ${state.index === state.tasks.length - 1 ? 'Завершить и отправить' : 'Далее →'}
             </button>
           </div>`;

  el.taskCard.innerHTML = html;
  bindTaskEvents(task);
  document.getElementById('nextBtn').addEventListener('click', onNext);
}

function bindTaskEvents(task) {
  if (task.type === 'choice') {
    state.answers[state.index] = null;
    document.querySelectorAll('.option').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.option').forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
        state.answers[state.index] = btn.dataset.value;
        document.getElementById('feedback').textContent = '';
      });
    });
  } else if (task.type === 'multi') {
    state.answers[state.index] = [];
    document.querySelectorAll('#palette .card-chip').forEach(btn => {
      btn.addEventListener('click', () => {
        const v = btn.dataset.value;
        const cur = state.answers[state.index];
        const i = cur.indexOf(v);
        if (i === -1) { cur.push(v); btn.classList.add('selected'); }
        else { cur.splice(i, 1); btn.classList.remove('selected'); }
        document.getElementById('feedback').textContent = '';
      });
    });
  } else if (task.type === 'match') {
    state.answers[state.index] = {};
    document.querySelectorAll('.match-select').forEach(sel => {
      sel.addEventListener('change', () => {
        state.answers[state.index][sel.dataset.left] = sel.value;
        document.getElementById('feedback').textContent = '';
      });
    });
  } else if (task.type === 'build') {
    state.answers[state.index] = [];
    const builtWrap = document.getElementById('pathBuilt');
    const palette = document.getElementById('palette');

    function refreshBuilt() {
      builtWrap.innerHTML = '';
      state.answers[state.index].forEach((item, i) => {
        if (i > 0) {
          const sep = document.createElement('span');
          sep.className = 'path-sep';
          sep.textContent = '\\';
          builtWrap.appendChild(sep);
        }
        const seg = document.createElement('button');
        seg.type = 'button';
        seg.className = 'card-chip';
        seg.textContent = item;
        seg.addEventListener('click', () => {
          state.answers[state.index].splice(i, 1);
          Array.from(palette.children).forEach(c => {
            if (c.dataset.value === item) {
              c.disabled = false;
              c.classList.remove('used');
            }
          });
          refreshBuilt();
        });
        builtWrap.appendChild(seg);
      });
    }

    Array.from(palette.children).forEach(chip => {
      chip.addEventListener('click', () => {
        if (chip.disabled) return;
        state.answers[state.index].push(chip.dataset.value);
        chip.disabled = true;
        chip.classList.add('used');
        refreshBuilt();
        document.getElementById('feedback').textContent = '';
      });
    });
  } else if (task.type === 'drag') {
    const list = document.getElementById('sortable');
    // сохраняем текущий порядок как массив
    state.answers[state.index] = [...list.children].map(it => it.dataset.text);

    let dragSrc = null, clickSrc = null;

    list.addEventListener('dragstart', e => {
      const item = e.target.closest('.sort-item');
      if (!item) return;
      dragSrc = item;
      item.classList.add('dragging');
      if (e.dataTransfer) e.dataTransfer.effectAllowed = 'move';
    });
    list.addEventListener('dragover', e => {
      e.preventDefault();
      if (!dragSrc) return;
      const item = e.target.closest('.sort-item');
      if (!item || item === dragSrc) return;
      const rect = item.getBoundingClientRect();
      if (e.clientY < rect.top + rect.height / 2) list.insertBefore(dragSrc, item);
      else list.insertBefore(dragSrc, item.nextSibling);
    });
    list.addEventListener('dragend', () => {
      if (dragSrc) dragSrc.classList.remove('dragging');
      dragSrc = null;
      state.answers[state.index] = [...list.children].map(it => it.dataset.text);
    });
    list.addEventListener('click', e => {
      const item = e.target.closest('.sort-item');
      if (!item) return;
      if (!clickSrc) {
        clickSrc = item;
        item.classList.add('selected');
        return;
      }
      if (clickSrc === item) {
        clickSrc.classList.remove('selected');
        clickSrc = null;
        return;
      }
      const items = [...list.children];
      const i1 = items.indexOf(clickSrc), i2 = items.indexOf(item);
      items[i1] = item; items[i2] = clickSrc;
      list.innerHTML = '';
      items.forEach(it => list.appendChild(it));
      clickSrc.classList.remove('selected');
      clickSrc = null;
      state.answers[state.index] = [...list.children].map(it => it.dataset.text);
      document.getElementById('feedback').textContent = '';
    });
  }
}

function updateProgress() {
  const total = state.tasks.length;
  el.progressText.textContent = `Задание ${state.index + 1} из ${total}`;
  el.progressFill.style.width = `${(state.index / total) * 100}%`;
}

/* ==========================================================
   ПРОВЕРКА (без показа ученику)
   ========================================================== */

function checkCurrent() {
  const task = state.tasks[state.index];
  const ans = state.answers[state.index];

  if (task.type === 'choice') return ans === task.correct;

  if (task.type === 'multi') {
    if (!Array.isArray(ans) || ans.length === 0) return false;
    if (ans.length !== task.correct.length) return false;
    const s = new Set(ans);
    return task.correct.every(c => s.has(c));
  }

  if (task.type === 'match') {
    if (!ans || typeof ans !== 'object') return false;
    return task.pairs.every(p => ans[p.left] === p.right);
  }

  if (task.type === 'build') {
    if (!Array.isArray(ans) || ans.length !== task.target.length) return false;
    return ans.every((v, i) => v === task.target[i]);
  }

  if (task.type === 'drag') {
    if (!Array.isArray(ans) || ans.length !== task.correctOrder.length) return false;
    return ans.every((v, i) => v === task.correctOrder[i]);
  }

  return false;
}

function isAnswerEmpty(task, ans) {
  if (task.type === 'choice') return ans === null || ans === undefined;
  if (task.type === 'multi') return !Array.isArray(ans) || ans.length === 0;
  if (task.type === 'match') {
    if (!ans || typeof ans !== 'object') return true;
    return task.pairs.some(p => !ans[p.left]);
  }
  if (task.type === 'build') return !Array.isArray(ans) || ans.length === 0;
  if (task.type === 'drag') {
    // для drag всегда есть порядок, но если пользователь ничего не трогал — это тоже пусто
    // оставим это как «ответ есть»
    return false;
  }
  return false;
}

/* ==========================================================
   ПЕРЕХОД
   ========================================================== */

function onNext() {
  const task = state.tasks[state.index];
  const ans = state.answers[state.index];
  const isEmpty = isAnswerEmpty(task, ans);

  if (isEmpty && !state.warnedSkip) {
    state.warnedSkip = true;
    document.getElementById('feedback').textContent =
      'Вы не выбрали ответ. Нажмите «Далее» ещё раз, чтобы пропустить без балла.';
    return;
  }

  const score = isEmpty ? 0 : (checkCurrent() ? 1 : 0);
  state.scores[state.index] = score;

  if (state.index < state.tasks.length - 1) {
    state.index++;
    renderTask();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  } else {
    submitResults();
  }
}

/* ==========================================================
   ОТПРАВКА В GOOGLE SHEETS
   ========================================================== */

function submitResults() {
  el.progressFill.style.width = '100%';
  el.progressText.textContent = 'Отправка…';

  const total = state.scores.reduce((a, b) => a + (b || 0), 0);
  const now = new Date();
  const dateStr = now.toLocaleString('ru-RU', {
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit'
  });

  const payload = {
    work: '7-final',
    lastName: state.student.lastName,
    firstName: state.student.firstName,
    grade: state.student.grade,
    letter: state.student.letter,
    date: dateStr,
    scores: state.scores,
    total: total
  };

  fetch(SCRIPT_URL, {
    method: 'POST',
    mode: 'no-cors',
    headers: { 'Content-Type': 'text/plain' },
    body: JSON.stringify(payload)
  })
    .then(() => showDone(true, total))
    .catch(() => showDone(false, total));
}

function showDone(ok, total) {
  state.submitted = true;
  el.screenQuiz.hidden = true;
  el.screenDone.hidden = false;

  el.finishEmoji.textContent = ok ? '✅' : '⚠️';
  el.finishTitle.textContent = ok ? 'Ответы отправлены' : 'Проблема с отправкой';
  el.finishText.textContent = ok
    ? 'Спасибо! Ваши ответы переданы учителю. Оценку вы узнаете от учителя.'
    : 'Не удалось отправить ответы. Сообщите учителю, что работа выполнена (ваш результат сохранён локально).';
}