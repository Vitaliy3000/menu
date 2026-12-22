/** Подписи и иконки для значений enum из схем. */
import {
  Archive,
  CakeSlice,
  ChefHat,
  CircleCheck,
  CircleX,
  Coffee,
  Cookie,
  CookingPot,
  Croissant,
  CupSoda,
  Drumstick,
  EggFried,
  Flame,
  Microwave,
  NotebookPen,
  Package,
  Pizza,
  Refrigerator,
  Salad,
  Sandwich,
  ScrollText,
  Snowflake,
  Soup,
  Sprout,
  Utensils,
  Wheat,
  Wind,
  Wrench,
  type LucideIcon,
} from 'lucide-preact';
import type { Diet, Difficulty, RecipeCategory, ReheatMethod } from '../types/recipe.gen.ts';
import type { EquipmentKind, MealSlot, PlanIngredient, ShopSection, StorageKind } from '../types/cook-plan.gen.ts';
import type { Attempt, BakeKind } from '../types/bake.gen.ts';
import { typograph } from './format.ts';

export interface CategoryMeta {
  label: string;
  /** Множественное число для заголовков фильтра. */
  plural: string;
  icon: LucideIcon;
  /** Имя цветовой темы, см. --plate-* в tokens.css */
  tone: 'tomato' | 'saffron' | 'herb' | 'butter' | 'wheat' | 'plum' | 'crust' | 'olive' | 'sky';
}

export const CATEGORIES: Record<RecipeCategory, CategoryMeta> = {
  breakfast: { label: 'Завтрак', plural: 'Завтраки', icon: EggFried, tone: 'butter' },
  soup: { label: 'Суп', plural: 'Супы', icon: Soup, tone: 'saffron' },
  salad: { label: 'Салат', plural: 'Салаты', icon: Salad, tone: 'herb' },
  main: { label: 'Основное', plural: 'Основные блюда', icon: Drumstick, tone: 'tomato' },
  side: { label: 'Гарнир', plural: 'Гарниры', icon: Wheat, tone: 'olive' },
  pasta: { label: 'Паста', plural: 'Паста', icon: Utensils, tone: 'wheat' },
  baking: { label: 'Сладкая выпечка', plural: 'Сладкая выпечка', icon: Croissant, tone: 'crust' },
  dessert: { label: 'Десерт', plural: 'Десерты', icon: CakeSlice, tone: 'plum' },
  snack: { label: 'Закуска', plural: 'Закуски', icon: Cookie, tone: 'crust' },
  sauce: { label: 'Соус', plural: 'Соусы', icon: CookingPot, tone: 'tomato' },
  drink: { label: 'Напиток', plural: 'Напитки', icon: CupSoda, tone: 'sky' },
};

export const CATEGORY_ORDER: RecipeCategory[] = [
  'breakfast', 'soup', 'salad', 'main', 'pasta', 'side', 'baking', 'dessert', 'snack', 'sauce', 'drink',
];

export const DIETS: Record<Diet, string> = {
  vegetarian: 'Вегетарианское',
  vegan: 'Веганское',
  pescatarian: 'Пескетарианское',
  'gluten-free': 'Без глютена',
  'dairy-free': 'Без молочного',
};

export const DIFFICULTY: Record<Difficulty, string> = {
  easy: 'Просто',
  medium: 'Средне',
  hard: 'Сложно',
};

export const REHEAT: Record<ReheatMethod['method'], { label: string; icon: LucideIcon }> = {
  stovetop: { label: 'На плите', icon: Flame },
  microwave: { label: 'В микроволновке', icon: Microwave },
  oven: { label: 'В духовке', icon: ChefHat },
  airfryer: { label: 'В аэрогриле', icon: Wind },
  steam: { label: 'На пару', icon: Coffee },
};

export const STORAGE: Record<StorageKind, { label: string; icon: LucideIcon }> = {
  fridge: { label: 'Холодильник', icon: Refrigerator },
  freezer: { label: 'Морозилка', icon: Snowflake },
  pantry: { label: 'Шкаф', icon: Archive },
  serve: { label: 'Сразу к столу', icon: Utensils },
};

export const MEALS: Record<MealSlot, string> = {
  breakfast: 'Завтрак',
  morning: 'Перекус утром',
  lunch: 'Обед',
  afternoon: 'Перекус днём',
  dinner: 'Ужин',
  evening: 'Перекус вечером',
};

export const SHOP_SECTIONS: Record<ShopSection, string> = {
  produce: 'Овощи, фрукты, зелень',
  meat: 'Мясо и птица',
  fish: 'Рыба',
  dairy: 'Молочное и яйца',
  bakery: 'Хлеб',
  grocery: 'Бакалея и консервы',
  frozen: 'Замороженные продукты',
  spices: 'Специи',
  other: 'Прочее',
};

export const SHOP_SECTION_ORDER: ShopSection[] = [
  'produce', 'meat', 'fish', 'dairy', 'bakery', 'grocery', 'frozen', 'spices', 'other',
];

export const PURCHASE_ORDER: PlanIngredient['purchase'][] = [1, 2];

export const PURCHASES: Record<PlanIngredient['purchase'], { label: string; hint: string; done: string }> = {
  1: {
    label: '1-я закупка',
    hint: typograph('К дню готовки: всё для блюд в заморозку. Количества — уже под объёмы этой техкарты. Отмечайте, что купили и выставили на стол.'),
    done: 'Всё собрано — можно начинать.',
  },
  2: {
    label: '2-я закупка',
    hint: typograph('Перед первым днём рациона: завтраки, перекусы и свежее к подаче — на все дни.'),
    done: 'Всё собрано.',
  },
};

export const EQUIPMENT_KINDS: Record<EquipmentKind, { label: string; icon: LucideIcon }> = {
  oven: { label: 'Духовка', icon: ChefHat },
  hob: { label: 'Плита', icon: Flame },
  appliance: { label: 'Техника', icon: Wrench },
  cookware: { label: 'Посуда', icon: CookingPot },
  tool: { label: 'Инструменты', icon: Utensils },
  container: { label: 'Тара', icon: Package },
  consumable: { label: 'Расходники', icon: ScrollText },
};

export const EQUIPMENT_ORDER: EquipmentKind[] = ['oven', 'hob', 'appliance', 'cookware', 'tool', 'container', 'consumable'];

/** Цвета блюд в техкарте: назначаются по порядку в dishes. */
export const DISH_TONES = ['tomato', 'herb', 'saffron', 'plum', 'sky', 'olive', 'crust', 'butter'] as const;

/** Группы каталога выпечки — в этом порядке. */
export const BAKE_KINDS: Record<BakeKind, CategoryMeta> = {
  pan: { label: 'Формовой хлеб', plural: 'Формовой хлеб', icon: Sandwich, tone: 'wheat' },
  hearth: { label: 'Подовый хлеб', plural: 'Подовый хлеб', icon: Wheat, tone: 'crust' },
  pizza: { label: 'Пицца', plural: 'Пицца', icon: Pizza, tone: 'tomato' },
  sweet: { label: 'Сдоба', plural: 'Сдоба', icon: Croissant, tone: 'butter' },
  starter: { label: 'Закваска', plural: 'Закваски', icon: Sprout, tone: 'olive' },
};

export const BAKE_KIND_ORDER: BakeKind[] = ['pan', 'hearth', 'pizza', 'sweet', 'starter'];

/** lastLabel — на карточке каталога: это исход последней пробы, а не оценка рецептуры. */
export const ATTEMPT_OUTCOMES: Record<Attempt['outcome'], { label: string; lastLabel: string; badge: string; icon: LucideIcon }> = {
  ok: { label: 'Получилось', lastLabel: 'В прошлый раз получилось', badge: 'badge-done', icon: CircleCheck },
  issues: { label: 'Есть замечания', lastLabel: 'В прошлый раз — замечания', badge: 'badge-warn', icon: NotebookPen },
  failed: { label: 'Не получилось', lastLabel: 'В прошлый раз не вышло', badge: 'badge-accent', icon: CircleX },
};
