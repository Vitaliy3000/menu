/**
 * Vite-плагин данных сайта:
 *  - при сборке валидирует data/ и падает с понятной ошибкой, если что-то не так;
 *  - в dev-режиме перепроверяет данные на лету и показывает ошибки в оверлее браузера;
 *  - после сборки кладёт index.html в папку каждого маршрута (recipes/<id>/, plans/<id>/, baking/<id>/),
 *    чтобы прямые ссылки на GitHub Pages отдавались с кодом 200 и правильными <title>/description,
 *    а 404.html ловит всё остальное;
 *  - публикует справочник кухни, подборки и схемы как обычные файлы (kitchen.json, collections/*.json, schemas/*.json),
 *    чтобы их можно было отдать LLM по ссылке при составлении техкарт;
 *  - собирает страницу каждой подборки (collections/<id>/) из её HTML-шаблона и данных.
 */
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join, relative, resolve } from 'node:path';
import type { Plugin, ResolvedConfig, ViteDevServer } from 'vite';
import { collectionPath, renderCollectionPage } from './collection-page.ts';
import { DATA_DIRS, formatIssue, KITCHEN_FILE, validateProject, type DataSet, type Issue } from './data-validation.ts';

export const SITE_NAME = 'Меню';
const SITE_DESCRIPTION = 'Рецепты, выпечка и техкарты дней готовки для двоих: КБЖУ, хранение, заморозка и закупки.';

/** Файлы данных, которые публикуются как есть: путь на сайте → путь в репозитории. */
async function publishedFiles(root: string): Promise<Map<string, string>> {
  const files = new Map([['kitchen.json', KITCHEN_FILE]]);
  for (const name of await readdir(join(root, 'schemas'))) {
    if (name.endsWith('.json')) files.set(`schemas/${name}`, `schemas/${name}`);
  }
  for (const name of await readdir(join(root, DATA_DIRS.collections))) {
    if (name.endsWith('.json')) files.set(`collections/${name}`, `${DATA_DIRS.collections}/${name}`);
  }
  return files;
}

/** Текст опубликованного файла: ссылка $schema — относительно его места на сайте, а не в репозитории. */
async function publishedText(root: string, target: string, source: string): Promise<string> {
  const text = await readFile(join(root, source), 'utf8');
  const up = '../'.repeat(target.split('/').length - 1);
  return text.replace(/("\$schema": ")(?:\.\.\/)+schemas\//, `$1${up}schemas/`);
}

interface PageMeta {
  /** Путь относительно base, без ведущего слэша: «recipes/borsch/». */
  path: string;
  title: string;
  description: string;
}

export function menuData(): Plugin {
  let config: ResolvedConfig;
  let data: DataSet | null = null;

  const errorsOf = (issues: Issue[]) => issues.filter((i) => i.severity === 'error');
  const overlayMessage = (errors: Issue[]) =>
    `Данные не прошли проверку (${errors.length}):\n\n${errors.map(formatIssue).join('\n')}`;

  return {
    name: 'menu-data',

    configResolved(resolved) {
      config = resolved;
    },

    async buildStart() {
      data = await validateProject(config.root);
      for (const warning of data.issues.filter((i) => i.severity === 'warning')) {
        config.logger.warn(formatIssue(warning));
      }
      const errors = errorsOf(data.issues);
      if (errors.length === 0) return;
      if (config.command === 'build') this.error(overlayMessage(errors));
      config.logger.error(overlayMessage(errors));
    },

    configureServer(server: ViteDevServer) {
      const watched = [resolve(config.root, 'data'), resolve(config.root, 'schemas')];
      server.watcher.add(watched);

      const sendErrors = () => {
        const errors = data ? errorsOf(data.issues) : [];
        if (errors.length === 0) return;
        server.ws.send({
          type: 'error',
          err: { message: overlayMessage(errors), stack: '', plugin: 'menu-data' },
        });
      };

      let run = 0;
      const revalidate = async (file: string) => {
        if (!watched.some((dir) => !relative(dir, file).startsWith('..'))) return;
        // Несколько изменений подряд запускают проверки параллельно — применяем только последнюю.
        const current = ++run;
        const result = await validateProject(config.root);
        if (current !== run) return;
        data = result;
        const errors = errorsOf(data.issues);
        if (errors.length > 0) config.logger.error(overlayMessage(errors), { timestamp: true });
        else config.logger.info('✓ данные валидны', { timestamp: true });
        // Даём HMR перезагрузить страницу, затем показываем оверлей поверх.
        setTimeout(sendErrors, 300);
      };

      // В dev отдаём те же файлы и страницы подборок, что попадут в сборку.
      server.middlewares.use(async (req, res, next) => {
        const path = decodeURIComponent((req.url ?? '').split('?')[0]!).replace(config.base, '');
        const collection = data?.collections.find((c) => path.replace(/index\.html$/, '') === collectionPath(c.id));
        if (collection) {
          res.setHeader('Content-Type', 'text/html; charset=utf-8');
          res.end(await renderCollectionPage(config.root, collection));
          return;
        }
        const source = (await publishedFiles(config.root)).get(path);
        if (!source) return next();
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.end(await publishedText(config.root, path, source));
      });

      server.watcher.on('change', revalidate);
      server.watcher.on('add', revalidate);
      server.watcher.on('unlink', revalidate);
      server.ws.on('connection', sendErrors);
    },

    async writeBundle(options) {
      if (!data) return;
      const outDir = options.dir ?? resolve(config.root, config.build.outDir);
      const template = await readFile(join(outDir, 'index.html'), 'utf8');

      const pages: PageMeta[] = [
        { path: 'plans/', title: 'Техкарты', description: 'Техкарты дней готовки: что купить, чем готовить, что делать по минутам и как разложить по контейнерам.' },
        { path: 'kitchen/', title: 'Кухня', description: 'Справочник для техкарт: кто что не ест, правила, продукты и марки, оборудование, хранение, излишки.' },
        { path: 'baking/', title: 'Выпечка', description: 'Хлеб, пицца, сдоба и закваска: формулы в пекарских процентах, режимы, заметки с пробных выпечек.' },
        { path: 'collections/', title: 'Подборки', description: 'Проверенные меню на месяц для двоих с магазинами и заказами. Перед готовкой их подгоняют под акции и запасы.' },
        { path: 'foods/', title: 'Продукты и блюда', description: 'Как продукты и блюда переносят заморозку и микроволновку: оценки 0–100, вкус и аромат, что теряется и как восстановить.' },
        ...data.recipes.map((r) => ({ path: `recipes/${r.id}/`, title: r.title, description: r.description })),
        ...data.plans.map((p) => ({ path: `plans/${p.id}/`, title: p.title, description: p.summary })),
        ...data.bakes.map((b) => ({ path: `baking/${b.id}/`, title: b.title, description: b.description })),
      ];

      await Promise.all(
        pages.map(async (page) => {
          const file = join(outDir, page.path, 'index.html');
          await mkdir(dirname(file), { recursive: true });
          await writeFile(file, withMeta(template, page.title, page.description));
        }),
      );
      await writeFile(join(outDir, '404.html'), withMeta(template, 'Страница не найдена', SITE_DESCRIPTION));
      await Promise.all(
        data.collections.map(async (c) => {
          const file = join(outDir, collectionPath(c.id), 'index.html');
          await mkdir(dirname(file), { recursive: true });
          await writeFile(file, await renderCollectionPage(config.root, c));
        }),
      );

      const files = await publishedFiles(config.root);
      for (const [target, source] of files) {
        await mkdir(dirname(join(outDir, target)), { recursive: true });
        await writeFile(join(outDir, target), await publishedText(config.root, target, source));
      }
      config.logger.info(
        `menu-data: ${pages.length} страниц + 404.html, подборок: ${data.collections.length}, файлы: ${[...files.keys()].join(', ')}`,
      );
    },
  };
}

function withMeta(html: string, title: string, description: string): string {
  const fullTitle = escapeHtml(`${title} — ${SITE_NAME}`);
  const desc = escapeHtml(description);
  return html
    .replace(/<title>[^<]*<\/title>/, `<title>${fullTitle}</title>`)
    .replace(/(<meta name="description" content=")[^"]*(")/, `$1${desc}$2`)
    .replace(/(<meta property="og:title" content=")[^"]*(")/, `$1${fullTitle}$2`)
    .replace(/(<meta property="og:description" content=")[^"]*(")/, `$1${desc}$2`);
}

function escapeHtml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
