# GitHub Academy за $1

Статический SaaS-проект для GitHub Pages: интерактивный мини-сервис, который помогает новичкам и junior-разработчикам понять GitHub за один вечер.

## Что внутри

- premium landing page в стиле GitHub/SaaS
- frontend-макет оплаты за `$1`
- доступ и прогресс через `LocalStorage`
- личный кабинет с roadmap обучения
- интерактивные уроки по GitHub
- mini-check, code lab и quiz внутри уроков
- repo simulator внутри уроков
- автосохраняемые заметки по урокам
- экспорт прогресса в JSON
- badge `GitHub Starter`
- certificate preview
- адаптивный интерфейс для desktop и mobile

## Технологии

- HTML5
- CSS3
- Vanilla JavaScript
- LocalStorage
- static JSON

## Структура

```text
/
├── index.html
├── style.css
├── script.js
├── README.md
├── data/
│   └── lessons.json
└── assets/
```

## Локальный запуск

Открой проект через любой статический сервер, например:

```bash
python -m http.server 4173
```

После этого сайт будет доступен на `http://127.0.0.1:4173`.

## Деплой на GitHub Pages

1. Создай новый репозиторий на GitHub.
2. Загрузи все файлы проекта в корень репозитория.
3. Открой `Settings` -> `Pages`.
4. В `Build and deployment` выбери `Deploy from a branch`.
5. Укажи ветку `main` и папку `/root`.
6. Сохрани настройки и дождись публикации.

## Идея продукта

Проект задуман как portfolio-ready demo современного обучающего веб-сервиса, который выглядит как настоящий SaaS и полностью работает без backend.
