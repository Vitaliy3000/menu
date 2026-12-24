import type { Variation } from '../types/bake.gen.ts';

export function VariationList({ items }: { items: Variation[] }) {
  return (
    <ul class="variation-list">
      {items.map((v) => (
        <li key={v.name} class="card variation">
          <p class="variation-name">{v.name}</p>
          {v.text && <p class="muted">{v.text}</p>}
        </li>
      ))}
    </ul>
  );
}
