import { readFileSync, writeFileSync } from 'node:fs';
// GitHub Pages не умеет отдавать index.html для произвольного BrowserRouter URL.
// Копия оболочки в 404 сохраняет pathname; React открывает нужную страницу.
writeFileSync('dist/404.html', readFileSync('dist/index.html'));
writeFileSync('dist/.nojekyll', '');
