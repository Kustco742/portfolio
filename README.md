# Stepan Kudryash — Portfolio

Статический сайт-портфолио (HTML + CSS + JS, без сборки). Тёплая «кинематографичная» палитра снята с аватарки.

## Две версии
| Страница | Для кого | Контакты |
|---|---|---|
| `index.html` (`/`) | Reddit, X, YTJobs, прямые клиенты | Telegram DM, Telegram-канал, Upwork, YTJobs + переключатель EN / RU |
| `upwork.html` (`/upwork.html`, `/upwork/`) | ссылки в откликах и профиле Upwork | **только** кнопка на профиль Upwork (по правилам Upwork ToS) |

> ⚠️ `upwork.html` сгенерирован из `index.html`. Если меняешь вёрстку главной, не добавляй в `upwork.html` Telegram, почту или другие соцсети.

## Как добавить видео
Открой `js/videos.js`, скопируй любой объект и поменяй `id`, `format` (`"h"` = 16:9, `"v"` = 9:16), `duration`, `categories`, `title`, `desc`, `tags`.
Ролик сразу появится на обеих версиях сайта.

Категории для фильтров: `youtube`, `reels`, `commercial`, `cinematic`.

## Локальный просмотр
YouTube-плеер не работает, если открыть файл двойным кликом (`file://`), поэтому запускай локальный сервер:
```bash
cd stepan-portfolio
python3 -m http.server 8080
# открой http://localhost:8080 и http://localhost:8080/upwork.html
```

## Деплой на GitHub Pages
1. Создай репозиторий (например `portfolio`) и загрузи туда содержимое этой папки.
2. Settings → Pages → Source: `Deploy from a branch`, ветка `main`, папка `/ (root)`.
3. Свой домен: создай файл `CNAME` с доменом (например `stepankudryash.com`), а у регистратора добавь DNS-записи для GitHub Pages
   (`A` → 185.199.108.153 / .109.153 / .110.153 / .111.153, либо `CNAME` для `www` → `<username>.github.io`).
4. Включи `Enforce HTTPS`.
