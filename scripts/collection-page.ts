/** Страница подборки: её HTML-шаблон data/collections/<id>.html с подставленными данными. */
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { Collection } from '../src/types/collection.gen.ts';
import { DATA_DIRS } from './data-validation.ts';

const PLACEHOLDER = '/*DATA*/';

/** Путь страницы на сайте без base: «collections/<id>/». */
export const collectionPath = (id: string) => `collections/${id}/`;

export async function renderCollectionPage(root: string, collection: Collection): Promise<string> {
  const file = join(DATA_DIRS.collections, `${collection.id}.html`);
  const template = await readFile(join(root, file), 'utf8');
  if (!template.includes(PLACEHOLDER)) throw new Error(`${file}: нет места для данных ${PLACEHOLDER}`);
  // «</» внутри JSON закрыл бы <script> раньше времени.
  return template.replace(PLACEHOLDER, () => JSON.stringify(collection).replaceAll('</', '<\\/'));
}
