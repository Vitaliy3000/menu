/* Сгенерировано из schemas/collection.schema.json — не редактировать вручную. Обновить: npm run types */

/**
 * id человека из people — ключ в разбивках по людям.
 *
 * This interface was referenced by `Collection`'s JSON-Schema
 * via the `definition` "PersonId".
 */
export type PersonId = string;

/**
 * Подборка — проверенное меню на несколько недель для всех приёмов пищи: блюда, порции под КБЖУ каждого человека, магазины и заказы, шаги на каждый день. Цены обычные, без акций, запасы дома не учтены: перед готовкой подборку дотюнивают под акции и запасы и делают из неё техкарту на конкретное время. Самостоятельная сущность: ни на что не ссылается. Страница подборки — свой HTML-шаблон data/collections/<id>.html, в который при сборке подставляются эти данные.
 */
export interface Collection {
  /**
   * Путь к схеме для подсказок в редакторе. На сайт не влияет.
   */
  $schema?: string;
  /**
   * Уникальный идентификатор и часть URL. Совпадает с именем файла без .json и с именем шаблона страницы <id>.html.
   */
  id: string;
  /**
   * Название подборки: месяц, под который её считали, и откуда продукты.
   */
  title: string;
  /**
   * Что за меню и в чём его логика. 1–2 предложения.
   */
  summary: string;
  /**
   * Для кого и на какой срок: «Виталий и Света, все приёмы пищи, 28 дней пн–вс».
   */
  audience: string;
  /**
   * Первый день, на даты которого посчитана подборка (понедельник). При подготовке техкарты на другое время даты сдвигаются.
   */
  start: string;
  /**
   * Кто ест. Их id — ключи во всех разбивках по людям.
   *
   * @minItems 1
   */
  people: [Person, ...Person[]];
  /**
   * Цели КБЖУ каждого в среднем за неделю.
   */
  targets: {
    [k: string]: Targets;
  };
  budget: Budget;
  time: Time;
  orders: {
    /**
     * Заказы один раз на всю подборку: мясо, рыба, витамины, протеин.
     */
    month: Order[];
    /**
     * Еженедельные закупки по порядку недель.
     */
    weekly: Order[];
  };
  /**
   * Что сделать до первого дня: разбор заказов, заморозка, первые обеды.
   */
  beforeStart: string[];
  /**
   * Дни по порядку.
   *
   * @minItems 1
   */
  days: [Day, ...Day[]];
  /**
   * КБЖУ каждого в среднем за день по неделям.
   */
  weeks: {
    [k: string]: Week[];
  };
  /**
   * Витамины и минералы: процент нормы в худшую неделю.
   */
  micros: {
    [k: string]: Micro[];
  };
  /**
   * Сколько раз за подборку повторяется каждый гарнир в обедах и ужинах.
   */
  sides: Side[];
  /**
   * Одноразовые контейнеры под обеды за всю подборку.
   */
  containers: {
    [k: string]: Container[];
  };
}
/**
 * This interface was referenced by `Collection`'s JSON-Schema
 * via the `definition` "Person".
 */
export interface Person {
  /**
   * Как в справочнике кухни: «vitaly».
   */
  id: string;
  name: string;
}
/**
 * This interface was referenced by `Collection`'s JSON-Schema
 * via the `definition` "Targets".
 */
export interface Targets {
  kcal: Range;
  protein: Range1;
  fatPct: Range2;
  satFatPct: Range3;
  carbsPct: Range4;
  saltG: Range5;
}
/**
 * Калории в день.
 */
export interface Range {
  min?: number;
  max?: number;
}
/**
 * Белок, г в день.
 */
export interface Range1 {
  min?: number;
  max?: number;
}
/**
 * Жиры, % калорий.
 */
export interface Range2 {
  min?: number;
  max?: number;
}
/**
 * Насыщенные жиры, % калорий.
 */
export interface Range3 {
  min?: number;
  max?: number;
}
/**
 * Углеводы, % калорий.
 */
export interface Range4 {
  min?: number;
  max?: number;
}
/**
 * Соль, г в день.
 */
export interface Range5 {
  min?: number;
  max?: number;
}
/**
 * This interface was referenced by `Collection`'s JSON-Schema
 * via the `definition` "Budget".
 */
export interface Budget {
  /**
   * Бюджет на всю подборку, €.
   */
  limit: number;
  /**
   * Стоимость по расходу: цена за кг × сколько съедено. Сумма byShop.
   */
  used: number;
  /**
   * К оплате целыми упаковками — сумма всех заказов. Разница с used остаётся запасом.
   */
  pay: number;
  /**
   * Стоимость по расходу по магазинам.
   */
  byShop: {
    shop: string;
    euro: number;
  }[];
}
/**
 * This interface was referenced by `Collection`'s JSON-Schema
 * via the `definition` "Time".
 */
export interface Time {
  /**
   * Предел времени рук на всю подборку, ч.
   */
  limitHours: number;
  /**
   * Время рук по видам работ за всю подборку.
   */
  tasks: {
    task: string;
    minutes: number;
  }[];
}
/**
 * This interface was referenced by `Collection`'s JSON-Schema
 * via the `definition` "Order".
 */
export interface Order {
  shop: string;
  /**
   * Когда должен прийти: «к 29 января», «1 февраля, 17–22 ч».
   */
  when: string;
  /**
   * @minItems 1
   */
  lines: [OrderLine, ...OrderLine[]];
}
/**
 * This interface was referenced by `Collection`'s JSON-Schema
 * via the `definition` "OrderLine".
 */
export interface OrderLine {
  /**
   * Название, как в магазине.
   */
  product: string;
  /**
   * Упаковка, как в магазине: «450 g», «ca. 345 g».
   */
  size: string;
  packs: number;
  /**
   * packs × цена упаковки без акций, €.
   */
  cost: number;
  /**
   * Код товара в магазине: webshopId AH, slug The Butchery.
   */
  ref: string;
}
/**
 * This interface was referenced by `Collection`'s JSON-Schema
 * via the `definition` "Day".
 */
export interface Day {
  /**
   * Номер дня с 1.
   */
  day: number;
  date: string;
  weekday: 'пн' | 'вт' | 'ср' | 'чт' | 'пт' | 'сб' | 'вс';
  breakfast: Meal;
  lunch: Meal;
  dinner: Meal;
  /**
   * Перекусы каждого по времени дня.
   */
  snacks: {
    [k: string]: {
      /**
       * Когда: «Перекус после завтрака», «Вечером дома».
       */
      slot: string;
      items: Portion[];
    }[];
  };
  /**
   * Витамины в этот день, с завтраком.
   */
  pills: {
    [k: string]: {
      name: string;
      dose: string;
    }[];
  };
  /**
   * Итог дня у каждого.
   */
  totals: {
    [k: string]: {
      kcal: number;
      /**
       * г
       */
      protein: number;
      /**
       * г
       */
      fiber: number;
      /**
       * Норма клетчатки на калории этого дня, г.
       */
      fiberNorm: number;
    };
  };
  /**
   * Что сделать вечером на следующие дни: заказы, обеды, разморозка.
   */
  evening: string[];
}
/**
 * This interface was referenced by `Collection`'s JSON-Schema
 * via the `definition` "Meal".
 */
export interface Meal {
  /**
   * Код блюда в модели подборки; одинаковые блюда в разные дни — один код.
   */
  dish: string;
  name: string;
  /**
   * Главный белок ужина — цвет дня в календаре. У завтраков и обедов нет.
   */
  kind?: 'fish' | 'beef' | 'pork' | 'poultry' | 'lamb';
  /**
   * Как довести: разогрев обеда, шаги ужина с граммами и посудой. У завтраков пусто.
   */
  steps: string[];
  /**
   * Что в тарелке у каждого, граммы.
   */
  portions: {
    [k: string]: Portion[];
  };
}
/**
 * This interface was referenced by `Collection`'s JSON-Schema
 * via the `definition` "Portion".
 */
export interface Portion {
  /**
   * Продукт так, как его узнают: «гауда», «бурый рис (готовый)».
   */
  food: string;
  grams: number;
}
/**
 * This interface was referenced by `Collection`'s JSON-Schema
 * via the `definition` "Week".
 */
export interface Week {
  kcal: number;
  /**
   * г
   */
  protein: number;
  /**
   * % калорий
   */
  fatPct: number;
  /**
   * % калорий
   */
  satFatPct: number;
  /**
   * % калорий
   */
  carbsPct: number;
  saltG: number;
  fiberG: number;
}
/**
 * This interface was referenced by `Collection`'s JSON-Schema
 * via the `definition` "Micro".
 */
export interface Micro {
  name: string;
  /**
   * % нормы вместе с витаминами в худшую неделю.
   */
  withPills: number;
  /**
   * % нормы только из еды в ту же неделю.
   */
  fromFood: number;
}
/**
 * This interface was referenced by `Collection`'s JSON-Schema
 * via the `definition` "Side".
 */
export interface Side {
  side: string;
  meals: number;
}
/**
 * This interface was referenced by `Collection`'s JSON-Schema
 * via the `definition` "Container".
 */
export interface Container {
  name: string;
  count: number;
}
/**
 * Допустимый диапазон; без min или max — граница только с одной стороны.
 *
 * This interface was referenced by `Collection`'s JSON-Schema
 * via the `definition` "Range".
 */
export interface Range6 {
  min?: number;
  max?: number;
}
