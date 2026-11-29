# LR7 - existing project in WSL

Working directory: `/home/uawei_d/Web-insuline-front/Web-Insulin-calculation-frontend`.
Branch: `adaptability`. No commits or pushes made by the assistant.
The existing Redux store, generated API client, registration, likes, deletion and media are preserved.
Backup before changes: `.lab7-backup-20261129-234150.tar.gz` (ignored by Git).

## Local backend and HTTPS
Backend remains in `/home/uawei_d/insuline-calculation/Web-Insulin-calculation` on branch cookies; no source changes.
In the backend terminal: `source ~/.nvm/nvm.sh; nvm use 24; export COOKIE_SECURE=true; docker compose up -d; npm run start:dev`.
In this frontend directory: `source ~/.nvm/nvm.sh; nvm use 24; npm ci; npm run build:local; npm run certs; npm run start:https`.
Run certs only the first time. Address: https://localhost:8443/services .
Public CA: .cert/ca.crt . Private keys must stay local.
For a physical phone with WSL NAT, Windows must forward TCP 8443 to the WSL IPv4 and allow this port on the private network. The certificate must include the Windows Wi-Fi IPv4. No firewall or port-forwarding changes have been made automatically.

## Pages
`npm run build:pages` creates the mock-only bundle with repository base URL.
`npm run preview -- --base=/Web-Insulin-calculation-frontend/` previews it locally.
Settings -> Pages -> Source: GitHub Actions. Workflow: Insulin Pages, push to adaptability.
Publication is performed by the owner. This implementation uses the previous lab mock cards and API client; it never contacts API in Pages mode.
After checking Pages run `npm run build:local` again before starting HTTPS for the real backend.

## Layout and tests
Cards are 300px wide; gap 20px; breakpoints 652px and 972px give 1/2/3 columns. Four existing pages adapt to screen width.
Filter lives in Redux RAM and survives navigation. No localStorage persistence.
`node scripts/lab7-check.mjs` checks the running local HTTPS application in Chromium without modifying database records.

## Changed files
package.json/package-lock.json: build commands and PWA/test dependencies.
vite.config.ts, .env.pages, .env.local-api, src/main.tsx, index.html: deployment base, manifest, worker registration.
src/store/sensitivityStore.ts: explicit mock mode; real API errors do not silently show mock.
src/MobileApp.css: responsive layout of existing screens.
src/modules/servicesApi.ts and src/components/ServiceImage.tsx: static media base and same-origin S3 routes.
src/AppLayout.tsx and src/components/InstallInsulin.tsx: installation button.
src/pages/AuthPage.tsx: no API login in Pages mock mode.
src/pages/ServicesPage.tsx: mock source label.
scripts/, public/icons/, docs/insulin-deployment.* and .github/workflows/insulin-pages.yml: HTTPS, certificates, diagram and publication.
.gitignore: backups, certificates and local logs excluded.

## Verified in this WSL directory
23 local checks passed against the real backend; Pages prefix, manifest, images, worker, offline reload/navigation and absence of API requests also passed. The live server uses build:local. The original backend working tree was not changed.

## Видео и фотографии

В public/media и обоих бакетах MinIO остались только четыре новых MP4. Имена содержат SHA256; каталог: scripts/media-catalog.json.
Прежние фотографии восстановлены. В БД изменены только video_url у 12 записей.
Старые ролики удалены из рабочей папки, сборки и локальных медиакопий; история Git не переписывалась.
PWA удаляет два прежних видеокеша и кеширует все четыре новых ролика для офлайна.
Доступ MinIO остался закрытым. При 403 компонент показывает тот же новый ролик из статики.

Проверки: npm run build:pages; npm run build:local; node scripts/verify-demo-media.cjs; node scripts/lab7-media-check.mjs.
Последняя проверка использует уже работающий HTTPS-сервер и одноразовый профиль Chromium с разрешённым учебным TLS-сертификатом; настройки доверия ОС не изменяются.
