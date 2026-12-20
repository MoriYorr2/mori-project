// Сохранение — работай внутри этой функции-обёртки.
(() => {
  const KEY = 'spark7.v1';
  const VERSION = 1;
  const TYPES = ['player', 'platform', 'coin'];
  const COLORS = { player: '#74adff', platform: '#85e3b8', coin: '#ffcb72' };
  const FILE_NAME = 'spark7-scene.json';

  const say = text => {
    const node = $('status');
    if (node) node.textContent = text;
  };

  const isFiniteNumber = value => typeof value === 'number' && Number.isFinite(value);
  const isObject = value => typeof value === 'object' && value !== null && !Array.isArray(value);
  const errorText = err => (err && err.message ? err.message : String(err));

  const copyObject = o => ({
    id: o.id,
    name: o.name,
    type: o.type,
    x: o.x,
    y: o.y,
    w: o.w,
    h: o.h,
    color: o.color,
    vx: o.vx,
    vy: o.vy,
    grounded: o.grounded
  });

  const sceneFromGame = () => ({
    version: VERSION,
    objects: S.objects.map(copyObject),
    selected: S.selected
  });

  function validateScene(data) {
    if (!isObject(data)) throw new Error('ожидается объект сцены');
    if (data.version !== VERSION) throw new Error('неизвестная версия сцены (ожидается 1)');
    if (!Array.isArray(data.objects)) throw new Error('поле objects должно быть массивом');

    const ids = new Set();
    let players = 0;

    const objects = data.objects.map((item, index) => {
      const label = `объект №${index + 1}`;
      if (!isObject(item)) throw new Error(`${label}: ожидается объект`);
      if (typeof item.id !== 'string' || item.id.trim() === '') {
        throw new Error(`${label}: id должен быть непустой строкой`);
      }
      const id = item.id;
      if (ids.has(id)) throw new Error(`${label}: id «${id}» повторяется`);
      ids.add(id);

      if (!TYPES.includes(item.type)) {
        throw new Error(`объект «${id}»: неизвестный тип «${String(item.type)}» (нужен player, platform или coin)`);
      }
      if (!isFiniteNumber(item.x)) throw new Error(`объект «${id}»: x должен быть конечным числом`);
      if (!isFiniteNumber(item.y)) throw new Error(`объект «${id}»: y должен быть конечным числом`);
      if (!isFiniteNumber(item.w) || item.w <= 0) {
        throw new Error(`объект «${id}»: ширина w должна быть положительным конечным числом`);
      }
      if (!isFiniteNumber(item.h) || item.h <= 0) {
        throw new Error(`объект «${id}»: высота h должна быть положительным конечным числом`);
      }
      if (item.vx !== undefined && !isFiniteNumber(item.vx)) {
        throw new Error(`объект «${id}»: vx должен быть конечным числом`);
      }
      if (item.vy !== undefined && !isFiniteNumber(item.vy)) {
        throw new Error(`объект «${id}»: vy должен быть конечным числом`);
      }
      if (item.grounded !== undefined && typeof item.grounded !== 'boolean') {
        throw new Error(`объект «${id}»: grounded должен быть true или false`);
      }
      if (item.name !== undefined && typeof item.name !== 'string') {
        throw new Error(`объект «${id}»: name должен быть строкой`);
      }
      if (item.color !== undefined && (typeof item.color !== 'string' || item.color.trim() === '')) {
        throw new Error(`объект «${id}»: color должен быть непустой строкой`);
      }

      if (item.type === 'player') players += 1;

      return {
        id,
        name: item.name === undefined ? id : item.name,
        type: item.type,
        x: item.x,
        y: item.y,
        w: item.w,
        h: item.h,
        color: item.color === undefined ? COLORS[item.type] : item.color,
        vx: item.vx === undefined ? 0 : item.vx,
        vy: item.vy === undefined ? 0 : item.vy,
        grounded: item.grounded === undefined ? false : item.grounded
      };
    });

    if (players !== 1) {
      throw new Error(`в сцене должен быть ровно один герой (player), сейчас ${players}`);
    }
    if (typeof data.selected !== 'string' || !ids.has(data.selected)) {
      throw new Error('поле selected должно указывать на id одного из объектов');
    }

    return { version: VERSION, objects, selected: data.selected };
  }

  function parseScene(text) {
    let data;
    try {
      data = JSON.parse(String(text).replace(/^\uFEFF/, ''));
    } catch (err) {
      throw new Error('это не корректный JSON');
    }
    return validateScene(data);
  }

  function applyScene(scene) {
    S.objects = scene.objects;
    S.selected = scene.selected;
    refresh();
  }

  function saveLocal() {
    if (S.playing) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(sceneFromGame()));
      say('Сцена сохранена в браузере.');
    } catch (err) {
      say('Не удалось сохранить сцену: ' + errorText(err));
    }
  }

  function openLocal() {
    if (S.playing) return;
    let raw;
    try {
      raw = localStorage.getItem(KEY);
    } catch (err) {
      say('Не удалось открыть сцену: хранилище браузера недоступно.');
      return;
    }
    if (raw === null) {
      say('Сохранённой сцены пока нет — сначала нажмите «Сохранить».');
      return;
    }
    try {
      applyScene(parseScene(raw));
      say('Сцена загружена из браузера.');
    } catch (err) {
      say('Не удалось открыть сцену: ' + errorText(err) + '. Текущая сцена сохранена.');
    }
  }

  function downloadJson() {
    if (S.playing) return;
    try {
      const blob = new Blob([JSON.stringify(sceneFromGame(), null, 2) + '\n'], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = FILE_NAME;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      say('Файл сцены скачан: ' + FILE_NAME + '.');
    } catch (err) {
      say('Не удалось скачать JSON: ' + errorText(err));
    }
  }

  function readText(file) {
    if (typeof file.text === 'function') return file.text();
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(reader.error || new Error('ошибка чтения'));
      reader.readAsText(file);
    });
  }

  async function importFromFile(file) {
    if (S.playing) return;
    let text;
    try {
      text = await readText(file);
    } catch (err) {
      say('Не удалось прочитать файл. Текущая сцена сохранена.');
      return;
    }
    try {
      applyScene(parseScene(text));
      say('Сцена загружена из файла «' + file.name + '».');
    } catch (err) {
      say('Файл не загружен: ' + errorText(err) + '. Текущая сцена сохранена.');
    }
  }

  hooks.storage = root => {
    root.textContent = '';
    const makeButton = (label, hint, action) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = label;
      button.title = hint;
      button.disabled = S.playing;
      button.addEventListener('click', action);
      return button;
    };

    const fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.accept = '.json,application/json';
    fileInput.hidden = true;
    fileInput.disabled = S.playing;
    fileInput.addEventListener('change', () => {
      const file = fileInput.files && fileInput.files[0];
      fileInput.value = '';
      if (file) importFromFile(file);
    });

    root.append(
      makeButton('Сохранить', 'Сохранить сцену в браузере', saveLocal),
      makeButton('Открыть', 'Открыть сцену из браузера', openLocal),
      makeButton('Скачать JSON', 'Скачать сцену файлом JSON', downloadJson),
      makeButton('Импорт JSON', 'Загрузить сцену из JSON-файла', () => {
        if (S.playing) return;
        fileInput.value = '';
        fileInput.click();
      }),
      fileInput
    );
  };
})();
