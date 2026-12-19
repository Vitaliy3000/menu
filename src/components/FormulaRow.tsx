import { Check } from 'lucide-preact';

/** Строка состава: граммы и, если есть, пекарский процент; с onToggle её можно отметить. */
export function FormulaRow({
  name,
  note,
  optional,
  grams,
  percent,
  checked,
  onToggle,
}: {
  name: string;
  note?: string;
  optional?: boolean;
  grams: string;
  percent?: string;
  checked?: boolean;
  onToggle?: () => void;
}) {
  const content = (
    <>
      {onToggle && (
        <span class="check">
          <Check />
        </span>
      )}
      <span class="formula-name">
        {name}
        {optional && <span class="faint"> · по желанию</span>}
        {note && <span class="ingredient-note">{note}</span>}
      </span>
      <span class="formula-grams num">{grams}</span>
      {percent !== undefined && <span class="formula-percent num">{percent}</span>}
    </>
  );
  const cls = `formula-row${onToggle ? ' is-checkable' : ''}${percent === undefined ? ' no-percent' : ''}${checked ? ' is-checked' : ''}`;
  return onToggle ? (
    <button type="button" class={cls} onClick={onToggle} aria-pressed={checked}>
      {content}
    </button>
  ) : (
    <div class={cls}>{content}</div>
  );
}
