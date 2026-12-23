import { describe, expect, it } from 'vitest';
import {
  addDays,
  formatAmount,
  formatCountdown,
  formatDayMonth,
  formatDuration,
  formatDurationRange,
  formatMoney,
  formatPrice,
  formatTemp,
  formatWeekdayShort,
  plural,
  roundAmount,
  typograph,
} from '../src/lib/format.ts';

const NB = ' ';

describe('plural', () => {
  const forms = ['порция', 'порции', 'порций'] as const;
  it.each([
    [1, 'порция'],
    [2, 'порции'],
    [5, 'порций'],
    [11, 'порций'],
    [21, 'порция'],
    [24, 'порции'],
    [1.5, 'порции'],
  ])('%s → %s', (n, word) => expect(plural(n, forms)).toBe(word));
});

describe('formatAmount', () => {
  it('метрические единицы — десятичной запятой', () => {
    expect(formatAmount(1.5, 'kg')).toBe(`1,5${NB}кг`);
    expect(formatAmount(200, 'ml')).toBe(`200${NB}мл`);
  });

  it('ложки и штуки — простыми дробями, со склонением', () => {
    expect(formatAmount(0.5, 'tsp')).toBe(`½${NB}ч. л.`);
    expect(formatAmount(1.5, 'cup')).toBe(`1½${NB}стакана`);
    expect(formatAmount(5, 'clove')).toBe(`5${NB}зубчиков`);
    expect(formatAmount(1, 'bunch')).toBe(`1${NB}пучок`);
  });

  it('диапазоны', () => {
    expect(formatAmount(2, 'clove', 3)).toBe(`2–3${NB}зубчика`);
    expect(formatAmount(1, 'tbsp', 2)).toBe(`1–2${NB}ст. л.`);
  });
});

describe('formatMoney', () => {
  it('целыми, валюта после числа через неразрывный пробел', () => {
    expect(formatMoney(587.6, 'EUR')).toBe(`588${NB}€`);
    expect(formatMoney(1234, 'EUR')).toBe(`1${NB}234${NB}€`);
  });
});

describe('formatPrice', () => {
  it('с центами', () => {
    expect(formatPrice(3.45, 'EUR')).toBe(`3,45${NB}€`);
    expect(formatPrice(3, 'EUR')).toBe(`3,00${NB}€`);
  });
});

describe('roundAmount', () => {
  it('округляет до кухонной точности', () => {
    expect(roundAmount(233.3, 'g')).toBe(235);
    expect(roundAmount(1.666, 'kg')).toBe(1.67);
    expect(roundAmount(1.4, 'pcs')).toBe(1.5);
    expect(roundAmount(1.3, 'clove')).toBe(1.5);
    expect(roundAmount(0.2, 'pcs')).toBe(0.5);
    expect(roundAmount(0.66, 'tbsp')).toBeCloseTo(2 / 3);
    expect(roundAmount(0.1, 'tsp')).toBe(0.25);
  });
});

describe('время и даты', () => {
  it('formatDuration', () => {
    expect(formatDuration(40)).toBe(`40${NB}мин`);
    expect(formatDuration(65)).toBe(`1${NB}ч${NB}5${NB}мин`);
    expect(formatDuration(120)).toBe(`2${NB}ч`);
  });

  it('formatDurationRange', () => {
    expect(formatDurationRange(50)).toBe(`50${NB}мин`);
    expect(formatDurationRange(50, 60)).toBe(`50–60${NB}мин`);
    expect(formatDurationRange(480, 960)).toBe(`8–16${NB}ч`);
    expect(formatDurationRange(45, 70)).toBe(`45–70${NB}мин`);
    expect(formatDurationRange(90, 120)).toBe(`1,5–2${NB}ч`);
    expect(formatDurationRange(50, 100)).toBe(`50${NB}мин${NB}– 1${NB}ч${NB}40${NB}мин`);
  });

  it('formatTemp', () => {
    expect(formatTemp(27)).toBe(`27${NB}°C`);
    expect(formatTemp(26, 28)).toBe(`26–28${NB}°C`);
  });

  it('formatCountdown', () => {
    expect(formatCountdown(65_000)).toBe('1:05');
    expect(formatCountdown(3_725_000)).toBe('1:02:05');
    expect(formatCountdown(-5)).toBe('0:00');
  });

  it('дата «годен до» от момента старта', () => {
    const until = addDays(new Date(2026, 9, 11, 10, 0), 4);
    expect(`${formatWeekdayShort(until)}, ${formatDayMonth(until)}`).toBe('чт, 15 октября');
  });
});

describe('typograph', () => {
  it('склеивает числа с единицами, тире и короткие предлоги', () => {
    expect(typograph('Духовку — на 200 °C')).toBe(`Духовку${NB}— на${NB}200${NB}°C`);
    expect(typograph('варить 35 мин и 2 ст. л.')).toBe(`варить 35${NB}мин и${NB}2${NB}ст. л.`);
  });

  it('привязывает число к следующему слову', () => {
    expect(typograph('слой ≈ 3 см')).toBe(`слой ≈${NB}3${NB}см`);
    expect(typograph('на 3 гостя')).toBe(`на${NB}3${NB}гостя`);
    expect(typograph('шаг 2 из 5')).toBe(`шаг 2${NB}из${NB}5`);
    expect(typograph('обед д. 5, ужин д. 8')).toBe(`обед д.${NB}5, ужин д.${NB}8`);
  });
});
