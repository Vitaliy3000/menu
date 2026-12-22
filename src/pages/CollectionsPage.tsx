import { CalendarRange } from 'lucide-preact';
import { Loading, useLoaded } from '../components/Loading.tsx';
import { PlanKinds } from '../components/PlanKinds.tsx';
import { StatBadge } from '../components/StatBadge.tsx';
import { loadCollections } from '../data/index.ts';
import { countLabel, DAY_FORMS, formatDayMonth, formatDuration, formatMoney, plural, typograph } from '../lib/format.ts';
import { href } from '../lib/router.tsx';
import type { Collection } from '../types/collection.gen.ts';

export function CollectionsPage() {
  const [collections, failed] = useLoaded(loadCollections);

  return (
    <div class="container page" aria-busy={collections === null && !failed}>
      <header class="page-head">
        <h1 class="display h1">Техкарты</h1>
        <PlanKinds current="collections" />
        <p class="lead">
          {typograph(
            'Проверенные меню на месяц для двоих: блюда, порции, витамины, магазины и заказы. Цены обычные, запасы не учтены — ' +
              'перед готовкой подборку подгоняют под акции и остатки и превращают в техкарту на конкретные даты.',
          )}
        </p>
      </header>

      {collections === null && <Loading failed={failed} text="Загружаем подборки…" />}
      {collections?.length === 0 && (
        <div class="empty">
          <span class="plate tone-sky">
            <CalendarRange />
          </span>
          <p>Пока нет ни одной подборки.</p>
        </div>
      )}
      {collections && collections.length > 0 && (
        <ul class="plan-list">
          {collections.map((c) => (
            <li key={c.id}>
              <CollectionCard collection={c} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function CollectionCard({ collection: c }: { collection: Collection }) {
  const first = new Date(`${c.start}T00:00:00`);
  const last = new Date(`${c.days.at(-1)!.date}T00:00:00`);
  const minutes = c.time.tasks.reduce((sum, t) => sum + t.minutes, 0);
  const oneMonth = first.getMonth() === last.getMonth() && first.getFullYear() === last.getFullYear();

  // Страница подборки собирается отдельно от SPA, поэтому обычная ссылка с полной загрузкой.
  return (
    <a href={href(`/collections/${c.id}/`)} class="plan-card">
      <StatBadge top="на" value={String(c.days.length)} bottom={plural(c.days.length, DAY_FORMS)} />
      <div class="plan-card-body">
        <span class="faint num">
          {oneMonth ? `${first.getDate()}–${formatDayMonth(last)}` : `${formatDayMonth(first)} — ${formatDayMonth(last)}`} ·{' '}
          {c.people.map((p) => p.name).join('\u00a0и\u00a0')}
        </span>
        <h2 class="display plan-card-title">{c.title}</h2>
        <p class="plan-card-summary">{c.summary}</p>
        <p class="faint plan-card-foot num">
          Съедим на {formatMoney(c.budget.used, 'EUR')} из бюджета {formatMoney(c.budget.limit, 'EUR')} · заплатим{' '}
          {formatMoney(c.budget.pay, 'EUR')} за целые упаковки · активно {formatDuration(minutes)} из {c.time.limitHours}&nbsp;ч ·{' '}
          {countLabel(c.orders.month.length + c.orders.weekly.length, ['заказ', 'заказа', 'заказов'])}
        </p>
      </div>
    </a>
  );
}
