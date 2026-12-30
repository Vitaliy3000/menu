import {
  Archive,
  Check,
  ChefHat,
  ChevronLeft,
  CirclePlay,
  Clock,
  Flame,
  Leaf,
  Lightbulb,
  Microwave,
  Minus,
  Plus,
  Refrigerator,
  Snowflake,
  Users,
} from 'lucide-preact';
import { useState } from 'preact/hooks';
import { MacroBar } from '../components/MacroBar.tsx';
import { MonthStrip } from '../components/MonthStrip.tsx';
import { imageSrc, Plate } from '../components/Plate.tsx';
import { SectionNav } from '../components/SectionNav.tsx';
import { SourceLink } from '../components/SourceLink.tsx';
import { ResetMarksButton, Steps } from '../components/Steps.tsx';
import { VariantTabs } from '../components/VariantTabs.tsx';
import { WakeLockToggle } from '../components/WakeLockToggle.tsx';
import {
  countLabel,
  DAY_FORMS,
  DAY_FORMS_GEN,
  formatAmount,
  formatDuration,
  formatNumber,
  formatPrice,
  MONTH_FORMS_GEN,
  MONTHS_IN,
  PORTION_FORMS,
  roundAmount,
  STEP_FORMS,
} from '../lib/format.ts';
import { CATEGORIES, DIETS, DIFFICULTY, REHEAT } from '../lib/labels.ts';
import { isSeasonal } from '../lib/recipeFilters.ts';
import { Link, useLocation } from '../lib/router.tsx';
import { useSavedSteps } from '../lib/savedSteps.ts';
import type { Ingredient, Recipe, RecipeBatch, Video } from '../types/recipe.gen.ts';

/** Часть рецепта, которая у партии под кухню своя. */
type RecipeVariant = Pick<Recipe, 'servings' | 'time' | 'cost' | 'equipment' | 'ingredients' | 'steps'>;

export function RecipePage({ recipe: r }: { recipe: Recipe }) {
  const { query } = useLocation();
  const batch = query.get('v') === 'batch' ? r.batch : undefined;
  const v: RecipeVariant = batch ?? r;
  const [servings, setServings] = useState(r.servings.count);
  const factor = batch ? 1 : servings / r.servings.count;
  const category = CATEGORIES[r.category];
  const month = new Date().getMonth() + 1;

  return (
    <article class="container page recipe">
      <Link to="/" class="back-link">
        <ChevronLeft aria-hidden="true" />
        Рецепты
      </Link>

      <header class="recipe-hero">
        <div class="recipe-hero-text">
          <p class="eyebrow">
            {category.label}
            {r.cuisine && ` · ${r.cuisine} кухня`}
          </p>
          <h1 class="display h1">{r.title}</h1>
          <p class="lead">{r.description}</p>
          <div class="chip-wrap recipe-tags">
            {isSeasonal(r, month) && (
              <span class="badge badge-done">
                <Leaf aria-hidden="true" />
                Сейчас сезон
              </span>
            )}
            {r.freezing.suitable && (
              <span class="badge badge-info">
                <Snowflake aria-hidden="true" />
                Можно заморозить
              </span>
            )}
            {r.diet?.map((d) => (
              <span key={d} class="badge">
                {DIETS[d]}
              </span>
            ))}
            {r.tags.map((t) => (
              <Link key={t} to={`/?tag=${encodeURIComponent(t)}`} class="tag">
                #{t}
              </Link>
            ))}
          </div>
          {r.video && <VideoLink video={r.video} />}
        </div>
        {r.image ? (
          <img class="recipe-hero-photo" src={imageSrc(r.image)} alt={r.image.alt} />
        ) : (
          <div class="recipe-hero-plate" aria-hidden="true">
            <Plate recipe={r} size={168} />
          </div>
        )}
      </header>

      {r.batch && (
        <VariantTabs
          label="Вариант рецепта"
          param="v"
          tabs={[
            { id: 'recipe', label: `На ${countLabel(r.servings.count, PORTION_FORMS)}` },
            { id: 'batch', label: `Партия · ${r.batch.title.toLowerCase()}` },
          ]}
          active={batch ? 'batch' : 'recipe'}
          note={batch?.note}
        />
      )}

      <dl class="facts">
        <div class="fact">
          <dt>
            <Clock aria-hidden="true" />
            Время
          </dt>
          <dd class="display num">{formatDuration(v.time.total)}</dd>
          <dd class="fact-sub">
            активно {formatDuration(v.time.active)}
            {v.time.note && (v.time.note.startsWith('+') ? ` ${v.time.note}` : ` · ${v.time.note}`)}
          </dd>
        </div>
        <div class="fact">
          <dt>
            <Users aria-hidden="true" />
            Порции
          </dt>
          <dd class="display num">{v.servings.count}</dd>
          {v.servings.yield && <dd class="fact-sub">{v.servings.yield}</dd>}
        </div>
        <div class="fact">
          <dt>
            <ChefHat aria-hidden="true" />
            Сложность
          </dt>
          <dd class="display">{DIFFICULTY[r.difficulty]}</dd>
          <dd class="fact-sub">{countLabel(v.steps.reduce((n, g) => n + g.steps.length, 0), STEP_FORMS)}</dd>
        </div>
        <div class="fact">
          <dt>
            <Flame aria-hidden="true" />
            На порцию
          </dt>
          <dd class="display num">{r.nutrition.kcal} ккал</dd>
          <dd class="fact-sub num">
            Б {formatNumber(r.nutrition.protein)} · Ж {formatNumber(r.nutrition.fat)} · У {formatNumber(r.nutrition.carbs)}
          </dd>
          {v.cost && (
            <dd class="fact-sub num">
              ≈ {formatPrice(v.cost.amount, v.cost.currency)} в {v.cost.store}
            </dd>
          )}
          {v.cost?.note && <dd class="fact-sub">{v.cost.note}</dd>}
        </div>
      </dl>

      <SectionNav
        label="Разделы рецепта"
        sections={[
          { id: 'ingredients', label: 'Ингредиенты' },
          { id: 'method', label: 'Приготовление' },
          ...(r.tips && r.tips.length > 0 ? [{ id: 'tips', label: 'Советы' }] : []),
          { id: 'storage', label: 'Питание и хранение' },
        ]}
      />

      <div class="recipe-body">
        <aside class="recipe-aside">
          <section key={batch ? 'batch' : 'recipe'} id="ingredients" class="card card-pad ingredients">
            <div class="ingredients-head">
              <h2 class="display h3">Ингредиенты</h2>
              {!batch && (
                <div class="stepper" role="group" aria-label="Количество порций">
                  <button type="button" onClick={() => setServings((s) => Math.max(1, s - 1))} aria-label="Меньше порций" disabled={servings <= 1}>
                    <Minus />
                  </button>
                  <span class="num" aria-live="polite">
                    {countLabel(servings, PORTION_FORMS)}
                  </span>
                  <button type="button" onClick={() => setServings((s) => Math.min(99, s + 1))} aria-label="Больше порций">
                    <Plus />
                  </button>
                </div>
              )}
            </div>
            {factor !== 1 && (
              <p class="scaled-note">
                Количества пересчитаны ×{formatNumber(Math.round(factor * 100) / 100)} и округлены.{' '}
                <button type="button" class="link-btn" onClick={() => setServings(r.servings.count)}>
                  Вернуть {countLabel(r.servings.count, PORTION_FORMS)}
                </button>
              </p>
            )}
            {v.ingredients.map((group, gi) => (
              <div key={gi} class="ingredient-group">
                {group.title && <h3 class="eyebrow">{group.title}</h3>}
                <ul>
                  {group.items.map((item, ii) => (
                    <IngredientRow key={`${gi}-${ii}`} item={item} factor={factor} />
                  ))}
                </ul>
              </div>
            ))}
          </section>
        </aside>

        <section id="method" class="method">
          {batch ? <BatchMethod recipe={r} batch={batch} /> : <RecipeMethod recipe={r} />}
        </section>
      </div>

      {r.tips && r.tips.length > 0 && (
        <section id="tips" class="section">
          <h2 class="display h2 section-heading">Советы</h2>
          <ul class="tips">
            {r.tips.map((tip, i) => (
              <li key={i}>
                <Lightbulb aria-hidden="true" />
                <p>{tip}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section id="storage" class="section">
        <h2 class="display h2 section-heading">Питание и хранение</h2>
        <div class="info-grid">
          <div class="card card-pad info-card">
            <h3 class="info-title">
              <Flame aria-hidden="true" />
              Пищевая ценность
            </h3>
            <p class="info-big display num">
              {r.nutrition.kcal} <span>ккал на порцию</span>
            </p>
            <MacroBar n={r.nutrition} />
            <p class="faint info-foot">
              {r.nutrition.fiber !== undefined && `Клетчатка — ${formatNumber(r.nutrition.fiber)}\u00a0г. `}Значения приблизительные.
            </p>
          </div>

          <div class="card card-pad info-card">
            <h3 class="info-title">
              <Leaf aria-hidden="true" />
              Сезон
            </h3>
            <p class="info-big display">
              {r.seasonality.months.length === 12
                ? 'Круглый год'
                : r.seasonality.months.includes(month)
                  ? 'Сейчас сезон'
                  : `Не сезон в ${MONTHS_IN[month - 1]}`}
            </p>
            <MonthStrip months={r.seasonality.months} />
            {r.seasonality.note && <p class="muted info-foot">{r.seasonality.note}</p>}
          </div>

          <div class="card card-pad info-card">
            <h3 class="info-title">
              <Refrigerator aria-hidden="true" />
              Хранение
            </h3>
            <StorageSummary recipe={r} />
          </div>

          <div class="card card-pad info-card">
            <h3 class="info-title">
              <Snowflake aria-hidden="true" />
              Заморозка
            </h3>
            {r.freezing.suitable ? (
              <>
                <p class="info-big display">
                  до {countLabel(r.freezing.months, MONTH_FORMS_GEN)}
                </p>
                <dl class="info-dl">
                  <dt>Как заморозить</dt>
                  <dd>{r.freezing.how}</dd>
                  <dt>Как разморозить</dt>
                  <dd>{r.freezing.thawing}</dd>
                </dl>
                <p class="faint info-foot">
                  Оттаявшее съешьте за сутки и повторно не замораживайте.
                  {r.reheating.methods.length > 0 && ' Размороженное в микроволновке разогрейте сразу.'}
                </p>
              </>
            ) : (
              <>
                <p class="info-big display">Не замораживать</p>
                <p class="muted">{r.freezing.note}</p>
              </>
            )}
          </div>

          <div class="card card-pad info-card info-wide">
            <h3 class="info-title">
              <Microwave aria-hidden="true" />
              Разогрев
            </h3>
            {r.reheating.methods.length > 0 ? (
              <ul class="reheat-list">
                {r.reheating.methods.map((m) => {
                  const meta = REHEAT[m.method];
                  return (
                    <li key={m.method}>
                      <span class="reheat-icon">
                        <meta.icon aria-hidden="true" />
                      </span>
                      <div>
                        <p class="reheat-title">
                          {meta.label}
                          {m.minutes && <span class="faint num"> · {formatDuration(m.minutes)}</span>}
                        </p>
                        <p class="muted">{m.instructions}</p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            ) : null}
            {r.reheating.note && <p class={r.reheating.methods.length ? 'faint info-foot' : 'muted'}>{r.reheating.note}</p>}
            {r.reheating.methods.length > 0 && (
              <p class="faint info-foot">Остатки разогревайте один раз и до горячего в центре — 75 °C: пар идёт из середины, а не только с краёв.</p>
            )}
          </div>
        </div>
      </section>

      {r.source && (
        <p class="faint recipe-source">
          Источник:{' '}
          <SourceLink source={r.source} />
        </p>
      )}
    </article>
  );
}

function VideoLink({ video }: { video: Video }) {
  return (
    <a class="btn btn-outline recipe-video" href={video.url} target="_blank" rel="noreferrer">
      <CirclePlay aria-hidden="true" />
      Видео: {video.name}
    </a>
  );
}

function IngredientRow({ item, factor }: { item: Ingredient; factor: number }) {
  const [got, setGot] = useState(false);
  const scalable = item.unit !== 'pinch';
  const amount =
    item.amount === undefined
      ? null
      : factor === 1 || !scalable
        ? formatAmount(item.amount, item.unit, item.amountMax)
        : formatAmount(
            roundAmount(item.amount * factor, item.unit),
            item.unit,
            item.amountMax !== undefined ? roundAmount(item.amountMax * factor, item.unit) : undefined,
          );

  return (
    <li>
      <button type="button" class={`ingredient${got ? ' is-checked' : ''}`} onClick={() => setGot((v) => !v)} aria-pressed={got}>
        <span class="check">
          <Check />
        </span>
        <span class="ingredient-amount num">{amount ?? (item.toTaste ? 'по вкусу' : '')}</span>
        <span class="ingredient-name">
          {item.name}
          {item.optional && <span class="faint"> · по желанию</span>}
          {item.note && <span class="ingredient-note">{item.note}</span>}
        </span>
      </button>
    </li>
  );
}

/** Отметки шагов рецепта живут, пока открыта страница. */
function RecipeMethod({ recipe: r }: { recipe: Recipe }) {
  const [done, setDone] = useState<Set<number>>(new Set());
  const toggle = (i: number) =>
    setDone((prev) => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });
  return <Method title={r.title} variant={r} path={`/recipes/${r.id}/`} done={done} onToggle={toggle} />;
}

/** Партия тянется часами, до самой заморозки: отметки сохраняются. */
function BatchMethod({ recipe: r, batch }: { recipe: Recipe; batch: RecipeBatch }) {
  const [done, steps] = useSavedSteps(`menu:recipe:${r.id}:batch:v1`);
  return (
    <Method
      title={r.title}
      variant={batch}
      path={`/recipes/${r.id}/?v=batch`}
      timerPrefix="batch:"
      done={done}
      onToggle={steps.toggle}
      onReset={done.size > 0 ? steps.reset : undefined}
    />
  );
}

function Method({
  title,
  variant: v,
  path,
  timerPrefix,
  done,
  onToggle,
  onReset,
}: {
  title: string;
  variant: RecipeVariant;
  path: string;
  timerPrefix?: string;
  done: ReadonlySet<number>;
  onToggle: (i: number) => void;
  onReset?: () => void;
}) {
  return (
    <>
      <div class="method-head">
        <h2 class="display h2">Приготовление</h2>
        <div class="method-actions">
          {onReset && <ResetMarksButton onClick={onReset} />}
          <WakeLockToggle />
        </div>
      </div>
      {v.equipment && v.equipment.length > 0 && (
        <p class="equipment-line">
          <span class="eyebrow">Понадобится</span>
          {v.equipment.join(' · ')}
        </p>
      )}
      <p class="faint steps-hint">Нажмите на шаг, чтобы отметить его.</p>
      <Steps groups={v.steps} path={path} title={title} done={done} onToggle={onToggle} timerPrefix={timerPrefix} />
    </>
  );
}

function StorageSummary({ recipe: r }: { recipe: Recipe }) {
  const { fridgeDays, roomDays, container, note } = r.storage;
  return (
    <>
      <p class="info-big display">
        {fridgeDays === 0 ? (
          'Съесть сразу'
        ) : fridgeDays !== undefined ? (
          <>
            до {countLabel(fridgeDays, DAY_FORMS_GEN)} <span>в холодильнике</span>
          </>
        ) : roomDays !== undefined ? (
          <>
            до {countLabel(roomDays, DAY_FORMS_GEN)} <span>при комнатной температуре</span>
          </>
        ) : (
          '—'
        )}
      </p>
      <dl class="info-dl">
        {fridgeDays !== undefined && roomDays !== undefined && roomDays > 0 && (
          <>
            <dt>
              <Archive aria-hidden="true" /> При комнатной температуре
            </dt>
            <dd>{countLabel(roomDays, DAY_FORMS)}</dd>
          </>
        )}
        {container && (
          <>
            <dt>Тара</dt>
            <dd>{container}</dd>
          </>
        )}
      </dl>
      {note && <p class="muted info-foot">{note}</p>}
      {fridgeDays !== undefined && fridgeDays > 0 && (
        <p class="faint info-foot">
          Уберите в холодильник не позже чем через 2 часа после готовки, блюда с рисом — через час. Горячее разложите
          слоем до 5 см: так оно остынет быстрее.
        </p>
      )}
    </>
  );
}
