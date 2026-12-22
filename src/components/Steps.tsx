import { Check, Lightbulb, RotateCcw, Thermometer, Timer } from 'lucide-preact';
import { formatCountdown, formatDuration, formatDurationRange, formatTemp } from '../lib/format.ts';
import { remainingMs, startTimer, useNow, useTimers, type KitchenTimer } from '../lib/timers.ts';
import type { StepTable } from '../types/recipe.gen.ts';

export interface StepItem {
  text: string;
  minutes?: number;
  /** Верхняя граница времени; таймер ставится на нижнюю. */
  minutesMax?: number;
  tip?: string;
  temp?: number;
  tempMax?: number;
  table?: StepTable;
}

export interface StepGroupItem {
  title?: string;
  steps: StepItem[];
}

/** Шаги по этапам: отметка «сделано», текущий шаг, подсказки, температура и таймеры. Общие для рецептов и выпечки. */
export function Steps({
  groups,
  path,
  title,
  done,
  onToggle,
  timerPrefix = '',
}: {
  groups: StepGroupItem[];
  /** Страница, на которую ведёт таймер. */
  path: string;
  /** Название блюда в подписи таймера. */
  title: string;
  /** Сквозные номера выполненных шагов, с нуля. */
  done: ReadonlySet<number>;
  onToggle: (i: number) => void;
  /** Префикс stepId таймера: у разных способов одной рецептуры свои таймеры. */
  timerPrefix?: string;
}) {
  const current = groups.flatMap((g) => g.steps).findIndex((_, i) => !done.has(i));

  let n = 0;
  return (
    <div class="steps">
      {groups.map((group, gi) => (
        <div key={gi} class="step-group">
          {group.title && <h3 class="step-group-title eyebrow">{group.title}</h3>}
          <ol>
            {group.steps.map((step) => {
              const i = n++;
              const stepId = `${timerPrefix}${i}`;
              const timer = step.minutes !== undefined && step.minutes >= 2;
              return (
                <li key={i} class={`step${done.has(i) ? ' is-done' : ''}${i === current ? ' is-current' : ''}`}>
                  <button type="button" class="step-num" onClick={() => onToggle(i)} aria-pressed={done.has(i)} aria-label={`Шаг ${i + 1} выполнен`}>
                    {done.has(i) ? <Check /> : <span class="num">{i + 1}</span>}
                  </button>
                  <div class="step-body">
                    <p class="step-text" onClick={() => onToggle(i)}>
                      {step.text}
                    </p>
                    {step.table && <StepTableView table={step.table} />}
                    {step.tip && (
                      <div class="callout callout-tip">
                        <Lightbulb aria-hidden="true" />
                        <span>{step.tip}</span>
                      </div>
                    )}
                    {(timer || step.temp !== undefined) && (
                      <div class="step-meta">
                        {timer && (
                          <StepTimer
                            label={`Шаг ${i + 1} · ${title}`}
                            minutes={step.minutes!}
                            minutesMax={step.minutesMax}
                            source={{ path, title, stepId }}
                          />
                        )}
                        {step.temp !== undefined && (
                          <span class="step-temp num">
                            <Thermometer aria-hidden="true" />
                            {formatTemp(step.temp, step.tempMax)}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      ))}
    </div>
  );
}

/** Таймер шага. Идущий не сбрасывается нажатием — перезапуск отдельной кнопкой. */
function StepTimer(props: { label: string; minutes: number; minutesMax?: number; source: KitchenTimer['source'] }) {
  const { label, minutes, minutesMax, source } = props;
  const timer = useTimers().find((t) => t.source.path === source.path && t.source.stepId === source.stepId);
  const now = useNow(Boolean(timer && timer.endsAt !== null), 250);
  const start = () => startTimer({ label, minutes, source });

  if (!timer) {
    return (
      <button type="button" class="step-timer" onClick={start}>
        <Timer aria-hidden="true" />
        {minutesMax === undefined || minutesMax === minutes
          ? `Таймер ${formatDuration(minutes)}`
          : `${formatDurationRange(minutes, minutesMax)} · таймер на ${formatDuration(minutes)}`}
      </button>
    );
  }
  return (
    <>
      <span class="step-timer is-running num">
        <Timer aria-hidden="true" />
        {timer.firedAt !== null ? 'Время вышло' : formatCountdown(remainingMs(timer, now))}
      </span>
      <RestartTimerButton onClick={start} />
    </>
  );
}

export function RestartTimerButton({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" class="btn btn-quiet btn-sm timer-restart" onClick={onClick}>
      <RotateCcw aria-hidden="true" />
      Перезапустить
    </button>
  );
}

export function ResetMarksButton({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" class="btn btn-quiet btn-sm" onClick={onClick}>
      <RotateCcw aria-hidden="true" />
      Сбросить отметки
    </button>
  );
}

function StepTableView({ table }: { table: StepTable }) {
  return (
    <table class="step-table">
      <thead>
        <tr>
          {table.columns.map((c) => (
            <th key={c} scope="col">
              {c}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {table.rows.map((row, i) => (
          <tr key={i}>
            {row.map((cell, j) => (
              <td key={j}>{cell}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
