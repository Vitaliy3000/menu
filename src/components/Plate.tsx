import { CATEGORIES } from '../lib/labels.ts';
import { href } from '../lib/router.tsx';
import type { Image, Recipe } from '../types/recipe.gen.ts';

export function imageSrc({ src }: Image): string {
  return /^https?:/.test(src) ? src : href(`/${src.replace(/^\//, '')}`);
}

/** Миниатюра рецепта: фото, если есть, иначе «тарелка» с иконкой категории. Без size размер задаёт CSS (--size). */
export function Plate({ recipe, size }: { recipe: Recipe; size?: number }) {
  const style = size ? { '--size': `${size}px` } : undefined;
  if (recipe.image) {
    return <img class="plate-img" src={imageSrc(recipe.image)} alt={recipe.image.alt} style={style} loading="lazy" />;
  }
  const { icon: Icon, tone } = CATEGORIES[recipe.category];
  return (
    <span class={`plate tone-${tone}`} style={style} aria-hidden="true">
      <Icon />
    </span>
  );
}
