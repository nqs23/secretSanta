{
  const $ = s => document.querySelector(s);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const LS = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* приватный режим */ } }
  };
  const safeUrl = u => { try { const x = new URL(u); return /^https?:$/.test(x.protocol) ? x.href : ''; } catch (e) { return ''; } };
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  const I18N = {
    ru: {
      brand: 'Тайный Санта', title: 'Тайный Санта для всей семьи',
      orgLead: 'Загрузи список родственников, проведи жеребьёвку и разошли каждому личную ссылку. Каждый увидит только того, кому дарит подарок.',
      s1: 'Правила праздника',
      s1hint: 'Бюджет, дата, место и примечание лежат в файле rules.json рядом с сайтом. Их можно менять когда угодно, даже после рассылки: участники увидят новое при следующем открытии ссылки.',
      rulesLoading: 'Загружаю rules.json…',
      rulesNone: 'Файл rules.json не найден. Он появится, когда сайт будет выложен на GitHub Pages вместе с этим файлом.',
      rulesEmpty: 'В rules.json пока всё пусто.',
      editRules: 'Изменить на GitHub', reloadRules: 'Обновить', rulesFormat: 'Как устроен rules.json',
      rulesFormatHint: 'Пустую строку можно оставить — тогда пункт не покажется. Для двух языков пиши {"ru": "…", "uk": "…"}.',
      f_event: 'Название', f_budget: 'Бюджет', f_date: 'Когда', f_place: 'Где', f_note: 'Важно', f_wishlist: 'Вишлисты',
      s2: 'Участники',
      s2hint: 'Загрузи Excel: если у каждого своя вкладка, имена возьмутся из названий вкладок; если список на одном листе — из столбца «Имя». Потом отметь супругов одинаковым словом в поле «Семья» — они не вытянут друг друга.',
      importFile: 'Загрузить Excel или CSV', pasteLabel: 'Вставить столбцы из Excel',
      pastePh: 'Скопируй в Excel столбцы «Имя» и «Семья» вместе с заголовками и вставь сюда',
      pasteBtn: 'Загрузить из вставки', impLoading: 'Читаю файл…',
      impOk: (n, s) => `Загружено участников: ${n}.${s ? ` Пропущено строк без имени: ${s}.` : ''} Список заменён.`,
      impTabs: n => `Участники взяты из названий вкладок: ${n}. Отметь супругов в поле «Семья». Список заменён.`,
      impNone: 'Имён не нашлось. Нужны вкладки с именами или столбец «Имя» с заголовком в первой строке.',
      impFail: 'Не удалось прочитать файл. Сохрани его как .xlsx или .csv и попробуй ещё раз.',
      fName: 'Имя', fFamily: 'Семья', phFamily: 'для супругов', add: 'Добавить', remove: 'Удалить',
      empty: 'Пока никого нет.',
      dupErr: 'Есть одинаковые имена (отмечены точкой). Добавь уточнение, например «Оля Иванова» и «Оля Петрова».',
      s3: 'Жеребьёвка и ссылки', drawBtn: 'Провести жеребьёвку', drawing: 'Провожу…',
      needMore: 'Нужно хотя бы 3 участника.',
      impossible: 'Не получается распределить пары: слишком много людей с одной отметкой «Семья». Проверь отметки.',
      checkFail: 'Проверка не прошла. Попробуй провести жеребьёвку ещё раз.',
      checkOk: n => `Проверено: ${n} участников, у каждого ровно 1 получатель и 1 Санта, никто не дарит себе и своей семье, взаимных пар нет, все ссылки открываются.`,
      stale: 'После жеребьёвки изменился список участников или отметки «Семья». Ссылки ниже — по старому списку. Чтобы учесть изменения, проведи жеребьёвку заново.',
      showPairs: 'Показать пары', hidePairs: 'Скрыть пары',
      pairsWarn: 'Ты тоже участник: в таблице увидишь, кто дарит тебе. Показать пары?',
      yesShow: 'Да, показать', cancel: 'Отмена', thSanta: 'Санта', thRcp: 'дарит',
      linksTitle: 'Ссылки для рассылки',
      linksHint: 'Отправь каждому его ссылку. По ссылке не видно, кому он дарит, — имя появится, только когда человек откроет подарок.',
      copy: 'Копировать', copied: 'Скопировано', copyFail: 'Не вышло — выдели вручную', copyAll: 'Скопировать все ссылки',
      redrawBtn: 'Провести жеребьёвку заново',
      redrawWarn: 'У всех будут новые пары. Старые ссылки продолжат показывать старый результат — разошли новые и попроси удалить старые.',
      yesRedraw: 'Да, заново',
      msg: (n, u, ev) => `Привет, ${n}! Тайный Санта${ev ? ` «${ev}»` : ''}: открой ссылку и узнай, кому ты даришь подарок. Ссылка только для тебя.${u ? ' ' + u : ''}`,
      haveLink: 'У меня есть ссылка участника', codeLabel: 'Вставь ссылку целиком', open: 'Открыть',
      badCode: 'Ссылка не распознана. Скопируй её целиком.',
      clearAll: 'Очистить всё',
      clearWarn: 'Удалить участников и результаты жеребьёвки с этого устройства? Разосланные ссылки продолжат работать.',
      yesClear: 'Да, удалить',
      hello: n => `Привет, ${n}!`, ready: 'Готов узнать, кому даришь?',
      youGift: 'Ты даришь подарок', openWish: 'Открыть вишлисты', tabHint: n => `Ищи вкладку «${n}»`,
      secret: 'Никому не говори — это секрет! Ссылку можно открыть ещё раз в любой момент.',
      oops: 'Упс!', loading: 'Открываю…',
      badLink: 'Эта ссылка повреждена или скопирована не полностью. Попроси у организатора ссылку ещё раз.',
      oldBrowser: 'Браузер слишком старый, чтобы открыть эту ссылку. Обнови его или открой ссылку в Chrome или Safari.'
    },
    uk: {
      brand: 'Таємний Санта', title: 'Таємний Санта для всієї родини',
      orgLead: 'Завантаж список родичів, проведи жеребкування й розішли кожному особисте посилання. Кожен побачить лише того, кому дарує подарунок.',
      s1: 'Правила свята',
      s1hint: 'Бюджет, дата, місце й примітка лежать у файлі rules.json поруч із сайтом. Їх можна змінювати будь-коли, навіть після розсилки: учасники побачать нове під час наступного відкриття посилання.',
      rulesLoading: 'Завантажую rules.json…',
      rulesNone: 'Файл rules.json не знайдено. Він з’явиться, коли сайт буде викладено на GitHub Pages разом із цим файлом.',
      rulesEmpty: 'У rules.json поки все порожнє.',
      editRules: 'Змінити на GitHub', reloadRules: 'Оновити', rulesFormat: 'Як влаштований rules.json',
      rulesFormatHint: 'Порожній рядок можна залишити — тоді пункт не показується. Для двох мов пиши {"ru": "…", "uk": "…"}.',
      f_event: 'Назва', f_budget: 'Бюджет', f_date: 'Коли', f_place: 'Де', f_note: 'Важливо', f_wishlist: 'Вішлісти',
      s2: 'Учасники',
      s2hint: 'Завантаж Excel: якщо в кожного своя вкладка, імена візьмуться з назв вкладок; якщо список на одному аркуші — зі стовпця «Ім’я». Потім познач подружжя однаковим словом у полі «Сім’я» — вони не витягнуть одне одного.',
      importFile: 'Завантажити Excel або CSV', pasteLabel: 'Вставити стовпці з Excel',
      pastePh: 'Скопіюй в Excel стовпці «Ім’я» і «Сім’я» разом із заголовками та встав сюди',
      pasteBtn: 'Завантажити зі вставки', impLoading: 'Читаю файл…',
      impOk: (n, s) => `Завантажено учасників: ${n}.${s ? ` Пропущено рядків без імені: ${s}.` : ''} Список замінено.`,
      impTabs: n => `Учасників узято з назв вкладок: ${n}. Познач подружжя в полі «Сім’я». Список замінено.`,
      impNone: 'Імен не знайшлося. Потрібні вкладки з іменами або стовпець «Ім’я» із заголовком у першому рядку.',
      impFail: 'Не вдалося прочитати файл. Збережи його як .xlsx або .csv і спробуй ще раз.',
      fName: 'Ім’я', fFamily: 'Сім’я', phFamily: 'для подружжя', add: 'Додати', remove: 'Видалити',
      empty: 'Поки нікого немає.',
      dupErr: 'Є однакові імена (позначені крапкою). Додай уточнення, наприклад «Оля Іванова» і «Оля Петрова».',
      s3: 'Жеребкування і посилання', drawBtn: 'Провести жеребкування', drawing: 'Проводжу…',
      needMore: 'Потрібно щонайменше 3 учасники.',
      impossible: 'Не вдається розподілити пари: забагато людей з однаковою позначкою «Сім’я». Перевір позначки.',
      checkFail: 'Перевірка не пройшла. Спробуй провести жеребкування ще раз.',
      checkOk: n => `Перевірено: ${n} учасників, у кожного рівно 1 отримувач і 1 Санта, ніхто не дарує собі й своїй сім’ї, взаємних пар немає, усі посилання відкриваються.`,
      stale: 'Після жеребкування змінився список учасників або позначки «Сім’я». Посилання нижче — за старим списком. Щоб урахувати зміни, проведи жеребкування заново.',
      showPairs: 'Показати пари', hidePairs: 'Сховати пари',
      pairsWarn: 'Ти теж учасник: у таблиці побачиш, хто дарує тобі. Показати пари?',
      yesShow: 'Так, показати', cancel: 'Скасувати', thSanta: 'Санта', thRcp: 'дарує',
      linksTitle: 'Посилання для розсилки',
      linksHint: 'Надішли кожному його посилання. З посилання не видно, кому він дарує, — ім’я з’явиться, лише коли людина відкриє подарунок.',
      copy: 'Копіювати', copied: 'Скопійовано', copyFail: 'Не вийшло — виділи вручну', copyAll: 'Скопіювати всі посилання',
      redrawBtn: 'Провести жеребкування заново',
      redrawWarn: 'У всіх будуть нові пари. Старі посилання й далі показуватимуть старий результат — розішли нові й попроси видалити старі.',
      yesRedraw: 'Так, заново',
      msg: (n, u, ev) => `Привіт, ${n}! Таємний Санта${ev ? ` «${ev}»` : ''}: відкрий посилання й дізнайся, кому ти даруєш подарунок. Посилання лише для тебе.${u ? ' ' + u : ''}`,
      haveLink: 'У мене є посилання учасника', codeLabel: 'Встав посилання повністю', open: 'Відкрити',
      badCode: 'Посилання не розпізнано. Скопіюй його повністю.',
      clearAll: 'Очистити все',
      clearWarn: 'Видалити учасників і результати жеребкування з цього пристрою? Розіслані посилання й далі працюватимуть.',
      yesClear: 'Так, видалити',
      hello: n => `Привіт, ${n}!`, ready: 'Готовий дізнатися, кому даруєш?',
      youGift: 'Ти даруєш подарунок', openWish: 'Відкрити вішлісти', tabHint: n => `Шукай вкладку «${n}»`,
      secret: 'Нікому не кажи — це секрет! Посилання можна відкрити ще раз будь-коли.',
      oops: 'Ой!', loading: 'Відкриваю…',
      badLink: 'Це посилання пошкоджене або скопійоване не повністю. Попроси в організатора посилання ще раз.',
      oldBrowser: 'Браузер застарий, щоб відкрити це посилання. Онови його або відкрий посилання в Chrome чи Safari.'
    }
  };

  /* ---------- правила из rules.json ---------- */
  const RULE_KEYS = ['event', 'budget', 'date', 'place', 'note', 'wishlist'];
  const LINK_KEY = { event: 'ev', budget: 'budget', date: 'date', place: 'place', note: 'note', wishlist: 'wish' };
  const ruleVal = (rules, k, lang) => {
    let v = rules ? rules[k] : '';
    if (v && typeof v === 'object') v = v[lang] || v.ru || v.uk || '';
    return typeof v === 'string' ? v.trim().slice(0, 300) : '';
  };
  let rulesP = null;
  const loadRules = (fresh = false) => {
    if (fresh || !rulesP) rulesP = (async () => {
      try {
        const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 6000);
        const r = await fetch('rules.json?v=' + Date.now(), { cache: 'no-store', signal: ctl.signal });
        clearTimeout(t);
        if (!r.ok) return null;
        const j = await r.json();
        return j && typeof j === 'object' && !Array.isArray(j) ? j : null;
      } catch (e) { return null; }
    })();
    return rulesP;
  };
  const editUrl = () => {
    const m = location.hostname.match(/^([a-z0-9-]+)\.github\.io$/i);
    if (!m) return '';
    const seg = location.pathname.split('/').filter(Boolean)[0];
    const repo = seg && !/\.html?$/i.test(seg) ? seg : `${m[1]}.github.io`;
    return `https://github.com/${m[1]}/${repo}/edit/main/rules.json`;
  };

  /* ---------- состояние организатора ---------- */
  const blank = () => ({ people: [], result: null });
  let S = Object.assign(blank(), LS.get('ss-state', {}));
  if (!Array.isArray(S.people)) S.people = [];
  const save = () => LS.set('ss-state', { people: S.people, result: S.result });
  const sig = () => JSON.stringify(S.people);
  const pick = l => (l === 'uk' || l === 'ru') ? l : null;
  let orgLang = pick(LS.get('ss-lang', null)) || (/^uk/i.test(navigator.language || '') ? 'uk' : 'ru');
  let pLang = pick(LS.get('ss-plang', null)) || orgLang;
  let pairsOpen = false;

  const GIFT = `<svg viewBox="0 0 240 240" aria-hidden="true"><defs><radialGradient id="gl" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffe9a8" stop-opacity=".95"/><stop offset="1" stop-color="#ffe9a8" stop-opacity="0"/></radialGradient><linearGradient id="rb" x1="0" x2="1"><stop offset="0" stop-color="#e23447"/><stop offset=".7" stop-color="#d22a3d"/><stop offset="1" stop-color="#9e1b2b"/></linearGradient><linearGradient id="gd" x1="0" x2="1"><stop offset="0" stop-color="#ffd36b"/><stop offset="1" stop-color="#d9962a"/></linearGradient></defs><ellipse cx="120" cy="222" rx="88" ry="10" fill="#000" opacity=".28"/><circle id="glow" cx="120" cy="105" r="95" fill="url(#gl)"/><rect x="40" y="112" width="160" height="106" rx="6" fill="url(#rb)"/><rect x="40" y="112" width="160" height="10" fill="#000" opacity=".18"/><rect x="107" y="112" width="26" height="106" fill="url(#gd)"/><rect x="40" y="112" width="3" height="106" fill="#fff" opacity=".25"/><g id="lid"><rect x="30" y="86" width="180" height="32" rx="6" fill="url(#rb)"/><rect x="30" y="86" width="180" height="4" rx="2" fill="#fff" opacity=".3"/><rect x="105" y="86" width="30" height="32" fill="url(#gd)"/><ellipse cx="94" cy="72" rx="28" ry="14" transform="rotate(-22 94 72)" fill="none" stroke="url(#gd)" stroke-width="10"/><ellipse cx="146" cy="72" rx="28" ry="14" transform="rotate(22 146 72)" fill="none" stroke="url(#gd)" stroke-width="10"/><circle cx="120" cy="82" r="11" fill="#e8a93a"/><circle cx="116" cy="78" r="3" fill="#fff" opacity=".5"/></g></svg>`;
  const CHECK = `<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="currentColor" opacity=".15"/><path d="M7 12.5l3.2 3.2L17 9" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const ICON = {
    budget: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" d="M3 7.5h15a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7.5Zm0 0L15.5 4l1.2 3.5M16 13.8h.01"/></svg>',
    date: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M3.5 10h17M8 3v4M16 3v4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    place: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.8" d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11Z"/><circle cx="12" cy="10" r="2.3" fill="currentColor"/></svg>',
    note: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 7.5v5.5M12 16.2h.01" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>'
  };
  const langSwitch = (cur, scope) => `<div class="lang" role="group" aria-label="Язык · Мова">${['ru', 'uk'].map(l => `<button type="button" data-lang="${l}" data-scope="${scope}" aria-pressed="${cur === l}">${l === 'ru' ? 'RU' : 'UA'}</button>`).join('')}</div>`;

  /* ================= организатор ================= */
  function renderOrg() {
    const T = I18N[orgLang];
    document.documentElement.lang = orgLang;
    document.title = T.brand;
    $('#org').innerHTML = `
      <header class="band snow top"><div class="wrap">
        <div class="bar"><span class="brand">${T.brand}</span>${langSwitch(orgLang, 'org')}</div>
        <h1>${T.title}</h1><p class="lead">${T.orgLead}</p>
      </div></header>
      <main class="band"><div class="wrap">
        <section>
          <h2><span class="num">1</span>${T.s1}</h2><p class="hint">${T.s1hint}</p>
          <div id="rulesBox"><p class="hint">${T.rulesLoading}</p></div>
        </section>
        <section>
          <h2><span class="num">2</span>${T.s2} <span class="chip" id="cnt"></span></h2><p class="hint">${T.s2hint}</p>
          <div class="imp">
            <label class="btn file primary"><input type="file" id="file" accept=".xlsx,.xls,.ods,.csv,.tsv,.txt">${T.importFile}</label>
            <details id="pasteBox"><summary>${T.pasteLabel}</summary>
              <textarea id="paste" placeholder="${esc(T.pastePh)}"></textarea>
              <button type="button" id="pasteBtn" class="btn">${T.pasteBtn}</button>
            </details>
          </div>
          <p id="impMsg" class="msg" role="status"></p>
          <form id="add" class="add" autocomplete="off">
            <label>${T.fName}<input type="text" id="pn" maxlength="40" autocomplete="off"></label>
            <label>${T.fFamily}<input type="text" id="pf" maxlength="30" placeholder="${esc(T.phFamily)}" autocomplete="off"></label>
            <button type="submit" class="btn">${T.add}</button>
          </form>
          <ul id="list"></ul>
          <p id="dupMsg" class="err"></p>
        </section>
        <section>
          <h2><span class="num">3</span>${T.s3}</h2>
          <div id="drawZone"></div>
        </section>
        <section class="foot">
          <details><summary>${T.haveLink}</summary>
            <form id="codef" class="add"><label>${T.codeLabel}<input type="text" id="code" autocomplete="off"></label><button class="btn primary" type="submit">${T.open}</button></form>
            <p id="codeErr" class="err" role="alert"></p>
          </details>
          <div class="clear"><button type="button" id="clear" class="btn ghost">${T.clearAll}</button><div id="clearAsk"></div></div>
        </section>
      </div></main>`;
    renderList();
    renderDraw();
    loadRules().then(renderRules);
  }

  function renderRules(rules) {
    const T = I18N[orgLang], box = $('#rulesBox');
    if (!box) return;
    const edit = editUrl();
    const example = JSON.stringify({ event: 'Новый год у бабушки', budget: 'до 500 грн', date: { ru: '31 декабря, 18:00', uk: '31 грудня, 18:00' }, place: 'У бабушки', note: '', wishlist: 'https://docs.google.com/spreadsheets/d/…' }, null, 2);
    let body;
    if (!rules) body = `<p class="warn">${T.rulesNone}</p>`;
    else {
      const rows = RULE_KEYS.map(k => [k, ruleVal(rules, k, orgLang)]).filter(r => r[1]);
      body = rows.length
        ? `<dl class="rules">${rows.map(([k, v]) => `<dt>${T['f_' + k]}</dt><dd>${k === 'wishlist' && safeUrl(v) ? `<a href="${esc(safeUrl(v))}" target="_blank" rel="noopener">${esc(v)}</a>` : esc(v)}</dd>`).join('')}</dl>`
        : `<p class="warn">${T.rulesEmpty}</p>`;
    }
    box.innerHTML = `${body}
      <div class="acts">${edit ? `<a class="btn primary" href="${esc(edit)}" target="_blank" rel="noopener">${T.editRules}</a>` : ''}<button type="button" id="reloadRules" class="btn">${T.reloadRules}</button></div>
      <details style="margin-top:10px"><summary>${T.rulesFormat}</summary><p class="hint" style="margin:6px 0 0">${T.rulesFormatHint}</p><pre>${esc(example)}</pre></details>`;
  }

  function renderList() {
    const T = I18N[orgLang], d = SS.dupes(S.people);
    $('#cnt').textContent = S.people.length || '';
    $('#cnt').hidden = !S.people.length;
    $('#list').innerHTML = S.people.length
      ? S.people.map((p, i) => `<li class="${d.has(SS.key(p.n)) ? 'dup' : ''}"><span class="n">${esc(p.n)}</span><input type="text" class="fam" data-fam="${i}" value="${esc(p.f)}" placeholder="${esc(T.fFamily)}" aria-label="${esc(T.fFamily + ': ' + p.n)}" maxlength="30" autocomplete="off"><button type="button" class="x" data-del="${i}" aria-label="${esc(T.remove + ': ' + p.n)}">×</button></li>`).join('')
      : `<li class="empty">${T.empty}</li>`;
    $('#dupMsg').textContent = d.size ? T.dupErr : '';
  }

  function renderDraw() {
    const T = I18N[orgLang], r = S.result, z = $('#drawZone');
    if (!r) {
      z.innerHTML = `<button type="button" id="draw" class="btn primary big">${T.drawBtn}</button><p id="drawErr" class="err" role="alert"></p>`;
      return;
    }
    const sorted = r.pairs.slice().sort((a, b) => a[0].localeCompare(b[0], orgLang));
    z.innerHTML = `
      ${r.sig !== sig() ? `<p class="warn">${T.stale}</p>` : ''}
      <div class="okbox">${CHECK}<span>${T.checkOk(r.pairs.length)}</span></div>
      <div class="pairs">
        <button type="button" id="pairsBtn" class="btn">${pairsOpen ? T.hidePairs : T.showPairs}</button>
        <div id="pairsAsk"></div>
        ${pairsOpen ? `<table><thead><tr><th>${T.thSanta}</th><th></th><th>${T.thRcp}</th></tr></thead><tbody>${sorted.map(p => `<tr><td>${esc(p[0])}</td><td>→</td><td>${esc(p[1])}</td></tr>`).join('')}</tbody></table>` : ''}
      </div>
      <h3>${T.linksTitle}</h3><p class="hint">${T.linksHint}</p>
      <ul id="links">${r.links.map((l, i) => {
        const m = T.msg(l.n, l.u, r.ev), mNoUrl = T.msg(l.n, '', r.ev);
        return `<li><div class="who">${esc(l.n)}</div><div class="url">${esc(l.u)}</div><div class="acts">
          <button type="button" class="btn" data-copy="${i}">${T.copy}</button>
          <a class="btn" target="_blank" rel="noopener" href="https://t.me/share/url?url=${encodeURIComponent(l.u)}&amp;text=${encodeURIComponent(mNoUrl)}">Telegram</a>
          <a class="btn" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(m)}">WhatsApp</a>
          <a class="btn" href="viber://forward?text=${encodeURIComponent(m)}">Viber</a>
        </div></li>`;
      }).join('')}</ul>
      <div class="acts" style="margin-top:16px"><button type="button" id="copyAll" class="btn">${T.copyAll}</button></div>
      <div class="redo"><button type="button" id="redraw" class="btn ghost">${T.redrawBtn}</button><div id="redrawAsk"></div><p id="drawErr" class="err" role="alert"></p></div>`;
  }

  function ask(hostId, text, yes, onYes) {
    const T = I18N[orgLang], h = $('#' + hostId);
    h.innerHTML = `<div class="ask" role="alertdialog" aria-live="polite"><p>${text}</p><div class="acts"><button type="button" class="btn primary" data-yes>${yes}</button><button type="button" class="btn" data-no>${T.cancel}</button></div></div>`;
    h.querySelector('[data-yes]').onclick = () => { h.innerHTML = ''; onYes(); };
    h.querySelector('[data-no]').onclick = () => { h.innerHTML = ''; };
    h.querySelector('[data-no]').focus();
  }

  async function doDraw() {
    const T = I18N[orgLang], err = () => $('#drawErr'), P = S.people;
    err().textContent = '';
    if (P.length < 3) { err().textContent = T.needMore; return; }
    if (SS.dupes(P).size) { err().textContent = T.dupErr; return; }
    const perm = SS.draw(P);
    if (!perm) { err().textContent = T.impossible; return; }
    const btn = $('#draw') || $('#redraw');
    if (btn) { btn.disabled = true; btn.textContent = T.drawing; }
    // снимок правил кладётся в ссылку как запасной вариант, если rules.json не загрузится
    const rules = await loadRules(true), snap = {};
    RULE_KEYS.forEach(k => { snap[LINK_KEY[k]] = ruleVal(rules, k, orgLang); });
    snap.wish = safeUrl(snap.wish);
    const base = location.href.split('#')[0];
    const pairs = P.map((p, i) => [p.n, P[perm[i]].n]);
    let ok = SS.check(P, perm);
    const links = [];
    for (const [santa, recipient] of pairs) {
      const tok = await SS.encode({ santa, recipient, ...snap });
      try { const d = await SS.decode(tok); if (d.santa !== santa || d.recipient !== recipient) ok = false; } catch (e) { ok = false; }
      links.push({ n: santa, u: base + '#' + tok });
    }
    if (!ok) { renderDraw(); err().textContent = T.checkFail; return; }
    S.result = { pairs, links, sig: sig(), ev: snap.ev, at: Date.now() };
    pairsOpen = false;
    save();
    renderDraw();
    $('#drawZone').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  async function copyText(text, btn) {
    const T = I18N[orgLang];
    let ok = false;
    try { await navigator.clipboard.writeText(text); ok = true; } catch (e) {
      try {
        const ta = document.createElement('textarea');
        ta.value = text; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;opacity:0;top:0';
        document.body.appendChild(ta); ta.select(); ok = document.execCommand('copy'); ta.remove();
      } catch (e2) { /* ничего */ }
    }
    const old = btn.textContent;
    btn.textContent = ok ? T.copied : T.copyFail;
    btn.classList.toggle('done', ok);
    setTimeout(() => { btn.textContent = old; btn.classList.remove('done'); }, 1600);
  }

  let xlsxP = null;
  const loadXLSX = () => xlsxP || (xlsxP = new Promise((res, rej) => {
    const s = document.createElement('script');
    s.src = 'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js';
    s.onload = () => (window.XLSX ? res(window.XLSX) : rej(new Error('xlsx')));
    s.onerror = () => { xlsxP = null; rej(new Error('xlsx')); };
    document.head.appendChild(s);
  }));

  function applyImport(res) {
    const T = I18N[orgLang], { people, skipped, source } = res;
    if (!people.length) { const m = $('#impMsg'); m.textContent = T.impNone; m.className = 'msg err'; return; }
    S.people = people; save();
    renderList(); renderDraw();
    const m = $('#impMsg');
    m.textContent = source === 'tabs' ? T.impTabs(people.length) : T.impOk(people.length, skipped);
    m.className = 'msg ok';
  }
  async function importFile(f) {
    const T = I18N[orgLang], m = $('#impMsg');
    m.className = 'msg'; m.textContent = T.impLoading;
    try {
      if (/\.(xlsx|xls|ods)$/i.test(f.name)) {
        const X = await loadXLSX();
        const wb = X.read(await f.arrayBuffer(), { type: 'array' });
        applyImport(SS.workbookToPeople(wb.SheetNames.map(name => ({ name, rows: X.utils.sheet_to_json(wb.Sheets[name], { header: 1, defval: '', raw: false }) }))));
      } else applyImport(SS.rowsToPeople(SS.parseDelimited(await f.text())));
    } catch (e) { m.textContent = T.impFail; m.className = 'msg err'; }
  }

  /* ================= участник ================= */
  // stage: 'lang' (окно выбора языка) → 'ready' (кнопка) → 'anim' (прыжки) → 'open'
  let data = null, liveRules = null, stage = 'lang';

  function view() {
    // правила из rules.json главнее снимка в ссылке
    const get = k => liveRules ? ruleVal(liveRules, k, pLang) : (data[LINK_KEY[k]] || '');
    return { ev: get('event'), budget: get('budget'), date: get('date'), place: get('place'), note: get('note'), wish: safeUrl(get('wishlist')) };
  }

  function renderMe() {
    const P = I18N[pLang];
    document.documentElement.lang = pLang;
    const bar = `<div class="bar"><span class="brand">${P.brand}</span>${stage === 'lang' ? '' : langSwitch(pLang, 'p')}</div>`;
    const modal = stage === 'lang' ? `<div class="modal" role="dialog" aria-modal="true" aria-labelledby="mTitle"><div class="sheet">
        <p>Тайный Санта · Таємний Санта</p>
        <h2 id="mTitle">Выбери язык<br>Обери мову</h2>
        <div class="langs"><button type="button" class="btn big" data-plang="ru">Русский</button><button type="button" class="btn big" data-plang="uk">Українська</button></div>
      </div></div>` : '';
    if (!data) { $('#me').innerHTML = `${bar}<div class="center"><p class="sub">${P.loading}</p></div>${modal}`; focusModal(); return; }
    if (data.err) {
      document.title = P.brand;
      $('#me').innerHTML = `${bar}<div class="center"><h1>${P.oops}</h1><p class="oops">${data.err === 'old' ? P.oldBrowser : P.badLink}</p></div>${modal}`;
      focusModal(); return;
    }
    document.title = `${P.brand} · ${data.santa}`;
    const v = view(), open = stage === 'open';
    const rows = [['budget', P.budget || I18N[pLang].f_budget, v.budget], ['date', I18N[pLang].f_date, v.date], ['place', I18N[pLang].f_place, v.place], ['note', I18N[pLang].f_note, v.note]].filter(r => r[2]);
    $('#me').innerHTML = `${bar}<div class="center">
      ${v.ev ? `<p class="ev">${esc(v.ev)}</p>` : ''}
      <h1>${esc(P.hello(data.santa))}</h1>
      <div class="stage">
        <div id="gift" class="gift ${open ? 'open' : stage === 'anim' ? 'jump' : 'idle'}">${GIFT}</div>
        <div id="confetti" class="confetti"></div>
      </div>
      <button type="button" id="ready" class="btn big readybtn"${stage === 'ready' ? '' : ' hidden'}>${P.ready}</button>
      <div id="tag" class="tag${open ? ' on' : ''}"${open ? '' : ' hidden'} aria-live="polite">
        <span class="lbl">${P.youGift}</span>
        <strong class="name-big">${esc(data.recipient)}</strong>
        ${rows.length ? `<ul class="info">${rows.map((r, i) => `<li style="--i:${i}">${ICON[r[0]]}<span><small>${esc(r[1])}</small><b>${esc(r[2])}</b></span></li>`).join('')}</ul>` : ''}
        ${v.wish ? `<a class="btn primary wishbtn" href="${esc(v.wish)}" target="_blank" rel="noopener noreferrer">${P.openWish}</a><p class="tabhint">${esc(P.tabHint(data.recipient))}</p>` : ''}
        <p class="sh">${P.secret}</p>
      </div>
    </div>${modal}`;
    focusModal();
  }
  function focusModal() { const b = document.querySelector('.modal [data-plang]'); if (b) b.focus(); }

  function confetti() {
    const box = $('#confetti');
    if (!box || reduced()) return;
    const colors = ['#f3b53f', '#ffffff', '#d22a3d', '#7fd6a8', '#ffd36b', '#ff8a96'];
    let html = '';
    for (let i = 0; i < 36; i++) {
      const a = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.5, d = 110 + Math.random() * 150;
      const x = Math.cos(a) * d, y = Math.sin(a) * d + 90 + Math.random() * 60;
      html += `<i style="--x:${x.toFixed(0)}px;--y:${y.toFixed(0)}px;--r:${(Math.random() * 720 - 360).toFixed(0)}deg;--c:${colors[i % colors.length]};--d:${(Math.random() * 0.12).toFixed(2)}s"></i>`;
    }
    box.innerHTML = html;
  }

  function reveal() {
    if (stage !== 'ready') return;
    stage = 'anim';
    $('#ready').hidden = true;
    const gift = $('#gift');
    const finish = () => {
      if (stage === 'open') return;
      stage = 'open';
      const g = $('#gift');
      g.classList.remove('jump', 'idle');
      g.classList.add('open');
      confetti();
      const tag = $('#tag');
      setTimeout(() => {
        tag.hidden = false;
        void tag.offsetWidth; // принудительная перерисовка, чтобы сработал переход (без rAF — работает и в фоновой вкладке)
        tag.classList.add('on');
      }, reduced() ? 0 : 420);
    };
    if (reduced()) { finish(); return; }
    gift.classList.remove('idle');
    void gift.offsetWidth;
    gift.classList.add('jump');
    gift.addEventListener('animationend', e => { if (e.animationName === 'jump') finish(); }, { once: true });
    setTimeout(finish, 2600); // на случай, если animationend не придёт
  }

  /* ================= маршрут ================= */
  async function route() {
    const h = location.hash.slice(1);
    if (!h) { $('#me').hidden = true; $('#org').hidden = false; renderOrg(); return; }
    $('#org').hidden = true; $('#me').hidden = false;
    data = null; liveRules = null; stage = 'lang';
    renderMe();
    let tok = h; try { tok = decodeURIComponent(h); } catch (e) { /* как есть */ }
    const [d, rules] = await Promise.all([
      SS.decode(tok).catch(e => ({ err: e.message === 'old' ? 'old' : 'bad' })),
      loadRules(true)
    ]);
    data = d; liveRules = rules;
    renderMe();
  }

  /* ================= события ================= */
  document.addEventListener('click', e => {
    const T = I18N[orgLang], el = e.target.closest('button,a');
    if (!el) return;
    if (el.dataset.lang) {
      if (el.dataset.scope === 'org') { orgLang = el.dataset.lang; LS.set('ss-lang', orgLang); renderOrg(); }
      else { pLang = el.dataset.lang; LS.set('ss-plang', pLang); if (stage === 'anim') stage = 'open'; renderMe(); }
      return;
    }
    if (el.dataset.plang) { pLang = el.dataset.plang; LS.set('ss-plang', pLang); stage = 'ready'; renderMe(); const r = $('#ready'); if (r) r.focus(); return; }
    if (el.dataset.del != null) { S.people.splice(+el.dataset.del, 1); save(); renderList(); renderDraw(); return; }
    if (el.dataset.copy != null && S.result) { const l = S.result.links[+el.dataset.copy]; copyText(T.msg(l.n, l.u, S.result.ev), el); return; }
    switch (el.id) {
      case 'ready': reveal(); break;
      case 'reloadRules': $('#rulesBox').innerHTML = `<p class="hint">${T.rulesLoading}</p>`; loadRules(true).then(renderRules); break;
      case 'pasteBtn': applyImport(SS.rowsToPeople(SS.parseDelimited($('#paste').value))); break;
      case 'draw': doDraw(); break;
      case 'redraw': ask('redrawAsk', T.redrawWarn, T.yesRedraw, doDraw); break;
      case 'pairsBtn':
        if (pairsOpen) { pairsOpen = false; renderDraw(); }
        else ask('pairsAsk', T.pairsWarn, T.yesShow, () => { pairsOpen = true; renderDraw(); });
        break;
      case 'copyAll': copyText(S.result.links.map(l => `${l.n}: ${l.u}`).join('\n'), el); break;
      case 'clear': ask('clearAsk', T.clearWarn, T.yesClear, () => { S = blank(); pairsOpen = false; save(); renderOrg(); }); break;
    }
  });
  document.addEventListener('input', e => {
    const fi = e.target.dataset && e.target.dataset.fam;
    if (fi != null && S.people[+fi]) {
      S.people[+fi].f = SS.norm(e.target.value).slice(0, 30);
      save();
      if (S.result) renderDraw();
    }
  });
  document.addEventListener('change', e => { if (e.target.id === 'file' && e.target.files[0]) { importFile(e.target.files[0]); e.target.value = ''; } });
  document.addEventListener('submit', async e => {
    e.preventDefault();
    const T = I18N[orgLang];
    if (e.target.id === 'add') {
      const n = SS.norm($('#pn').value).slice(0, 40), f = SS.norm($('#pf').value).slice(0, 30);
      if (!n) { $('#pn').focus(); return; }
      S.people.push({ n, f }); save();
      $('#pn').value = ''; $('#pf').value = '';
      renderList(); renderDraw(); $('#pn').focus();
    }
    if (e.target.id === 'codef') {
      const raw = $('#code').value.trim(), tok = (raw.includes('#') ? raw.slice(raw.lastIndexOf('#') + 1) : raw).trim();
      try { await SS.decode(tok); $('#codeErr').textContent = ''; location.hash = tok; }
      catch (err) { $('#codeErr').textContent = T.badCode; }
    }
  });
  addEventListener('hashchange', route);
  route();
}
