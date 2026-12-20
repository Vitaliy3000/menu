/** Смысловые проверки подборки: шаблон страницы, разбивки по людям, нумерация и даты дней, сходимость сумм. */
import { basename } from 'node:path';
import type { Collection, Day } from '../src/types/collection.gen.ts';
import type { Issue } from './data-validation.ts';
import { round, uniqueIds } from './validation-helpers.ts';

type Sink = (path: string, message: string) => void;

const WEEKDAYS = ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'];
/** Суммы в данных округлены до центов по строкам — итог может разойтись на копейки. */
const MONEY_TOLERANCE = 0.05;

/** pages — имена HTML-шаблонов в data/collections. */
export function checkCollection(c: Collection, file: string, pages: Set<string>): Issue[] {
  const issues: Issue[] = [];
  const error: Sink = (path, message) => issues.push({ severity: 'error', file, path, message });

  const expectedId = basename(file, '.json');
  if (c.id !== expectedId) error('/id', `id «${c.id}» должен совпадать с именем файла «${expectedId}»`);
  if (!pages.has(`${c.id}.html`)) error('/id', `нет шаблона страницы data/collections/${c.id}.html`);

  const people = uniqueIds(c.people, '/people', error);
  const checkPeople = (map: object, path: string) => samePeople(map, people, path, error);
  checkPeople(c.targets, '/targets');
  checkPeople(c.weeks, '/weeks');
  checkPeople(c.micros, '/micros');
  checkPeople(c.containers, '/containers');
  c.days.forEach((d, i) => checkDay(d, i, c.start, checkPeople, error));
  checkMoney(c, error);
  return issues;
}

function samePeople(map: object, people: Set<string>, path: string, error: Sink) {
  const keys = new Set(Object.keys(map));
  for (const key of keys) if (!people.has(key)) error(`${path}/${key}`, `нет человека «${key}» в people`);
  for (const id of people) if (!keys.has(id)) error(path, `нет разбивки для «${id}»`);
}

function checkDay(d: Day, i: number, start: string, checkPeople: (map: object, path: string) => void, error: Sink) {
  const path = `/days/${i}`;
  if (d.day !== i + 1) error(`${path}/day`, `день ${d.day} стоит ${i + 1}-м по порядку`);
  const date = new Date(`${start}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + i);
  const expected = date.toISOString().slice(0, 10);
  if (d.date !== expected) error(`${path}/date`, `${i + 1}-й день от ${start} — ${expected}, а не ${d.date}`);
  if (d.weekday !== WEEKDAYS[date.getUTCDay()]) error(`${path}/weekday`, `${expected} — ${WEEKDAYS[date.getUTCDay()]}, а не ${d.weekday}`);
  for (const meal of ['breakfast', 'lunch', 'dinner'] as const) checkPeople(d[meal].portions, `${path}/${meal}/portions`);
  if (!d.dinner.kind) error(`${path}/dinner/kind`, 'у ужина нет главного белка (kind)');
  checkPeople(d.snacks, `${path}/snacks`);
  checkPeople(d.pills, `${path}/pills`);
  checkPeople(d.totals, `${path}/totals`);
}

function checkMoney(c: Collection, error: Sink) {
  const byShop = round(c.budget.byShop.reduce((sum, s) => sum + s.euro, 0));
  if (Math.abs(byShop - c.budget.used) > MONEY_TOLERANCE) {
    error('/budget/used', `по расходу ${c.budget.used} €, а по магазинам в сумме ${byShop} €`);
  }
  const orders = [...c.orders.month, ...c.orders.weekly];
  const pay = round(orders.reduce((sum, o) => sum + o.lines.reduce((s, l) => s + l.cost, 0), 0));
  if (Math.abs(pay - c.budget.pay) > MONEY_TOLERANCE) {
    error('/budget/pay', `к оплате ${c.budget.pay} €, а заказы в сумме ${pay} €`);
  }
}
