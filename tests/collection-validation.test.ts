import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { renderCollectionPage } from '../scripts/collection-page.ts';
import { checkCollection } from '../scripts/collection-validation.ts';
import type { Collection } from '../src/types/collection.gen.ts';

const root = fileURLToPath(new URL('..', import.meta.url));
const file = 'data/collections/february-2027.json';
const pages = new Set(['february-2027.html']);
const source: Collection = JSON.parse(await readFile(new URL(`../${file}`, import.meta.url), 'utf8'));
const collection = (): Collection => structuredClone(source);
const messages = (c: Collection) => checkCollection(c, file, pages).map((i) => `${i.path}: ${i.message}`);

describe('смысловые проверки подборки', () => {
  it('февральская подборка — без замечаний', () => {
    expect(messages(collection())).toEqual([]);
  });

  it('id совпадает с именем файла, и у подборки есть шаблон страницы', () => {
    const c = collection();
    c.id = 'march-2027';
    expect(messages(c)).toEqual([
      '/id: id «march-2027» должен совпадать с именем файла «february-2027»',
      '/id: нет шаблона страницы data/collections/march-2027.html',
    ]);
  });

  it('разбивки по людям — ровно по списку people', () => {
    const c = collection();
    c.days[2]!.totals['guest'] = c.days[2]!.totals['sveta']!;
    delete c.weeks['sveta'];
    expect(messages(c)).toEqual(['/weeks: нет разбивки для «sveta»', '/days/2/totals/guest: нет человека «guest» в people']);
  });

  it('дни идут подряд от start с верными днями недели', () => {
    const c = collection();
    c.days[1]!.date = '2027-02-03';
    c.days[1]!.weekday = 'ср';
    expect(messages(c)).toEqual([
      '/days/1/date: 2-й день от 2027-02-01 — 2027-02-02, а не 2027-02-03',
      '/days/1/weekday: 2027-02-02 — вт, а не ср',
    ]);
  });

  it('бюджет сходится с магазинами и заказами', () => {
    const c = collection();
    c.budget.byShop[0]!.euro += 10;
    c.orders.month[0]!.lines[0]!.cost += 1;
    const issues = messages(c);
    expect(issues).toHaveLength(2);
    expect(issues[0]).toMatch(/^\/budget\/used: /);
    expect(issues[1]).toMatch(/^\/budget\/pay: /);
  });
});

describe('страница подборки', () => {
  it('подставляет данные в шаблон и не даёт им закрыть <script>', async () => {
    const c = collection();
    c.summary = 'текст с </script> внутри';
    const html = await renderCollectionPage(root, c);
    const template = await readFile(new URL('../data/collections/february-2027.html', import.meta.url), 'utf8');
    const closings = (text: string) => text.split('</script>').length;
    expect(html).not.toContain('/*DATA*/');
    expect(html).toContain('текст с <\\/script> внутри');
    expect(closings(html)).toBe(closings(template));
  });
});
