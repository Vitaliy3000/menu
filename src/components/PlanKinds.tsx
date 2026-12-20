import { collectionCount, plans } from '../data/index.ts';
import { Link } from '../lib/router.tsx';

/** Два вида техкарт: на конкретные даты и подборки, из которых их готовят. */
export function PlanKinds({ current }: { current: 'plans' | 'collections' }) {
  const tabs = [
    { kind: 'plans', to: '/plans/', label: 'На даты', count: plans.length },
    { kind: 'collections', to: '/collections/', label: 'Подборки', count: collectionCount },
  ] as const;
  return (
    <nav class="tabs" aria-label="Вид техкарт">
      {tabs.map((t) => (
        <Link key={t.kind} to={t.to} aria-current={t.kind === current ? 'page' : undefined}>
          {t.label}
          <span class="tab-count">{t.count}</span>
        </Link>
      ))}
    </nav>
  );
}
