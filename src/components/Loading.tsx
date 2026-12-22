import { useEffect, useState } from 'preact/hooks';

/** Данные отдельного чанка: [null, false] — грузятся, [null, true] — не загрузились. */
export function useLoaded<T>(load: () => Promise<T>): [T | null, boolean] {
  const [data, setData] = useState<T | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => void load().then(setData, () => setFailed(true)), []);
  return [data, failed];
}

/** Пока чанк грузится — строка о загрузке, если упал — повтор. Повтор перезагружает страницу: упавший import() браузер запоминает. */
export function Loading({ failed, text }: { failed: boolean; text: string }) {
  if (!failed) return <p class="muted">{text}</p>;
  return (
    <div class="empty">
      <p>Не удалось загрузить. Проверьте интернет и попробуйте ещё раз.</p>
      <button class="btn btn-dark" type="button" onClick={() => window.location.reload()}>
        Повторить
      </button>
    </div>
  );
}
