import type { Source } from '../types/recipe.gen.ts';

export function SourceLink({ source: s }: { source: Source }) {
  if (!s.url) return <>{s.name}</>;
  return (
    <a href={s.url} target="_blank" rel="noreferrer">
      {s.name}
    </a>
  );
}
