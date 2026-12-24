import { formatNumber } from '../lib/format.ts';
import { useLocation } from '../lib/router.tsx';
import { useSavedSteps } from '../lib/savedSteps.ts';
import type { Bake, Photo, Topping, ToppingIngredient } from '../types/bake.gen.ts';
import { FormulaRow } from './FormulaRow.tsx';
import { imageSrc } from './Plate.tsx';
import { SourceLink } from './SourceLink.tsx';
import { ResetMarksButton, Steps } from './Steps.tsx';
import { VariationList } from './VariationList.tsx';
import { VariantTabs } from './VariantTabs.tsx';

/** Начинки табами: граммы на одну пиццу и шаги — что готовить заранее и что класть на каждом заходе в печь. */
export function BakeToppings({ bakeId, title, toppings }: { bakeId: string; title: string; toppings: NonNullable<Bake['toppings']> }) {
  const { query } = useLocation();
  const topping = toppings.find((t) => t.id === query.get('topping')) ?? toppings[0];
  const path = `/baking/${bakeId}/${topping === toppings[0] ? '' : `?topping=${topping.id}`}`;

  return (
    <section id="toppings" class="section">
      <h2 class="display h2 section-heading">Начинки</h2>
      <VariantTabs
        label="Начинка"
        param="topping"
        tabs={toppings.map((t) => ({ id: t.id, label: t.name }))}
        active={topping.id}
        note={topping.note}
      />
      {topping.photos && <ToppingPhotos key={topping.id} photos={topping.photos} />}
      <ToppingBody key={topping.id} bakeId={bakeId} title={`${title} · ${topping.name}`} topping={topping} path={path} />
    </section>
  );
}

function ToppingPhotos({ photos }: { photos: Photo[] }) {
  return (
    <div class="topping-photos">
      {photos.map((p) => (
        <figure key={p.src}>
          <img src={imageSrc(p)} alt={p.alt} loading="lazy" referrerpolicy="no-referrer" />
          {p.source && (
            <figcaption class="faint">
              <SourceLink source={p.source} />
            </figcaption>
          )}
        </figure>
      ))}
    </div>
  );
}

function ToppingBody({ bakeId, title, topping: t, path }: { bakeId: string; title: string; topping: Topping; path: string }) {
  const [done, steps] = useSavedSteps(`menu:bake:${bakeId}:topping:${t.id}:v1`);

  return (
    <div class="recipe-body">
      <aside class="recipe-aside">
        <div class="card card-pad formula">
          <h3 class="display h3">На одну пиццу</h3>
          <div class="formula-list">
            <div class="formula-row formula-head no-percent" aria-hidden="true">
              <span>Ингредиент</span>
              <span>г</span>
            </div>
            {t.ingredients.map((i) => (
              <FormulaRow key={i.name} name={i.name} note={i.note} optional={i.optional} grams={gramsLabel(i)} />
            ))}
          </div>
        </div>
      </aside>
      <div class="method">
        <div class="method-head">
          <h3 class="display h3">Как собрать</h3>
          {done.size > 0 && <ResetMarksButton onClick={steps.reset} />}
        </div>
        <Steps groups={t.stages} path={path} title={title} done={done} onToggle={steps.toggle} timerPrefix={`topping-${t.id}:`} />
        {t.variations && (
          <div class="topping-variations">
            <h3 class="display h3">Варианты</h3>
            <VariationList items={t.variations} />
          </div>
        )}
      </div>
    </div>
  );
}

function gramsLabel({ grams, gramsMax }: ToppingIngredient): string {
  if (grams === undefined) return '';
  return gramsMax === undefined ? formatNumber(grams) : `${formatNumber(grams)}–${formatNumber(gramsMax)}`;
}
