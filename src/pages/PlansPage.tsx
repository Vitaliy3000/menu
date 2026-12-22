import { ClipboardList } from 'lucide-preact';
import { PlanKinds } from '../components/PlanKinds.tsx';
import { StatBadge } from '../components/StatBadge.tsx';
import { plans } from '../data/index.ts';
import { cooksLabel, countLabel, DAY_FORMS, formatDuration, formatMoney, PORTION_FORMS, STEP_FORMS, typograph } from '../lib/format.ts';
import { dishTones, doneStepCount, mySteps, roleTimes, totalPortions } from '../lib/plan.ts';
import { peekProgress } from '../lib/progress.ts';
import { Link } from '../lib/router.tsx';
import type { CookPlan } from '../types/cook-plan.gen.ts';

export function PlansPage() {
  return (
    <div class="container page">
      <header class="page-head">
        <h1 class="display h1">Техкарты</h1>
        <PlanKinds current="plans" />
        <p class="lead">
          {typograph(
            'Техкарта — пошаговый план одного дня готовки на неделю вперёд: что купить, чем готовить, что делать по минутам, ' +
              'как разложить по контейнерам и что есть в следующие дни. Составляется под конкретные даты, акции и запасы. ' +
              'Открывайте прямо на кухне: отметки и таймеры сохраняются на этом телефоне, у второго повара — свои.',
          )}
        </p>
      </header>

      {plans.length === 0 ? (
        <div class="empty">
          <span class="plate tone-herb">
            <ClipboardList />
          </span>
          <p>Пока нет ни одной техкарты.</p>
        </div>
      ) : (
        <ul class="plan-list">
          {plans.map((p) => (
            <li key={p.id}>
              <PlanCard plan={p} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function PlanCard({ plan: p }: { plan: CookPlan }) {
  const progress = peekProgress(p.id);
  const doneCount = doneStepCount(p, progress);
  const stepCount = mySteps(p, progress).length;
  const tones = dishTones(p);
  const hours = Math.floor(p.duration.total / 60);
  const minutes = String(p.duration.total % 60).padStart(2, '0');
  const days = p.ration?.days.length ?? 0;
  const times = roleTimes(p);

  return (
    <Link to={`/plans/${p.id}/`} class="plan-card">
      <StatBadge top="время" value={`${hours}:${minutes}`} bottom="ч:мин" />
      <div class="plan-card-body">
        <div class="plan-card-top">
          {doneCount > 0 && doneCount < stepCount && (
            <span class="badge badge-warn num">
              Готовим · {doneCount} из {stepCount}
            </span>
          )}
          {doneCount === stepCount && <span class="badge badge-done">Готово</span>}
          <span class="faint num plan-card-time">
            {p.start && `старт в ${p.start} · `}
            {times
              ? `активно: ${times.map((t) => `${t.role.name} ${formatDuration(t.active)}`).join(', ')}`
              : `активно ${formatDuration(p.duration.active)}`}
          </span>
        </div>
        <h2 class="display plan-card-title">{p.title}</h2>
        <p class="plan-card-summary">{p.summary}</p>
        <div class="plan-card-dishes">
          {p.dishes.map((d) => (
            <span key={d.id} class={`tone-${tones.get(d.id)}`}>
              <span class="dot" />
              {d.name}
            </span>
          ))}
        </div>
        <p class="faint plan-card-foot num">
          {days > 0 && `${countLabel(days, DAY_FORMS)} · `}
          {p.cost && (
            <>
              ≈ {formatMoney(p.cost.amount, p.cost.currency)} в {p.cost.store}
              {days > 0 && `, ${formatMoney(p.cost.amount / days, p.cost.currency)} в день`}
              {p.cost.note && ` (${p.cost.note})`} ·{' '}
            </>
          )}
          {countLabel(totalPortions(p), PORTION_FORMS)} · {countLabel(p.steps.length, STEP_FORMS)} · {cooksLabel(p.conditions.cooks)}
        </p>
      </div>
    </Link>
  );
}
