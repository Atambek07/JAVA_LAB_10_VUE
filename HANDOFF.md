# HANDOFF — переделка ЛР 8–10 на Vue 3 (состояние на 2026-12-12)

Пользователь переделывает ЛР 8, 9, 10 с фронтендом на Vue 3 вместо Thymeleaf + HTMX (доп. баллы, стек советовал преподаватель). Старые папки `LibraryProject_Lab8..10` и репозитории `JAVA_LAB_8..10` не трогаются. Правила курса — `../../AGENT.md` (папка `01_Java_Course`).

## Правила пользователя (обязательно)

- Коммит **и пуш** после каждого шага; Conventional Commits по-русски; **без** атрибуции Claude.
- Каждый экран — через скиллы `unslop` и `apple-design`; токены — `frontend/src/styles/main.css`.
- Пользователь учит Vue: решения объяснять в документации простыми словами.
- Документация лабы — **по отдельному файлу на тему** со схемами mermaid (образец — `JAVA_LAB_9_VUE/docs/lab9-vue/`): 00 оглавление, 01 запуск, 02 архитектура, по файлу на задание, контрольные вопросы, как объяснить. Схемы проверять парсером mermaid (скрипт — ниже).
- Демо-учётки и данные — личная папка `docs/local/` (в `.gitignore`, в git **никогда**).
- `.env` (права 600) не коммитить и не читать/показывать значения; в ЛР 10 Vue его ещё **нет** — перед запуском Docker спросить пользователя (в ЛР 9 он выбрал «скопировать из обычной ЛР и сдвинуть порты»).
- Перед удалением файлов хук GateGuard требует нумерованный список: 1) что удаляется, 2) откат одной строкой, 3) дословная инструкция пользователя.

## Что сделано

### ЛР 8 (Vue) — готово
`../../LibraryProject_Lab8_Vue/library`, репозиторий `Atambek07/JAVA_LAB_8_VUE`, последний коммит `a503ae9`, всё запушено.
- Бэкенд ЛР 8 без Thymeleaf; STOMP по JWT (`config/StompJwtAuthenticationInterceptor`, `WebSocketConfig` с `@Order(HIGHEST_PRECEDENCE + 99)`, бин `csrfChannelInterceptor`); `LoanResponse` + `title`, `readerName`; `GET /api/books/catalog` (поиск по части названия/автора; `/search` ЛР 5 не тронут).
- Фронтенд `frontend/` (Vue 3.5, Router 5, Pinia 4, stompjs 7, Vite 8, шрифты Unbounded + Golos Text), дизайн-проход unslop + apple-design.
- Тесты: **254** бэкенд + **7** фронтенд, зелёные.
- Документы: `docs/lab8-vue/00…13_*.md`, `VUE_GUIDE.md`, `LAB9_AGENT_HANDOFF.md`; README обновлён.
- Запуск здесь: БД `docker start library-lab8vue-db` (порт 6792), `DB_PORT=6792 DB_PASSWORD=secret mvn spring-boot:run`, `cd frontend && npm run dev` (:5173).

### ЛР 9 (Vue) — готово
`../../LibraryProject_Lab9_Vue/library`, репозиторий `Atambek07/JAVA_LAB_9_VUE`, последний коммит `70dc966`, всё запушено.
- Основа — бэкенд обычной ЛР 9 + все Vue-изменения ЛР 8; `AppProperties.Web(List<String> allowedOrigins)` (`APP_WEB_ALLOWED_ORIGINS`, `@NotEmpty`).
- Контейнер `web`: `frontend/Dockerfile` (node:24-alpine → nginxinc/nginx-unprivileged:1.29-alpine, 54,5 МБ), `frontend/nginx.conf` (SPA fallback, прокси `/api`, `/ws`, `listen [::]:8080`), сервис `web` в `compose.yaml` (healthcheck `http://127.0.0.1:8080/`), проект `library-lab9-vue`.
- Тесты: **305** + 7, зелёные. В `WebSocketIntegrationTest` разрешённый origin задан через `@DynamicPropertySource` (иначе локальный `.env` ломает тест).
- Стек сейчас запущен в Docker: интерфейс :8091, API :8092, Prometheus :9097, Grafana :3007 (порты сдвинуты в `.env`, т. к. запущена обычная ЛР 9).
- Документы: `docs/lab9-vue/00…14_*.md`, `LAB10_AGENT_HANDOFF.md`; README обновлён.

### ЛР 10 (Vue) — в работе
Эта папка, репозиторий `Atambek07/JAVA_LAB_10_VUE`, origin уже переключён. Основа — бэкенд обычной ЛР 10 (брони, штрафы, журнал действий, профиль `demo` с `DemoDataInitializer`).

## План ЛР 10 и текущий шаг

| № | Шаг | Статус |
|---|---|---|
| 1 | Папка, репозиторий, первый коммит | ✅ `f5a0017` |
| 2 | Удалить Thymeleaf; STOMP по JWT; SPA-цепочка безопасности; `AppProperties.web` | ✅ `1cdd0b7` |
| 3 | `LoanResponse` + `title`, `readerName`; `GET /api/books/catalog` + тест + строка в `SecurityMatrixTest` | ⏭ **следующий** |
| 4 | Фронтенд и Docker из ЛР 9 Vue | ⬜ |
| 5 | Новые экраны: брони, штрафы, журнал (unslop + apple-design) | ⬜ |
| 6 | `.env` (спросить), демо-данные с бронями и штрафами, стек в Docker, проверка в браузере | ⬜ |
| 7 | Документация по файлам, README, handoff | ⬜ |

**Не закоммичено:** ничего (`git status` чистый, `main` = `origin/main`). Этот файл — единственное изменение после `1cdd0b7`.

**Тесты сейчас:** `./mvnw clean verify` → **350 тестов, 0 падений**, JaCoCo-проверка пройдена. Из тестов удалены только проверки страниц Thymeleaf (`AuditIntegrationTest` — блок `/admin/audit`, `DemoDataInitializerIntegrationTest` — блок `/login`), сами тесты остались.

## Следующие шаги по порядку

**Шаг 3.** `LoanResponse` в ЛР 10 совпадает с обычной ЛР 9 → скопировать `src/main/java/kg/course/library/web/LoanResponse.java` из `../../LibraryProject_Lab9_Vue/library`. `BookController` в ЛР 10 отличается от ЛР 9 (14 строк) → **не копировать**, а вставить метод `catalog(...)` (`@GetMapping("/catalog")`, `library.searchCatalog(title, author, pageable)`) перед `@GetMapping("/{isbn}")` — образец в `../../LibraryProject_Lab9_Vue/library/src/main/java/kg/course/library/web/BookController.java`. Проверить, что `LibraryService.searchCatalog` в ЛР 10 есть. Тест: `LibraryApiIntegrationTest` в ЛР 10 отсутствует — найти, где лежат интеграционные тесты книг (`grep -rl "api/books" src/test`), добавить туда тест по образцу `catalog_findsByAuthorFragment_caseInsensitive_searchStaysExact` из ЛР 9 Vue (не забыть: `@BeforeEach` может очищать книги — создавать данные в самом тесте). В `SecurityMatrixTest` после строки `/api/books/search` добавить `"ANONYMOUS, GET,    /api/books/catalog,                  200",`. `./mvnw clean verify` → коммит, пуш.

**Шаг 4.** Скопировать `frontend/` из ЛР 9 Vue (`rsync -a --exclude node_modules --exclude dist`), `npm ci`, `npm test`, `npm run build`. В `compose.yaml` ЛР 10 добавить сервис `web` и `APP_WEB_ALLOWED_ORIGINS` у `app` (образец — `compose.yaml` ЛР 9 Vue; `compose.yaml` ЛР 10 отличается от ЛР 9 на 6 строк — переносить блоки, не копировать файл); `name: library-lab10-vue`, образы `library-lab10-vue-app/web`; `frontend/` в `.dockerignore`; `WEB_PORT`, `APP_WEB_ALLOWED_ORIGINS` в `.env.example`; `docs/local/` в `.gitignore`. Коммиты по шагам.

**Шаг 5.** Новые экраны (REST уже есть в бэкенде ЛР 10 — проверить точные пути и DTO в `web/MeController`, `ReservationController`, `FineController`, `AdminController`, `ReportController`):
- `BookView`: читателю кнопка «Забронировать» при `availableCopies == 0` (`POST /api/me/reservations {isbn}`), своя бронь и место в очереди; персоналу — очередь (`GET /api/reservations?isbn=`).
- `MyLoansView`: брони (`GET /api/me/reservations`, отмена `DELETE /api/me/reservations/{id}`) и штрафы (`GET /api/me/fines`).
- `LoansView`: неоплаченные штрафы (`GET /api/fines?unpaid=true`) и «Отметить оплату» (`POST /api/fines/{id}/pay`, с подтверждением).
- `ReportsView`: отчёт по штрафам по месяцам (`GET /api/reports/fines?year=`).
- Новая страница `/admin/audit` (роль ADMIN, пункт меню только админу): `GET /api/admin/audit?username=&action=&from=&to=&page=&size=`, фильтры и пагинация.
- Уведомление о закреплении брони уже приходит в `/user/queue/notifications` — подписка есть в `App.vue`.
- Прогнать экраны через `unslop` и `apple-design`, проверить в браузере; маршруты и `api/library.js` дополнить.

**Шаг 6.** Спросить пользователя про `.env`; скопировать `docs/local/` из ЛР 9 Vue и дополнить `demo-data.sql` бронями (WAITING/HELD) и штрафами (оплаченными/нет) — таблицы `reservations`, `fines` (миграции `V8`, `V9`, `V11` с `version`); `docker compose up --build -d`, `bash docs/local/load-demo.sh library-lab10-vue-db-1`; проверить в браузере сценарий методички ЛР 10 (бронь → возврат → закрепление с уведомлением → штраф → отказ → оплата → отчёты, журнал).

**Шаг 7.** `docs/lab10-vue/00…*.md` по образцу ЛР 9 Vue (задания ЛР 10: бронирование, штрафы, журнал, качество, README, демонстрация + контрольные вопросы из `Методичка_lab_10.docx`), скопировать `docs/lab8-vue` и `docs/lab9-vue` из ЛР 9 Vue, README под Vue, проверка схем парсером:

```bash
S=/tmp/mmd && mkdir -p $S && cd $S && npm install --silent mermaid@11 jsdom@25
# скрипт check.mjs: JSDOM → globalThis.window/document/DOMParser → mermaid.parse каждого ```mermaid блока
```

## Окружение

- `export JAVA_HOME=/home/atambek/.jdks/ms-21.0.12.1`; Node 24.
- Проверка сборки: `./mvnw clean verify` (нужен Docker для Testcontainers); фронтенд `cd frontend && npm test`.
- Прочитать методичку: `unzip -p ../Методичка_lab_10.docx word/document.xml | sed -e 's/<\/w:p>/\n/g' -e 's/<[^>]*>//g' | grep -v '^\s*$'`.

## Промпт для новой сессии

```
Продолжаем переделку ЛР 8–10 на Vue 3. Прочитай /home/atambek/Workspace/02_UNIVERSITY_LABS/01_Java_Course/LibraryProject_Lab10_Vue/library/HANDOFF.md целиком и правила курса в /home/atambek/Workspace/02_UNIVERSITY_LABS/01_Java_Course/AGENT.md. ЛР 8 и ЛР 9 на Vue готовы, ЛР 10 на Vue сделана до шага 2 (тесты 350 зелёные, всё запушено). Начни с шага 3 плана из HANDOFF.md и иди по порядку. Соблюдай мои правила из HANDOFF.md: коммит и пуш после каждого шага без атрибуции Claude, каждый экран через скиллы unslop и apple-design, документацию по отдельным файлам со схемами mermaid, демо-учётки только в docs/local (не в git), .env не создавай без моего согласия — спроси, когда дойдёшь до Docker.
```
