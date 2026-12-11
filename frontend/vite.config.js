import { defineConfig } from 'vite';
import handlebars from 'vite-plugin-handlebars';
import { relative, resolve } from 'node:path';
import { existsSync, readdirSync } from 'node:fs';

const pagesDirectory = resolve(import.meta.dirname, 'src/pages');

function findPages(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const fullPath = resolve(directory, entry.name);
    if (entry.isDirectory()) return findPages(fullPath);
    return entry.name.endsWith('.html') ? [fullPath] : [];
  });
}

const pageInputs = Object.fromEntries(
  findPages(pagesDirectory).map((pagePath) => {
    const entryName = relative(pagesDirectory, pagePath)
      .replace(/\.html$/, '')
      .replace(/\\/g, '/');
    return [entryName, pagePath];
  }),
);
const knownPages = new Set(findPages(pagesDirectory));

function cleanPageRoutes() {
  return {
    name: 'solvexta-clean-page-routes',
    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        const requestUrl = request.url || '/';
        const queryIndex = requestUrl.indexOf('?');
        const pathname = queryIndex < 0 ? requestUrl : requestUrl.slice(0, queryIndex);
        const query = queryIndex < 0 ? '' : requestUrl.slice(queryIndex);
        if (pathname.startsWith('/src/') || pathname.startsWith('/@') || pathname.startsWith('/assets/') || pathname.startsWith('/images/')) {
          return next();
        }

        const relativePage = pathname === '/'
          ? 'index.html'
          : pathname.endsWith('/')
            ? `${pathname.slice(1)}index.html`
            : pathname.slice(1).endsWith('.html')
              ? pathname.slice(1)
              : `${pathname.slice(1)}.html`;
        const pagePath = resolve(pagesDirectory, relativePage);
        if (!knownPages.has(pagePath) || !existsSync(pagePath)) return next();
        request.url = `/src/pages/${relativePage}${query}`;
        return next();
      });
    },
  };
}

export default defineConfig({
  server: { fs: { allow: ['..'] } },
  plugins: [
    cleanPageRoutes(),
    handlebars({ partialDirectory: resolve(import.meta.dirname, 'src/partials') }),
  ],
  build: {
    outDir: 'dist',
    rollupOptions: { input: pageInputs },
  },
});
