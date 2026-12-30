# saintsavitar — портфолио

Статичный сайт-портфолио для видеомонтажёра и моушн-дизайнера (чистый HTML/CSS/JS, без сборки).

## как добавить новый ролик

1. Положи исходный `.mp4` в `Z:\sav\сайт порфтолио\16 на 9\` или `Z:\sav\сайт порфтолио\9 на 16\`.
2. Добавь запись в массив `jobs` в [tools/encode.mjs](tools/encode.mjs) и запусти:
   ```bash
   node tools/encode.mjs
   ```
   Скрипт перекодирует видео в H.264 + AAC с `+faststart` и сгенерирует webp-постер в `media/posters/`. Каждый файл должен быть меньше 95 MB (лимит GitHub Pages без LFS).
3. Добавь объект ролика в [assets/js/works.js](assets/js/works.js) (`featured`, `horizontal` или `vertical`).

## локальный запуск

Нужен сервер с поддержкой HTTP Range-запросов (чтобы работала перемотка видео):

```bash
npx --yes serve -l 5173 .
```

Открыть `http://localhost:5173`.

## деплой на github pages

Залей все файлы из этой папки в репозиторий, подключённый к домену `saintsavitar.su` (файлы `CNAME` и `.nojekyll` уже лежат в корне). Git LFS использовать **нельзя** — GitHub Pages не отдаёт файлы из LFS.

## как починить https на saintsavitar.su

DNS-записи домена уже настроены верно (`A` на `185.199.108–111.153`, `www` CNAME на `saintsavitar.github.io`, блокирующих `CAA`-записей нет). Ошибка «не поддерживает защищённое подключение» возникает, потому что не выпущен сертификат или не включён редирект на HTTPS в GitHub Pages.

1. Открой репозиторий на GitHub → **Settings → Pages**.
2. В поле **Custom domain** удали `saintsavitar.su` и нажми **Save**.
3. Снова введи `saintsavitar.su` и нажми **Save**.
4. Дождись сообщения **DNS check successful** и выпуска сертификата (обычно от пары минут до 24 часов).
5. Включи галочку **Enforce HTTPS**.
