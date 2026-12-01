# Каталог холодильной техники

Демонстрационная витрина на React, TypeScript и Vite. Вёрстка использует CSS Modules, Motion и Lucide. Состояние хранится в React Context.

```sh
npm ci
npm run dev
npm run build
npm run preview
```

Production-сборка находится в `dist/`.

- `src/products.json` содержит обезличенные данные. Цены, наличие и характеристики используются для демонстрации интерфейса.
- `loadProducts()` в `src/model.ts` загружает типизированный каталог.
- Списки избранного и корзина сохраняются в браузере. Оформление заказа и оплата не подключены.
- Иллюстрации техники хранятся локально. Фотографии моделей обработаны в ImageGen: маркировка удалена с сохранением ракурса, формы и отделки. Лицензия шрифта Manrope находится в `public/media/manrope-OFL.txt`.

## GitHub Pages

В репозитории откройте **Settings → Pages → Build and deployment** и выберите **GitHub Actions** в поле **Source**. Workflow `.github/workflows/pages.yml` собирает и публикует `dist/` после каждого пуша в `main`. Его также можно запустить из вкладки **Actions**.

Относительные пути сборки позволяют загружать JS, стили и изображения из подпапки проекта на GitHub Pages.
