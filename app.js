'use strict';

const main = document.querySelector('#main');
const storageKey = 'de-practicum-1';
const examDuration = 4 * 60 * 60 * 1000;
let state = { answered: {}, checked: {}, timer: null };
let ticker;

try {
  const saved = JSON.parse(localStorage.getItem(storageKey) || 'null');
  if (saved && typeof saved.answered === 'object' && saved.answered &&
      typeof saved.checked === 'object' && saved.checked) state = saved;
  // Preserve the completed sections of the first prototype on the same origin.
  const basics = JSON.parse(localStorage.getItem('de-db-zero-v1') || '[]');
  if (Array.isArray(basics)) {
    basics.filter(i => Number.isInteger(i) && quizzes[0][i])
      .forEach(i => { state.answered['0-' + i] = true; });
  }
} catch {}

function save() {
  try { localStorage.setItem(storageKey, JSON.stringify(state)); } catch {}
}

// Modules and quiz options are bundled author-written content.
function completed(number) {
  return modules[number].lessons.filter((_, lesson) => state.answered[number + '-' + lesson]).length;
}

function home() {
  const total = modules.reduce((count, item) => count + item.lessons.length, 0);
  const done = modules.reduce((count, _, number) => count + completed(number), 0);
  const resume = modules.findIndex((item, number) => completed(number) < item.lessons.length);
  const target = resume < 0 ? 0 : resume;
  return `
    <section class="hero">
      <div>
        <p>09.02.07 · Python, Tkinter и PostgreSQL</p>
        <h1>Подготовка к<br>демоэкзамену</h1>
        <p>Разбери навык, проверь себя на примере и повтори в своём проекте.</p>
        <div class="actions">
          <a class="button" href="#module-${target}">${done && resume >= 0 ? 'Продолжить обучение' : 'Начать с нуля'}</a>
          <a class="button secondary" href="#exam">Решить вариант на время</a>
        </div>
      </div>
      <div class="progress-panel">
        <strong>Прогресс по упражнениям</strong>
        <div class="progress-value">${done} / ${total}</div>
        <progress value="${done}" max="${total}" aria-label="Выполненные упражнения"></progress>
        <p>Прогресс сохраняется в этом браузере.</p>
      </div>
    </section>
    <h2 class="section-title">Учебные модули</h2>
    <div class="grid">
      ${modules.map((item, number) => `
        <article class="card">
          <p class="meta">${number === 5 ? 'Модуль 5 · Вариативная часть' : 'Модуль ' + number}</p>
          <h3>${item.title}</h3>
          <p>${item.goal}</p>
          <p class="meta">${completed(number)} из ${item.lessons.length} упражнений</p>
          <div class="actions"><a href="#module-${number}">Открыть модуль</a></div>
        </article>`).join('')}
    </div>`;
}

const examples = {
  '0-0': '<div class="table-wrap"><table><caption>Товары</caption><thead><tr><th scope="col">Артикул</th><th scope="col">Название</th><th scope="col">Цена, ₽</th></tr></thead><tbody><tr><td>SC-001</td><td>Тайга</td><td>3200</td></tr><tr><td>SC-002</td><td>Север</td><td>2100</td></tr></tbody></table></div>',
  '0-5': '<pre><code>SELECT p.name, oi.quantity\nFROM order_items AS oi\nJOIN products AS p ON p.product_id = oi.product_id\nWHERE oi.order_id = 101;</code></pre>',
  '0-final': '<div class="table-wrap"><table><caption>Учебная выгрузка заказов</caption><thead><tr><th scope="col">Заказ</th><th scope="col">Дата</th><th scope="col">Клиент</th><th scope="col">Артикул</th><th scope="col">Товар</th><th scope="col">Количество</th></tr></thead><tbody><tr><td>101</td><td>12.12</td><td>7</td><td>SC-001</td><td>Тайга</td><td>2</td></tr><tr><td>101</td><td>12.12</td><td>7</td><td>SC-002</td><td>Север</td><td>1</td></tr><tr><td>102</td><td>13.12</td><td>7</td><td>SC-002</td><td>Север</td><td>2</td></tr><tr><td>103</td><td>13.12</td><td>8</td><td>SC-001</td><td>Тайга</td><td>1</td></tr><tr><td>103</td><td>13.12</td><td>8</td><td>SC-003</td><td>Ветер</td><td>3</td></tr></tbody></table></div><details><summary>Сверить схему</summary><ul><li>clients: client_id (PK)</li><li>orders: order_id (PK), order_date, client_id (FK)</li><li>products: product_id (PK), article (UNIQUE), name</li><li>order_items: item_id (PK), order_id (FK), product_id (FK), quantity</li></ul></details>'
};

function lessonCard(number, lesson, index) {
  const [name, theory, prompt, explanation, task] = lesson;
  const id = number + '-' + index;
  const options = quizzes[number][index].map((text, value) => ({text, value}));
  const offset = (number + index) % options.length;
  const order = options.slice(offset).concat(options.slice(0, offset));
  return `
    <article class="panel" id="lesson-${id}">
      <h2 id="heading-${id}" tabindex="-1">${name}</h2>
      <p>${theory}</p>
      ${examples[id] || ''}
      <form data-quiz="${id}">
        <fieldset>
          <legend>${prompt}</legend>
          ${order.map(option => `<label class="option"><input type="radio" name="answer" value="${option.value}"> <span>${option.text}</span></label>`).join('')}
        </fieldset>
        <div class="actions"><button type="submit">Проверить ответ</button></div>
        <p class="feedback" role="status">${state.answered[id] ? 'Упражнение пройдено.' : ''}</p>
        <details${state.answered[id] ? '' : ' hidden'}><summary>Разбор ответа</summary><p>${explanation}</p></details>
      </form>
      <h3>В своём проекте</h3>
      <p>${task}</p>
      <label class="option"><input type="checkbox" data-practice="${id}"${state.checked[id] ? ' checked' : ''}> Проверил у себя</label>
    </article>`;
}

function modulePage(number) {
  const item = modules[number];
  return `
    <a class="back" href="#home">← Все модули</a>
    <p class="meta">Модуль ${number}${number === 5 ? ' · Вариативная часть' : ''}</p>
    <h1>${item.title}</h1>
    <p>${item.goal}</p>
    <div class="module-layout">
      <aside class="lesson-nav" aria-label="Темы модуля">
        <strong>Темы модуля</strong>
        ${item.lessons.map(([name], index) => `<a href="#module-${number}/${index}">${name}</a>`).join('')}
        <a href="#module-${number}/final">Итоговая практика</a>
      </aside>
      <section>
        ${item.lessons.map((lesson, index) => lessonCard(number, lesson, index)).join('')}
        <article class="panel" id="lesson-${number}-final">
          <h2 tabindex="-1">Итоговая практика</h2>
          <p>${item.final}</p>
          ${examples[number + '-final'] || ''}
          <label class="option"><input type="checkbox" data-practice="${number}-final"${state.checked[number + '-final'] ? ' checked' : ''}> Итоговое задание выполнено</label>
          <div class="actions"><a class="button secondary" href="${number < 5 ? '#module-' + (number + 1) : '#exam'}">${number < 5 ? 'Следующий модуль' : 'К вариантам на время'}</a></div>
        </article>
      </section>
    </div>`;
}

const variants = [
  ['02', 'Северный цех', 'Каталог обуви, размеры, остатки и заказы.', 'Severny_Cekh'],
  ['03', 'Открытая мастерская', 'Афиша мастер-классов, сеансы, свободные места и записи.', 'Otkrytaya_Masterskaya']
];

function exam() {
  return `
    <h1>Пробный ДЭ</h1>
    <p>Выбери вариант, скачай задание и исходники. На выполнение отведено 4 часа.</p>
    <section class="panel" aria-label="Таймер экзамена">
      <h2>Таймер</h2>
      <div class="timer" id="timer" role="timer" aria-label="Оставшееся время">04:00:00</div>
      <p id="timer-status" role="status"></p>
      <div class="actions">
        <button type="button" id="start" data-timer="start">Начать тренировку</button>
        <button type="button" id="reset" class="secondary" data-timer="reset">Сбросить таймер</button>
      </div>
    </section>
    <h2 class="section-title">Варианты</h2>
    <div class="grid exam-grid">
      ${variants.map(([number, name, description, file]) => `<article class="card">
        <p class="meta">Вариант ${number} · Задания 1–4</p>
        <h3>${name}</h3><p>${description}</p>
        <div class="actions">
          <a href="materials/Zadanie_${file}.pdf">Открыть задание (PDF)</a>
          <a href="materials/DE_09.02.07_Variant_${number}_${file}.zip" download>Скачать комплект (ZIP)</a>
        </div>
      </article>`).join('')}
    </div>
    <h2 class="section-title">Перед сдачей</h2>
    <div class="panel">
      ${['Схема, SQL-скрипт и данные воспроизводятся на чистой базе.',
         'Каталог запускается. Проверены вход, роли и оформление.',
         'Изменения заказа или записи отражаются в базе и интерфейсе.',
         'В папке решения есть краткая инструкция запуска.'].map((text, index) =>
           `<label class="option"><input type="checkbox" data-practice="exam-${index}"${state.checked['exam-' + index] ? ' checked' : ''}> ${text}</label>`).join('')}
    </div>`;
}

function updateTimer() {
  const timer = document.querySelector('#timer');
  const end = Number.isFinite(state.timer) ? state.timer : null;
  const remaining = end === null ? examDuration : Math.max(0, end - Date.now());
  const seconds = Math.ceil(remaining / 1000);
  const parts = [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60];
  timer.textContent = parts.map(part => String(part).padStart(2, '0')).join(':');
  document.querySelector('#start').disabled = end !== null;
  document.querySelector('#reset').disabled = end === null;
  const status = document.querySelector('#timer-status');
  const message = end === null ? 'Запусти таймер, когда будешь готов.' :
    seconds ? 'Отсчёт продолжится при обновлении страницы.' : 'Время тренировки закончилось.';
  if (status.textContent !== message) status.textContent = message;
}

let currentPage = '';
function render(focus = true) {
  const raw = location.hash.slice(1);
  if (raw === 'main') { main.focus(); return; }
  const route = raw.match(/^module-([0-5])(?:\/(\d+|final))?$/);
  const page = route ? 'module-' + route[1] : ['exam', 'board'].includes(raw) ? raw : 'home';
  if (page !== currentPage) {
    clearInterval(ticker);
    currentPage = page;
    main.innerHTML = route ? modulePage(Number(route[1])) : page === 'exam' ? exam() : page === 'board' ? boardPage() : home();
    document.querySelectorAll('[data-page]').forEach(link => {
      const active = page.startsWith('module-') ? 'home' : page;
      if (link.dataset.page === active) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
    if (page === 'board') mountBoard(main.querySelector('#skill-board'));
    if (page === 'exam') {
      updateTimer();
      ticker = setInterval(updateTimer, 1000);
    }
  }
  const topic = route?.[2] && document.querySelector('#lesson-' + route[1] + '-' + route[2]);
  if (topic) {
    topic.querySelector('h2').focus({preventScroll: true});
    topic.scrollIntoView();
  } else if (focus) {
    main.focus({preventScroll: true});
    window.scrollTo(0, 0);
  }
}

main.addEventListener('submit', event => {
  const form = event.target;
  const id = form.dataset.quiz;
  if (!id) return;
  event.preventDefault();
  const answer = new FormData(form).get('answer');
  const feedback = form.querySelector('.feedback');
  if (answer === null) {
    feedback.textContent = 'Сначала выбери вариант ответа.';
    feedback.className = 'feedback retry';
    return;
  }
  const correct = answer === '0';
  if (correct) {
    state.answered[id] = true;
    save();
  }
  form.querySelector('details').hidden = false;
  feedback.textContent = correct ? 'Верно. Упражнение пройдено.' : 'Попробуй ещё раз. Можно открыть разбор.';
  feedback.className = 'feedback ' + (correct ? 'good' : 'retry');
});

main.addEventListener('change', event => {
  const input = event.target;
  if (!input.dataset.practice) return;
  state.checked[input.dataset.practice] = input.checked;
  save();
});

main.addEventListener('click', event => {
  const action = event.target.dataset.timer;
  if (!action) return;
  if (action === 'reset' && !confirm('Сбросить отсчёт и вернуть четыре часа?')) return;
  state.timer = action === 'start' ? Date.now() + examDuration : null;
  save();
  updateTimer();
});

window.addEventListener('hashchange', () => render());
render(false);
