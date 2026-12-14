'use strict';

const routeSkills = [
  {
    "id": "1-1",
    "group": "База данных",
    "title": "Выделяю сущности, определяю поля и связи, привожу таблицы к 3НФ."
  },
  {
    "id": "1-2",
    "group": "База данных",
    "title": "Создаю таблицы, первичные и внешние ключи в PostgreSQL."
  },
  {
    "id": "1-3",
    "group": "База данных",
    "title": "Строю ER-диаграмму со связями и сохраняю её в PDF."
  },
  {
    "id": "1-4",
    "group": "База данных",
    "title": "Подготавливаю CSV, загружаю данные и проверяю результат."
  },
  {
    "id": "1-5",
    "group": "База данных",
    "title": "Сохраняю SQL-скрипт со структурой и данными, проверяю восстановление БД."
  },
  {
    "id": "2-1",
    "group": "Алгоритмы и приложение",
    "title": "Реализую в коде алгоритм работы системы и требуемый расчёт по ТЗ."
  },
  {
    "id": "2-2",
    "group": "Алгоритмы и приложение",
    "title": "Подключаю приложение к БД и вывожу каталог по макету."
  },
  {
    "id": "2-3",
    "group": "Алгоритмы и приложение",
    "title": "Подсвечиваю позиции и показываю остатки по правилам ТЗ."
  },
  {
    "id": "2-4",
    "group": "Алгоритмы и приложение",
    "title": "Оформляю окна по руководству по стилю и использую понятные имена в коде."
  },
  {
    "id": "3-1",
    "group": "Интерфейс и оформление заказа",
    "title": "Реализую вход по логину, вывод ФИО и возврат между окнами."
  },
  {
    "id": "3-2",
    "group": "Интерфейс и оформление заказа",
    "title": "Проверяю ввод и показываю понятные сообщения об ошибках."
  },
  {
    "id": "3-3",
    "group": "Интерфейс и оформление заказа",
    "title": "Совмещаю поиск, фильтрацию и сортировку с сохранением порядка."
  },
  {
    "id": "3-4",
    "group": "Интерфейс и оформление заказа",
    "title": "Открываю карточку, выбираю параметр товара и количество."
  },
  {
    "id": "3-5",
    "group": "Интерфейс и оформление заказа",
    "title": "Подтверждаю или отменяю заказ, после подтверждения обновляю остатки."
  },
  {
    "id": "4-1",
    "group": "Работа с заказами и сдача",
    "title": "Вывожу список заказов и их состав для менеджера и администратора."
  },
  {
    "id": "4-2",
    "group": "Работа с заказами и сдача",
    "title": "Добавляю заказ с выбором позиции, параметра и количества."
  },
  {
    "id": "4-3",
    "group": "Работа с заказами и сдача",
    "title": "Меняю дату и удаляю позиции под ролью администратора, обновляю список."
  },
  {
    "id": "4-4",
    "group": "Работа с заказами и сдача",
    "title": "Размещаю исходники и материалы в репозитории и оформляю README.md."
  }
];

const boardKey = 'de-skill-board-v1';
const boardLevels = ['Не умею', 'Делаю с инструкцией', 'Делаю самостоятельно'];
const boardGroups = [...new Set(routeSkills.map(skill => skill.group)), 'Свои навыки'];
let boardState = { changes: {}, custom: [] };
let boardFilter = '';
let boardCanSave = true;

try {
  const saved = JSON.parse(localStorage.getItem(boardKey) || 'null');
  if (saved && saved.changes && Array.isArray(saved.custom)) boardState = saved;
} catch {
  boardCanSave = false;
}

function safeBoardText(value) {
  const span = document.createElement('span');
  span.textContent = value;
  return span.innerHTML;
}

function boardPage() {
  return `
    <h1>Моя доска навыков</h1>
    <p>Оцени себя после пробника или самостоятельной попытки. Перетащи карточку в нужную колонку или выбери статус в карточке. Нажми на название, чтобы открыть карточку и записать время последней попытки.</p>
    <div id="skill-board">
      <form class="panel board-toolbar" data-add-skill>
        <label>Свой навык <input name="skill" maxlength="160" required placeholder="Например, настроить подключение в psycopg"></label>
        <button type="submit">Добавить навык</button>
      </form>
      <div class="board-tools">
        <label>Показать <select data-board-filter>
          <option value="">Все навыки</option>
          ${boardGroups.map(group => `<option value="${group}"${group === boardFilter ? ' selected' : ''}>${group}</option>`).join('')}
        </select></label>
        <p data-board-summary></p>
      </div>
      <p class="muted" data-board-message role="status">${boardCanSave ? 'Изменения сохраняются в этом браузере.' : 'Сохранение в браузере недоступно.'}</p>
      <div class="skill-columns" data-board-columns></div>
    </div>`;
}

function mountBoard(root) {
  const columns = root.querySelector('[data-board-columns]');
  const filter = root.querySelector('[data-board-filter]');
  const summary = root.querySelector('[data-board-summary]');
  const message = root.querySelector('[data-board-message]');
  let dragged = '';

  function skills() {
    return [...routeSkills, ...boardState.custom];
  }

  function storeBoard(text) {
    try {
      localStorage.setItem(boardKey, JSON.stringify(boardState));
      boardCanSave = true;
      message.textContent = text;
    } catch {
      boardCanSave = false;
      message.textContent = 'Изменение действует до закрытия страницы. Браузер не сохранил данные.';
    }
  }

  function draw(focusId) {
    const expanded = new Set(
      [...columns.querySelectorAll('details[open]')].map(card => card.dataset.skill)
    );
    if (focusId) expanded.add(focusId);
    const all = skills();
    const visible = all.filter(skill => !boardFilter || skill.group === boardFilter);
    const independent = visible.filter(skill => boardState.changes[skill.id]?.level === 2).length;
    summary.textContent = `Самостоятельно: ${independent} из ${visible.length}`;
    columns.innerHTML = boardLevels.map((name, level) => {
      const cards = visible.filter(skill => (boardState.changes[skill.id]?.level ?? 0) === level);
      return `<section class="skill-column" data-level="${level}" aria-label="${name}">
        <h2>${name} <span>${cards.length}</span></h2>
        ${cards.map(skill => {
          const record = boardState.changes[skill.id];
          return `<details class="skill-card" draggable="true" data-skill="${skill.id}"${expanded.has(skill.id) ? ' open' : ''}>
            <summary>${safeBoardText(skill.title)}</summary>
            <div class="skill-card-body">
            <p class="meta">${skill.group}</p>
            <label>Статус <select data-skill-status="${skill.id}">
              ${boardLevels.map((option, index) => `<option value="${index}"${index === level ? ' selected' : ''}>${option}</option>`).join('')}
            </select></label>
            <form class="skill-time" data-skill-time="${skill.id}">
              <label>Последняя попытка, мин <input type="number" min="0" max="99999" step="1" name="minutes" value="${record?.minutes ?? ''}" placeholder="—"></label>
              <button type="submit" class="secondary">Записать</button>
            </form>
            ${skill.group === 'Свои навыки' ? `<button type="button" class="skill-remove" data-remove-skill="${skill.id}">Удалить навык</button>` : ''}
            </div>
          </details>`;
        }).join('') || '<p class="muted">Здесь пока нет карточек.</p>'}
      </section>`;
    }).join('');
    if (focusId) root.querySelector(`[data-skill-status="${focusId}"]`)?.focus();
  }

  function move(id, level, focus) {
    if (!skills().some(skill => skill.id === id) || !boardLevels[level]) return;
    boardState.changes[id] = { ...boardState.changes[id], level };
    storeBoard('Статус сохранён.');
    draw(focus ? id : undefined);
  }

  root.addEventListener('change', event => {
    const input = event.target;
    if (input === filter) {
      boardFilter = filter.value;
      draw();
    } else if (input.dataset.skillStatus) {
      move(input.dataset.skillStatus, Number(input.value), true);
    }
  });

  root.addEventListener('submit', event => {
    event.preventDefault();
    const form = event.target;
    if (form.matches('[data-add-skill]')) {
      const title = form.elements.skill.value.trim();
      if (!title) {
        message.textContent = 'Введи название навыка.';
        return;
      }
      const id = 'custom-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2);
      boardState.custom.push({id, title, group: 'Свои навыки'});
      if (boardFilter && boardFilter !== 'Свои навыки') {
        boardFilter = 'Свои навыки';
        filter.value = boardFilter;
      }
      form.reset();
      storeBoard('Навык добавлен.');
      draw(id);
    } else if (form.dataset.skillTime) {
      const input = form.elements.minutes;
      const minutes = input.value === '' ? null : input.valueAsNumber;
      const id = form.dataset.skillTime;
      boardState.changes[id] = { ...boardState.changes[id], minutes };
      storeBoard(minutes === null ? 'Запись времени очищена.' : `Записано: ${minutes} мин.`);
    }
  });

  root.addEventListener('click', event => {
    const id = event.target.dataset.removeSkill;
    if (!id || !confirm('Удалить свой навык вместе с записанным временем?')) return;
    boardState.custom = boardState.custom.filter(skill => skill.id !== id);
    delete boardState.changes[id];
    storeBoard('Навык удалён.');
    draw();
    filter.focus();
  });

  columns.addEventListener('dragstart', event => {
    const card = event.target.closest('[data-skill]');
    if (!card || event.target.closest('input, select, button')) return;
    dragged = card.dataset.skill;
    event.dataTransfer.setData('text/plain', dragged);
    event.dataTransfer.effectAllowed = 'move';
  });
  columns.addEventListener('dragover', event => {
    if (!dragged || !event.target.closest('[data-level]')) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  });
  columns.addEventListener('drop', event => {
    const column = event.target.closest('[data-level]');
    if (!dragged || !column) return;
    event.preventDefault();
    const id = dragged;
    dragged = '';
    move(id, Number(column.dataset.level), false);
  });
  columns.addEventListener('dragend', () => { dragged = ''; });
  draw();
}
