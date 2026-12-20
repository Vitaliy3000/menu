import { CalendarRange } from 'lucide-preact';
import { useEffect, useState } from 'preact/hooks';
import { PlanKinds } from '../components/PlanKinds.tsx';
import { StatBadge } from '../components/StatBadge.tsx';
import { loadCollections } from '../data/index.ts';
import { countLabel, formatDayMonth, formatDuration, formatMoney } from '../lib/format.ts';
import { href } from '../lib/router.tsx';
import type { Collection } from '../types/collection.gen.ts';

export function CollectionsPage() {
  const [collections, setCollections] = useState<Collection[] | null>(null);
  useEffect(() => void loadCollections().then(setCollections), []);

  return (
    <div class="container page" aria-busy={collections === null}>
      <header class="page-head">
        <h1 class="display h1">Техкарты</h1>
        <PlanKinds current="collections" />
        <p class="lead">
          Проверенные меню на месяц для двоих: блюда, порции, витамины, магазины и заказы. Цены обычные, запасы не учтены — перед
          готовкой подборку дотюнивают под акции и остатки и превращают в техкарту на конкретные даты.
        </p>
      </header>

      {collections?.length === 0 && (
        <div class="empty">
          <span class="plate tone-sky">
            <CalendarRange />
          </span>
          <p>Пока нет ни одной подборки. Добавьте JSON и HTML-шаблон в data/collections.</p>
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

  // Страница подборки собирается отдельно от SPA, поэтому обычная ссылка с полной загрузкой.
  return (
    <a href={href(`/collections/${c.id}/`)} class="plan-card">
      <StatBadge top="дней" value={String(c.days.length)} bottom={c.people.map((p) => p.name[0]).join('+')} />
      <div class="plan-card-body">
        <span class="faint num">
          {formatDayMonth(first)} — {formatDayMonth(last)} · {c.people.map((p) => p.name).join(' и ')}
        </span>
        <h2 class="display plan-card-title">{c.title}</h2>
        <p class="plan-card-summary">{c.summary}</p>
        <p class="faint plan-card-foot num">
          {formatMoney(c.budget.used, 'EUR')} по расходу из {formatMoney(c.budget.limit, 'EUR')} · к оплате{' '}
          {formatMoney(c.budget.pay, 'EUR')} · рук {formatDuration(minutes)} из {c.time.limitHours} ч ·{' '}
          {countLabel(c.orders.month.length + c.orders.weekly.length, ['заказ', 'заказа', 'заказов'])}
        </p>
      </div>
    </a>
  );
}
