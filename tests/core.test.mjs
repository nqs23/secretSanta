// Тесты логики из <script id="core"> в index.html. Запуск: node tests/core.test.mjs
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const code = html.match(/<script id="core">([\s\S]*?)<\/script>/)[1];
const SS = new Function(code + '\nreturn SS;')();

let passed = 0;
const test = async (name, fn) => { await fn(); passed++; console.log('ok -', name); };

const mk = (n, couples = 0) => Array.from({ length: n }, (_, i) => ({ n: `Человек ${i + 1}`, f: i < couples * 2 ? `Пара ${Math.floor(i / 2) + 1}` : '' }));

await test('10 000 жеребьёвок на 3–40 участниках: никто себе, нет взаимных пар, у каждого 1 Санта', () => {
  for (let run = 0; run < 10000; run++) {
    const n = 3 + (run % 38), people = mk(n);
    const p = SS.draw(people);
    assert.ok(p, `нет результата для n=${n}`);
    assert.equal(new Set(p).size, n);
    for (let i = 0; i < n; i++) {
      assert.notEqual(p[i], i);
      assert.notEqual(p[p[i]], i);
    }
    assert.ok(SS.check(people, p));
  }
});

await test('супруги никогда не дарят друг другу (17 человек, 6 пар, 5000 прогонов)', () => {
  const people = mk(17, 6);
  for (let run = 0; run < 5000; run++) {
    const p = SS.draw(people);
    assert.ok(p);
    p.forEach((r, i) => { if (people[i].f) assert.notEqual(SS.key(people[i].f), SS.key(people[r].f)); });
    assert.ok(SS.check(people, p));
  }
});

await test('отметка «Семья» сравнивается без учёта регистра и пробелов', () => {
  const people = [{ n: 'А', f: 'Ивановы' }, { n: 'Б', f: ' ивановы ' }, { n: 'В', f: '' }, { n: 'Г', f: '' }];
  for (let run = 0; run < 2000; run++) {
    const p = SS.draw(people);
    assert.notEqual(p[0], 1); assert.notEqual(p[1], 0);
  }
});

await test('невыполнимые условия → null, а не зависание', () => {
  assert.equal(SS.draw(mk(2)), null);
  assert.equal(SS.draw([{ n: 'А', f: 'X' }, { n: 'Б', f: 'X' }, { n: 'В', f: '' }]), null);
  assert.equal(SS.draw(Array.from({ length: 10 }, (_, i) => ({ n: 'p' + i, f: i < 6 ? 'X' : '' }))), null);
});

await test('распределение примерно равномерное (никто не «залипает» на одном получателе)', () => {
  const people = mk(17, 6), counts = Array.from({ length: 17 }, () => new Array(17).fill(0));
  const runs = 40000;
  for (let r = 0; r < runs; r++) { const p = SS.draw(people); p.forEach((x, i) => counts[i][x]++); }
  // У человека 0 (в паре с 1) возможные получатели: все кроме себя и супруга → 15 вариантов
  const row = counts[0].filter((_, j) => j !== 0 && j !== 1);
  const exp = runs / 15;
  row.forEach(c => assert.ok(Math.abs(c - exp) / exp < 0.2, `перекос: ${c} при ожидании ${exp}`));
});

await test('check() ловит испорченные перестановки', () => {
  const people = mk(5);
  assert.equal(SS.check(people, [0, 1, 2, 3, 4]), false);       // все себе
  assert.equal(SS.check(people, [1, 0, 3, 4, 2]), false);       // взаимная пара
  assert.equal(SS.check(people, [1, 1, 3, 4, 2]), false);       // повтор
  assert.equal(SS.check(people, [1, 2, 3, 4]), false);          // не та длина
  assert.equal(SS.check(people, [1, 2, 3, 4, 0]), true);
});

const sample = { santa: 'Тётя Оля', recipient: 'Дід Іван 🎅 ї є ґ і', ev: 'Новый год у бабушки', budget: 'до 500 грн', date: '31 декабря', place: 'Київ, вул. Хрещатик', note: 'Подпиши «подарок» "кавычками" & <тегами>', wish: 'https://docs.google.com/spreadsheets/d/abc/edit' };

await test('кодирование туда-обратно: кириллица, украинские буквы, эмодзи, спецсимволы', async () => {
  for (let i = 0; i < 300; i++) {
    const tok = await SS.encode(sample);
    assert.match(tok, /^[A-Za-z0-9_-]+$/);
    assert.deepEqual(await SS.decode(tok), sample);
  }
});

await test('имена не видны в ссылке, одинаковые данные дают разные ссылки', async () => {
  const a = await SS.encode(sample), b = await SS.encode(sample);
  assert.notEqual(a, b);
  const plain = Buffer.from(a.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf8');
  assert.ok(!plain.includes('Оля') && !plain.includes('Іван'));
});

await test('длина ссылки разумная', async () => {
  const minimal = await SS.encode({ santa: 'Бабушка Галина', recipient: 'Александр Петренко' });
  const full = await SS.encode(sample);
  console.log(`    минимальная: ${minimal.length} симв., со всеми правилами: ${full.length} симв.`);
  assert.ok(full.length < 600);
});

await test('битые ссылки дают ошибку, а не мусор', async () => {
  const tok = await SS.encode(sample);
  for (const bad of ['', 'abc', 'привет', tok.slice(0, tok.length - 5), tok.slice(0, 10), '!!!' + tok, 'AAAAAAAAAAAA']) {
    await assert.rejects(() => SS.decode(bad));
  }
  // порча одного символа в середине
  const mid = Math.floor(tok.length / 2), ch = tok[mid] === 'A' ? 'B' : 'A';
  try { const d = await SS.decode(tok.slice(0, mid) + ch + tok.slice(mid + 1)); assert.ok(typeof d.santa === 'string'); } catch (e) { assert.ok(e.message === 'bad'); }
});

await test('разбор вставки из Excel (TSV с заголовками, лишний столбец «Вишлист»)', () => {
  const text = 'Имя\tВишлист\tСемья\r\nОля\tКнига\tИвановы\r\nСаша\t\tИвановы\r\nБабушка Галя\tПлед\t\r\n\t\t\r\n';
  const r = SS.rowsToPeople(SS.parseDelimited(text));
  assert.deepEqual(r.people, [{ n: 'Оля', f: 'Ивановы' }, { n: 'Саша', f: 'Ивановы' }, { n: 'Бабушка Галя', f: '' }]);
  assert.equal(r.header, true);
});

await test('CSV с ; и кавычками, украинские заголовки', () => {
  const text = '﻿Ім’я;Сім’я;Вішліст\n"Петренко; Іван";Петренки;"Книга ""Кобзар"""\nМарія;Петренки;\n;Петренки;\n';
  const r = SS.rowsToPeople(SS.parseDelimited(text));
  assert.deepEqual(r.people, [{ n: 'Петренко; Іван', f: 'Петренки' }, { n: 'Марія', f: 'Петренки' }]);
  assert.equal(r.skipped, 1);
});

await test('без заголовков — один столбец имён', () => {
  const r = SS.rowsToPeople(SS.parseDelimited('Оля\nСаша\nГаля'));
  assert.equal(r.header, false);
  assert.deepEqual(r.people.map(p => p.n), ['Оля', 'Саша', 'Галя']);
});

const TABS = ['Олег', 'Женя', 'Саша С', 'Никита', 'Лиза', 'Толик', 'Тоня', 'Ира', 'Сережа', 'Алена', 'Виталик', 'Денис', 'Маша', 'Юра', 'Катя', 'Лена', 'Игорь', 'Саша А'];
const wishTab = () => [['Подарок', 'ссылка'], ['Книга', 'https://example.com']];

await test('книга «вкладка на человека» + пустой лист «участники» → имена из вкладок', () => {
  const sheets = [{ name: 'участники', rows: [] }, ...TABS.map(name => ({ name, rows: wishTab() }))];
  const r = SS.workbookToPeople(sheets);
  assert.equal(r.source, 'tabs');
  assert.deepEqual(r.people.map(p => p.n), TABS);
});

await test('лист «участники» со списком и семьями важнее вкладок', () => {
  const sheets = [...TABS.map(name => ({ name, rows: wishTab() })), { name: 'Участники', rows: [['Имя', 'Семья'], ['Олег', 'О+Ж'], ['Женя', 'О+Ж'], ['Никита', '']] }];
  const r = SS.workbookToPeople(sheets);
  assert.equal(r.source, 'list');
  assert.deepEqual(r.people, [{ n: 'Олег', f: 'О+Ж' }, { n: 'Женя', f: 'О+Ж' }, { n: 'Никита', f: '' }]);
});

await test('обычный лист со столбцом «Имя» и служебные «Лист1/Sheet2» не становятся участниками', () => {
  const r = SS.workbookToPeople([{ name: 'Лист1', rows: [['Имя', 'Вишлист'], ['Оля', 'Плед'], ['Саша', '']] }, { name: 'Sheet2', rows: [] }]);
  assert.equal(r.source, 'columns');
  assert.deepEqual(r.people.map(p => p.n), ['Оля', 'Саша']);
});

await test('дубли имён находятся без учёта регистра и пробелов', () => {
  assert.deepEqual([...SS.dupes([{ n: 'Оля' }, { n: ' оля ' }, { n: 'Саша' }])], ['оля']);
});

console.log(`\n${passed} тестов пройдено`);
