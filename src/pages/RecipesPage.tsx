import { ArrowRight, Clock, Flame, Leaf, Search, SlidersHorizontal, Snowflake, Users, X } from 'lucide-preact';
import { useMemo, useState } from 'preact/hooks';
import { Plate } from '../components/Plate.tsx';
import { SearchField } from '../components/SearchField.tsx';
import { Sheet } from '../components/Sheet.tsx';
import { StatBadge } from '../components/StatBadge.tsx';
import { plans, recipes } from '../data/index.ts';
import { countLabel, formatDuration, formatNumber, PORTION_FORMS, typograph } from '../lib/format.ts';
import { CATEGORIES, CATEGORY_ORDER, DIETS } from '../lib/labels.ts';
import { activeRole, doneStepCount, isInProgress, mySteps } from '../lib/plan.ts';
import { peekProgress } from '../lib/progress.ts';
import {
  applyFilters,
  extraFilterCount,
  FLAG_TAGS,
  FLAGS,
  filtersToQuery,
  isSeasonal,
  matchesExtras,
  parseFilters,
  SORTS,
  type RecipeFilters,
  type SortId,
} from '../lib/recipeFilters.ts';
import { Link, setQuery, useLocation } from '../lib/router.tsx';
import { buildIndex, search } from '../lib/search.ts';
import type { Diet, Recipe } from '../types/recipe.gen.ts';

const index = buildIndex(recipes);
const RECIPE_FORMS = ['рецепт', 'рецепта', 'рецептов'] as const;

export function RecipesPage() {
  const { query } = useLocation();
  const filters = parseFilters(query);
  const month = new Date().getMonth() + 1;
  const [sheetOpen, setSheetOpen] = useState(false);

  const update = (patch: Partial<RecipeFilters>) => setQuery(filtersToQuery({ ...filters, ...patch }));
  const reset = () => setQuery(filtersToQuery({ q: '', cat: null, flags: [], diets: [], tag: null, sort: filters.sort }));

  const results = useMemo(() => applyFilters(index, filters, month), [query.toString(), month]);

  // Счётчики на чипах категорий учитывают поиск и остальные фильтры.
  const categoryCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const r of search(index, filters.q)) {
      if (matchesExtras(r, filters, month)) counts.set(r.category, (counts.get(r.category) ?? 0) + 1);
    }
    return counts;
  }, [query.toString(), month]);

  const presentCategories = CATEGORY_ORDER.filter((c) => recipes.some((r) => r.category === c));
  const extras = extraFilterCount(filters);
  const narrowed = extras > 0 || filters.cat !== null;
  const anyFilter = narrowed || filters.q.trim() !== '';

  return (
    <div class="container page">
      <header class="page-head">
        <h1 class="display h1">
          Рецепты<span class="count num">{formatNumber(recipes.length)}</span>
        </h1>
        <p class="lead">
          {typograph(
            'Наше семейное меню. Здесь — рецепты на каждый день и на неделю вперёд: с КБЖУ, сезонностью и тем, как хранить, ' +
              'замораживать и разогревать. В «Выпечке» — хлеб и пицца по формулам, в «Техкартах» — планы дней готовки, ' +
              'в «Продуктах» — что как переносит заморозку и микроволновку.',
          )}
        </p>
      </header>

      <ActivePlanBanner />

      <div class="catalog">
        <aside class="catalog-side" aria-label="Фильтры">
          <FilterPanel filters={filters} update={update} month={month} />
        </aside>

        <div class="catalog-main">
          <SearchField value={filters.q} onChange={(q) => update({ q })} placeholder="Блюдо, продукт или тег" label="Поиск рецептов" />

          <div class="chip-row catalog-cats" role="group" aria-label="Категории">
            <button class="chip" type="button" aria-pressed={filters.cat === null} onClick={() => update({ cat: null })}>
              Все
            </button>
            {presentCategories.map((c) => {
              const { plural, icon: Icon } = CATEGORIES[c];
              return (
                <button
                  key={c}
                  class="chip"
                  type="button"
                  aria-pressed={filters.cat === c}
                  onClick={() => update({ cat: filters.cat === c ? null : c })}
                >
                  <Icon />
                  {plural}
                  <span class="chip-count">{categoryCounts.get(c) ?? 0}</span>
                </button>
              );
            })}
          </div>

          <div class="catalog-bar">
            <p class="catalog-total" aria-live="polite">
              {results.length === recipes.length ? 'Все ' : 'Найдено: '}
              <strong class="num">{countLabel(results.length, RECIPE_FORMS)}</strong>
            </p>
            {anyFilter && (
              <button class="btn btn-ghost btn-sm" type="button" onClick={reset}>
                Сбросить
              </button>
            )}
            <button class="btn btn-outline btn-sm catalog-filter-btn" type="button" onClick={() => setSheetOpen(true)}>
              <SlidersHorizontal />
              Фильтры
              {extras > 0 && <span class="filter-count num">{extras}</span>}
            </button>
          </div>

          {(filters.tag || filters.flags.length > 0 || filters.diets.length > 0) && (
            <div class="chip-wrap active-filters">
              {filters.flags.map((id) => (
                <RemovablePill key={id} onRemove={() => update({ flags: filters.flags.filter((f) => f !== id) })}>
                  {FLAGS.find((f) => f.id === id)!.label(month)}
                </RemovablePill>
              ))}
              {filters.diets.map((d) => (
                <RemovablePill key={d} onRemove={() => update({ diets: filters.diets.filter((x) => x !== d) })}>
                  {DIETS[d]}
                </RemovablePill>
              ))}
              {filters.tag && <RemovablePill onRemove={() => update({ tag: null })}>#{filters.tag}</RemovablePill>}
            </div>
          )}

          {results.length > 0 ? (
            <ul class="recipe-grid">
              {results.map((r) => (
                <li key={r.id}>
                  <RecipeCard recipe={r} month={month} />
                </li>
              ))}
            </ul>
          ) : (
            <div class="empty">
              <span class="plate tone-saffron">
                <Search />
              </span>
              <p>
                Ничего не нашлось{filters.q.trim() ? ` по запросу «${filters.q.trim()}»` : ''}.
                <br />
                {narrowed ? 'Попробуйте убрать часть фильтров.' : 'Попробуйте другое слово.'}
              </p>
              <button class="btn btn-dark" type="button" onClick={reset}>
                Показать все рецепты
              </button>
            </div>
          )}
        </div>
      </div>

      {sheetOpen && (
        <Sheet
          title="Фильтры"
          onClose={() => setSheetOpen(false)}
          footer={
            <button class="btn btn-dark btn-lg btn-block" type="button" onClick={() => setSheetOpen(false)}>
              {results.length > 0 ? `Показать ${countLabel(results.length, RECIPE_FORMS)}` : 'Ничего не найдено'}
            </button>
          }
        >
          <FilterPanel filters={filters} update={update} month={month} />
        </Sheet>
      )}
    </div>
  );
}

function FilterPanel(props: { filters: RecipeFilters; update: (p: Partial<RecipeFilters>) => void; month: number }) {
  const { filters, update, month } = props;
  const diets = (Object.keys(DIETS) as Diet[]).filter((d) => recipes.some((r) => r.diet?.includes(d)));
  const tags = useMemo(() => {
    const counts = new Map<string, number>();
    for (const r of recipes) for (const t of r.tags) if (!FLAG_TAGS.has(t)) counts.set(t, (counts.get(t) ?? 0) + 1);
    return [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'ru'));
  }, []);

  const toggle = <T,>(list: T[], item: T) => (list.includes(item) ? list.filter((x) => x !== item) : [...list, item]);

  return (
    <div class="filter-panel">
      <fieldset class="filter-group">
        <legend class="eyebrow">Быстрый выбор</legend>
        <div class="chip-wrap">
          {FLAGS.map((f) => (
            <button
              key={f.id}
              class="chip"
              type="button"
              aria-pressed={filters.flags.includes(f.id)}
              onClick={() => update({ flags: toggle(filters.flags, f.id) })}
            >
              {f.id === 'quick' && <Clock />}
              {f.id === 'season' && <Leaf />}
              {f.id === 'freeze' && <Snowflake />}
              {f.id === 'light' && <Flame />}
              {f.label(month)}
            </button>
          ))}
        </div>
      </fieldset>

      {diets.length > 0 && (
        <fieldset class="filter-group">
          <legend class="eyebrow">Питание</legend>
          <div class="chip-wrap">
            {diets.map((d) => (
              <button
                key={d}
                class="chip"
                type="button"
                aria-pressed={filters.diets.includes(d)}
                onClick={() => update({ diets: toggle(filters.diets, d) })}
              >
                {DIETS[d]}
              </button>
            ))}
          </div>
        </fieldset>
      )}

      <fieldset class="filter-group">
        <legend class="eyebrow">Теги</legend>
        <div class="chip-wrap">
          {tags.map(([t, n]) => (
            <button
              key={t}
              class="chip"
              type="button"
              aria-pressed={filters.tag === t}
              onClick={() => update({ tag: filters.tag === t ? null : t })}
            >
              {t}
              <span class="chip-count">{n}</span>
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset class="filter-group">
        <legend class="eyebrow">Сортировка</legend>
        <div class="chip-wrap">
          {(Object.keys(SORTS) as SortId[]).map((s) => (
            <button key={s} class="chip" type="button" aria-pressed={filters.sort === s} onClick={() => update({ sort: s })}>
              {SORTS[s]}
            </button>
          ))}
        </div>
      </fieldset>
    </div>
  );
}

function RemovablePill({ children, onRemove }: { children: preact.ComponentChildren; onRemove: () => void }) {
  return (
    <button class="chip active-pill" type="button" onClick={onRemove}>
      {children}
      <X aria-hidden="true" />
      <span class="visually-hidden"> — убрать</span>
    </button>
  );
}

export function RecipeCard({ recipe: r, month }: { recipe: Recipe; month: number }) {
  const category = CATEGORIES[r.category];
  return (
    <Link to={`/recipes/${r.id}/`} class="recipe-card">
      <Plate recipe={r} />
      <div class="recipe-card-body">
        <span class="recipe-card-eyebrow">
          {category.label}
          {r.cuisine && ` · ${r.cuisine} кухня`}
        </span>
        <h2 class="display recipe-card-title">{r.title}</h2>
        <p class="recipe-card-desc">{r.description}</p>
        <div class="meta">
          <span>
            <Clock aria-hidden="true" />
            {formatDuration(r.time.total)}
          </span>
          <span>
            <Users aria-hidden="true" />
            {countLabel(r.servings.count, PORTION_FORMS)}
          </span>
          <span>
            <Flame aria-hidden="true" />
            {r.nutrition.kcal}&nbsp;ккал
          </span>
          {r.freezing.suitable && (
            <span class="meta-icon" title="Можно заморозить">
              <Snowflake aria-label="Можно заморозить" />
            </span>
          )}
          {isSeasonal(r, month) && (
            <span class="meta-icon is-season" title="Сейчас сезон">
              <Leaf aria-label="Сейчас сезон" />
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}

/** Если какую-то техкарту начали готовить и не закончили — быстрый возврат к ней. */
function ActivePlanBanner() {
  const plan = plans.find((p) => isInProgress(p, peekProgress(p.id)));
  if (!plan) return null;
  const progress = peekProgress(plan.id);
  const done = doneStepCount(plan, progress);
  const total = mySteps(plan, progress).length;
  const role = activeRole(plan, progress);
  const step = Math.min(done + 1, total);
  return (
    <Link to={`/plans/${plan.id}/?tab=steps`} class="next-plan">
      <StatBadge top="шаг" value={String(step)} bottom={`из ${total}`} />
      <span class="next-plan-body">
        <span class="eyebrow">Готовка в процессе</span>
        <span class="display next-plan-title">{plan.title}</span>
        <span class="next-plan-meta">
          <span class="visually-hidden">
            Шаг {step} из {total}.{' '}
          </span>
          {role && `${role.name} · `}вся готовка {formatDuration(plan.duration.total)}
        </span>
      </span>
      <ArrowRight class="next-plan-arrow" aria-hidden="true" />
    </Link>
  );
}
