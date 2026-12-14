# Золото Кафы

## Первая публикация

1. Создайте на GitHub пустой репозиторий с основной веткой main, например zoloto-kafy. Для публикации на бесплатном тарифе выберите публичный репозиторий, если готовы открыть исходники и фото для всех.
2. Распакуйте архив. Через GitHub Desktop или Git загрузите содержимое папки в корень репозитория. Рядом с README.md должны быть dist, update.mjs, check.mjs и скрытая папка .github с файлом workflows/pages.yml. Сам ZIP загружать не нужно.
3. В репозитории откройте Settings → Pages → Build and deployment → Source и выберите GitHub Actions.
4. Откройте Actions → Zoloto Kafy Pages → Run workflow. Выберите main. Чтобы сразу показать сохранённые товары, снимите галочку обновления из Telegram. Нажмите Run workflow. Адрес появится в результате deploy и в Settings → Pages.

Пример адреса для обычного репозитория — https://USERNAME.github.io/zoloto-kafy/

## Обновления

Каждые 6 часов GitHub Actions проверяет публичную ленту Telegram. Изменения сохраняются в main и публикуются из dist. Для этого разрешите выполнение Actions и запись GITHUB_TOKEN в репозиторий. Защита ветки может блокировать запись. Персональный токен не нужен. При ошибке смотрите журнал Actions. Для повторной публикации сохранённых данных запустите workflow вручную без обновления.

Локально можно открыть dist/index.html. Команда node update.mjs обновляет каталог, node check.mjs проверяет файлы. Нужны Node.js 20+, curl. ВК подключён ссылкой. Снятые с продажи товары не удаляются автоматически. Импорт зависит от разметки открытого канала. Проверяйте цены и следите за размером архива видео.

[Документация GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)

