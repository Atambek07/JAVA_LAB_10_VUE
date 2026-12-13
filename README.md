# ЛР 10 (вариант на Vue 3) — Итоговый проект: бронирование, штрафы, журнал действий, качество, демонстрация

**Курс Java** · Кыргызский государственный технический университет им. И. Раззакова

![Java 21](https://img.shields.io/badge/Java-21-orange?logo=openjdk)
![Spring Boot 4.1.2](https://img.shields.io/badge/Spring%20Boot-4.1.2-6DB33F?logo=springboot)
![Spring Security 7.1.2](https://img.shields.io/badge/Spring%20Security-7.1.2-6DB33F?logo=springsecurity)
![PostgreSQL 17](https://img.shields.io/badge/PostgreSQL-17-4169E1?logo=postgresql)
![Vue 3.5](https://img.shields.io/badge/Vue-3.5-42B883?logo=vuedotjs)
![Vite 8](https://img.shields.io/badge/Vite-8-646CFF?logo=vite)
![Docker Compose](https://img.shields.io/badge/Docker%20Compose-ready-2496ED?logo=docker)
![Prometheus](https://img.shields.io/badge/Prometheus-v3.5-E6522C?logo=prometheus)
![Grafana](https://img.shields.io/badge/Grafana-12.1-F46800?logo=grafana)
![Tests 354+9](https://img.shields.io/badge/tests-354%20%2B%209%20passed-brightgreen)
[![CI](https://github.com/Atambek07/JAVA_LAB_10_VUE/actions/workflows/ci.yml/badge.svg)](https://github.com/Atambek07/JAVA_LAB_10_VUE/actions/workflows/ci.yml)
![Coverage 92.0%](https://img.shields.io/badge/line%20coverage-92.0%25-brightgreen)

Вариант ЛР 10, в котором веб-интерфейс — **отдельное SPA на Vue 3** (в контейнере nginx) вместо страниц Thymeleaf + HTMX.
Бэкенд, REST-контракт и база — те же, что в обычной ЛР 10 ([`JAVA_LAB_10`](https://github.com/Atambek07/JAVA_LAB_10)).
Документация этого варианта по темам — [`docs/lab10-vue/00_ОГЛАВЛЕНИЕ.md`](docs/lab10-vue/00_ОГЛАВЛЕНИЕ.md).

## Содержание

1. [О проекте](#о-проекте)
2. [Что нового в ЛР 10](#что-нового-в-лр-10)
   - [Скриншоты интерфейса](#скриншоты-интерфейса)
3. [Все возможности системы](#все-возможности-системы)
4. [Технологии и версии](#технологии-и-версии)
5. [Архитектура](#архитектура)
6. [Структура проекта](#структура-проекта)
7. [База данных и файлы](#база-данных-и-файлы)
8. [Требования к окружению](#требования-к-окружению)
9. [Запуск с нуля — пошагово](#запуск-с-нуля--пошагово)
10. [Переменные окружения и конфигурация](#переменные-окружения-и-конфигурация)
11. [Адреса](#адреса)
12. [Роли и права доступа](#роли-и-права-доступа)
13. [API](#api)
14. [Формат ошибок](#формат-ошибок)
15. [Тесты](#тесты)
16. [Сценарий проверки лабы (демонстрация)](#сценарий-проверки-лабы-демонстрация)
17. [Решение проблем](#решение-проблем)
18. [Документация](#документация)
19. [История лаб](#история-лаб)
20. [Автор](#автор)

---

## О проекте

**«Библиотека»** — система учёта каталога книг, читателей и выдач:
- выдача и возврат с проверкой шести бизнес-правил: лимит по категории читателя, просрочки, неоплаченные штрафы, свободные экземпляры с учётом броней;
- **бронирование** книг с очередью и закреплением экземпляра;
- **штрафы** за просрочку;
- **журнал действий** пользователей;
- поиск, отчёты, обложки, сведения из Open Library;
- учётные записи с ролями.

Работа идёт через **REST API** с JWT и через **веб-интерфейс на Vue 3** (SPA: Vue Router, Pinia, STOMP по WebSocket).
SPA ходит только в тот же REST API, что и любой другой клиент, и получает уведомления в реальном времени по WebSocket.
Вся система — база, приложение, фронтенд в nginx, Prometheus и Grafana — запускается одной командой `docker compose up --build`.

**Цель ЛР 10** (из методички): закрепить знания и навыки ЛР 1–9; самостоятельно спроектировать и
реализовать новую функциональность во всех слоях приложения (база данных, сервисы, REST API,
веб-интерфейс, тесты); подготовить документацию и продемонстрировать работу системы.

**Место в цепочке:** основано на ЛР 9 на Vue ([`JAVA_LAB_9_VUE`](https://github.com/Atambek07/JAVA_LAB_9_VUE)) и бэкенде обычной ЛР 10.
ЛР 10 — итоговая и последняя: в ней сдаётся и защищается вся система.

## Что нового в ЛР 10

| Задание | Что сделано | Где в коде | Как проверить |
|---|---|---|---|
| 1. Бронирование | Если свободных экземпляров нет, читатель бронирует книгу: `POST /api/me/reservations` или кнопка «Забронировать» на карточке. Не более 1 активной брони на книгу и 3 всего, очередь по времени создания. При возврате экземпляр закрепляется за первым в очереди на 3 дня, выдать его другому нельзя; читателю сразу приходит уведомление в личную очередь WebSocket. Ночная задача (01:00) снимает истёкшие закрепления. Читатель отменяет бронь, библиотекарь видит очередь на карточке | `V8__reservations.sql`, `entity/Reservation.java`, `service/ReservationService.java`, `ReservationExpiryJob`, `ReservationNotifier`, `web/MeController.java`, `ReservationController.java`; **Vue:** `views/BookView.vue`, `views/MyLoansView.vue` | `ReservationServiceTest` (16), `ReservationIntegrationTest` (3); [03](docs/lab10-vue/03_ЗАДАНИЕ_1_БРОНИРОВАНИЕ.md) |
| 2. Штрафы | При возврате с просрочкой — штраф: ставка за день (STUDENT 5, TEACHER 3, GUEST 10 сом) в `ReaderCategory`, `numeric(10,2)` / `BigDecimal`. **Шестое правило выдачи:** неоплаченные штрафы → 409. Оплату отмечает библиотекарь (`POST /api/fines/{id}/pay`), читатель видит штрафы на «Мои книги». Отчёт `GET /api/reports/fines?year=` — SQL с `GROUP BY` по месяцам | `V9__fines.sql`, `entity/Fine.java`, `service/FineService.java`, `LibraryService.java`, `ReportRepository.finesByMonth`, `web/FineController.java`; **Vue:** `views/LoansView.vue`, `MyLoansView.vue`, `ReportsView.vue`, `utils/money.js` | `FineServiceTest` (12), `FineIntegrationTest` (2); [04](docs/lab10-vue/04_ЗАДАНИЕ_2_ШТРАФЫ.md) |
| 3. Журнал действий | Таблица `audit_log` для 7 действий; запись **в той же транзакции**, что и действие (`Propagation.MANDATORY`): откат — записи нет. `GET /api/admin/audit` и страница `/admin/audit` (только ADMIN) с фильтрами по пользователю, действию, периоду и пагинацией | `V10__audit_log.sql`, `service/AuditService.java`, `web/AdminController.java`; **Vue:** `views/AuditView.vue`, `router.js`, `access.js` | `AuditIntegrationTest`; [05](docs/lab10-vue/05_ЗАДАНИЕ_3_ЖУРНАЛ.md) |
| 4. Качество | `./mvnw verify` зелёный: **354** теста бэкенда, покрыто **92,0 %** строк при пороге 70 %; `-Xlint:all` + `failOnWarning`; пакеты `entity`, `repository`, `service`, `web`, `config`; контроллеры не обращаются к репозиториям; все ошибки — ProblemDetail с `requestId`. Фронтенд — 9 тестов Vitest | `pom.xml`, `ApiExceptionHandler.java`, `frontend/src/logic.test.js` | `./mvnw clean verify`, `cd frontend && npm test`; [06](docs/lab10-vue/06_ЗАДАНИЕ_4_КАЧЕСТВО.md) |
| 5. Документация | этот README и [`docs/lab10-vue/`](docs/lab10-vue/00_ОГЛАВЛЕНИЕ.md) — по файлу на тему, схемы mermaid | — | [07](docs/lab10-vue/07_ЗАДАНИЕ_5_README.md) |
| 6. Демонстрация | Сценарий проверен 13.12.2026: на пустой БД скриптом `docs/lab10-vue/demo.sh`, затем в браузере на демо-данных (бронь, уведомление в реальном времени, штраф, отказ, оплата, отчёты, журнал) | `docs/lab10-vue/demo.sh` | раздел «Сценарий проверки лабы»; [08](docs/lab10-vue/08_ЗАДАНИЕ_6_ДЕМОНСТРАЦИЯ.md) |

**Что сделано для варианта на Vue** (поверх бэкенда обычной ЛР 10):
- убраны Thymeleaf и HTMX; WebSocket принимает JWT в кадре STOMP CONNECT (`StompJwtAuthenticationInterceptor`), разрешённые адреса страниц — `APP_WEB_ALLOWED_ORIGINS`;
- `GET /api/books/catalog` — поиск по части названия и автора для каталога; в `LoanResponse` добавлены `title` и `readerName`;
- фронтенд из ЛР 9 Vue и контейнер `web` (nginx пересылает `/api` и `/ws` в `app`);
- новые экраны: бронь и очередь на карточке, загрузка обложки, брони и штрафы на «Мои книги», неоплаченные штрафы в «Выдачах», отчёт по штрафам, страница журнала для ADMIN. Каждый экран прошёл дизайн-проход unslop + apple-design.

## Скриншоты интерфейса

Сняты 13.12.2026 со стека `docker compose up --build` (профиль prod, интерфейс на :8093) на демо-данных: окно 1440 px, страница целиком.

**Читатель: «Забронировать» → 3 место в очереди**

![Читатель: «Забронировать» → 3 место в очереди](docs/lab10-vue/img/01-reserve.jpg)

**Читатель: уведомление о закреплении в реальном времени, бронь «Отложена для вас»**

![Читатель: уведомление о закреплении в реальном времени, бронь «Отложена для вас»](docs/lab10-vue/img/02-hold-notification.jpg)

**Библиотекарь: очередь на книгу и загрузка обложки**

![Библиотекарь: очередь на книгу и загрузка обложки](docs/lab10-vue/img/03-queue-cover.jpg)

**Библиотекарь: возврат с просрочкой — начислен штраф**

![Библиотекарь: возврат с просрочкой — начислен штраф](docs/lab10-vue/img/04-return-fine.jpg)

**Отказ в выдаче из-за неоплаченного штрафа (409) и таблица неоплаченных штрафов**

![Отказ в выдаче из-за неоплаченного штрафа (409) и таблица неоплаченных штрафов](docs/lab10-vue/img/05-unpaid-refused.jpg)

**Отчёты: штрафы по месяцам**

![Отчёты: штрафы по месяцам](docs/lab10-vue/img/07-reports-fines.jpg)

**Читатель: «Мои книги» с бронью и просрочкой**

![Читатель: «Мои книги» с бронью и просрочкой](docs/lab10-vue/img/10-my-books.jpg)

**Администратор: журнал действий**

![Администратор: журнал действий](docs/lab10-vue/img/08-audit.jpg)

**Журнал с фильтром «Штраф оплачен»**

![Журнал с фильтром «Штраф оплачен»](docs/lab10-vue/img/09-audit-filter.jpg)

## Все возможности системы

**ЛР 1–2 — основы Java, коллекции, файлы:** доменные классы (книга, журнал, читатель,
выдача), `Isbn` с проверкой формата (ISBN-10/13, дефисы и пробелы убираются), категории
читателей с лимитами и сроками, импорт каталога из CSV, отчёты (`Library`, `LibraryReports`,
`BookCsvImporter`, `ReportWriter`).

**ЛР 3 — REST API:** CRUD книг, регистрация читателей, выдача и возврат книг, DTO и
валидация, ошибки в формате ProblemDetail (RFC 9457), Swagger UI.

**ЛР 4 — PostgreSQL и JPA:** схема и начальные данные через Flyway, сущности JPA, Spring
Data репозитории, отчёты через `JdbcClient`, транзакции, пакетная выдача с полным откатом.

**ЛР 5 — поиск, пагинация, тесты:** пагинация и сортировка (`PageResponse`), динамический
поиск книг и выдач (`Specification`), оптимистическая блокировка (`@Version`), тесты
Mockito / `@WebMvcTest` / `@DataJpaTest` / Testcontainers, JaCoCo ≥ 60 %; доп. фича — персоны с ИНН.

**ЛР 6 — безопасность:** учётные записи и роли, BCrypt, JWT, refresh-токены, правила
доступа по URL и методам, читатель видит только свои данные, 401/403 в ProblemDetail.

**ЛР 7 — интеграция и многопоточность:** сведения о книгах из Open Library с тайм-аутами,
кэшем и повторными попытками; параллельный пакетный запрос на виртуальных потоках; счётчик
просмотров без гонок; пессимистическая блокировка выдачи; обложки PNG/JPEG с миниатюрами в
фоне; импорт каталога из CSV; ежедневный отчёт о просрочках и его безопасное скачивание.

**ЛР 8 — веб-интерфейс (вариант на Vue):** SPA на Vue 3 — каталог с поиском при вводе и пагинацией,
карточка, формы книги, выдачи, «Мои книги», отчёты; вход по JWT с обновлением токена; меню и
маршруты по ролям; обновление таблицы выдач и напоминания читателям в реальном времени (WebSocket/STOMP по JWT).

**ЛР 9 — эксплуатация:** образ Docker и запуск всей системы через Compose (PostgreSQL, приложение,
фронтенд в nginx, Prometheus, Grafana) с healthcheck и томами; профили dev/prod; типизированная проверяемая конфигурация
`AppProperties`; Actuator (health с пробами, info, metrics); бизнес-метрики выдач и Open Library;
идентификатор запроса во всех ответах и строках журнала, JSON-журнал в prod; корректная остановка;
панель мониторинга в Grafana.

**ЛР 10 — итоговый проект:**
- бронирование книг: очередь, закрепление экземпляра на 3 дня, уведомление по WebSocket, ночное снятие истёкших закреплений, отмена брони, очереди у библиотекаря;
- штрафы за просрочку: точные суммы в `BigDecimal`, шестое правило выдачи, оплата, отчёт по месяцам;
- журнал действий пользователей с фильтрами и страницей администратора;
- экраны на Vue для броней, штрафов, отчёта по штрафам и журнала;
- оптимистическая блокировка выдач, броней и штрафов;
- строгие пакеты по слоям, сборка без предупреждений компилятора, покрытие строк ≥ 70 %.

## Технологии и версии


Версии — из `mvn dependency:list` собранного проекта и `frontend/package-lock.json`. В ЛР 10 новых зависимостей нет; Thymeleaf, HTMX и WebJars из обычной ЛР 10 удалены.

| Компонент | Версия | Зачем |
|---|---|---|
| Java | 21 | язык, records, виртуальные потоки |
| Spring Boot (`spring-boot-starter-web`) | 4.1.2 | REST API, встроенный Tomcat 11.0.27, `RestClient` (Spring Framework 7.0.10) |
| `spring-boot-starter-validation` | 4.1.2 | Jakarta Bean Validation для DTO |
| `spring-boot-starter-data-jpa` | 4.1.2 | Spring Data JPA + Hibernate 7.4.13.Final |
| `spring-boot-starter-flyway` + `flyway-database-postgresql` | Flyway 11.10.1 | миграции схемы |
| `postgresql` (JDBC) | 42.7.14 | драйвер PostgreSQL 17 |
| `springdoc-openapi-starter-webmvc-ui` | 3.1.1 | OpenAPI и Swagger UI |
| `spring-boot-starter-security` | Spring Security 7.1.2 | фильтры безопасности, BCrypt, `@PreAuthorize` |
| `spring-boot-starter-oauth2-resource-server` | 7.1.2, Nimbus JOSE+JWT 10.9.1 | выпуск и проверка JWT |
| **`spring-boot-starter-cache`** (ЛР 7) | 4.1.2 | `@EnableCaching`, `@Cacheable` |
| **`com.github.ben-manes.caffeine:caffeine`** (ЛР 7) | 3.2.4 | кэш в памяти с TTL 10 мин |
| `spring-context` (в составе Boot) | 7.0.10 | `@Scheduled`, `@Async`, `@Retryable`, `@EnableResilientMethods` |
| `spring-boot-starter-webmvc-test` (test) | 4.1.2 | MockMvc, JUnit 6.0.3, AssertJ, Mockito, `MockRestServiceServer` |
| `spring-boot-starter-data-jpa-test` (test) | 4.1.2 | `@DataJpaTest` |
| `spring-boot-starter-security-test` (test) | 7.1.2 | `jwt()`, `@WithMockUser` |
| `spring-boot-testcontainers`, `testcontainers-postgresql`, `testcontainers-junit-jupiter` (test) | Testcontainers 2.0.5 | PostgreSQL 17 в контейнере для тестов |
| `jacoco-maven-plugin` | 0.8.12 | покрытие: строки ≥ 70 % (ЛР 10), инструкции и ветви ≥ 60 % |
| `maven-compiler-plugin` | 3.15.0 | ЛР 10: `-Xlint:all` + `failOnWarning` — предупреждение ломает сборку |
| PostgreSQL (Docker) | 17 | база данных |
| Open Library API | — | внешний сервис `https://openlibrary.org/isbn/{isbn}.json` |
| `spring-boot-starter-websocket` | 4.1.2 | WebSocket + STOMP, простой брокер |
| `spring-security-messaging` | 7.1.2 | права на STOMP-сообщения (`@EnableWebSocketSecurity`) |
| `spring-boot-starter-actuator` (ЛР 9) | 4.1.2 | health, info, metrics, probes |
| `micrometer-registry-prometheus` (ЛР 9) | Micrometer 1.17.2 | `/actuator/prometheus` |
| Hibernate Validator | 9.1.5.Final | ограничения `AppProperties` (`@DurationMin`, `@URL`) |
| Maven Wrapper → Maven (ЛР 9) | 3.3.4 → 3.9.11 | сборка без установленного Maven (`./mvnw`) |
| `eclipse-temurin:21-jdk` / `eclipse-temurin:21-jre-alpine` (ЛР 9) | 21 | этап сборки / итоговый образ |
| `prom/prometheus` (ЛР 9) | v3.5.0 | сбор метрик |
| `grafana/grafana` (ЛР 9) | 12.1.1 | панель мониторинга |
| Docker Compose | v2+ (проверено v5.6.1) | запуск всей системы |
| **Фронтенд:** Vue | 3.5 | компоненты, реактивность (`ref`, `computed`) |
| Vue Router | 5.7 | маршруты и проверка ролей перед переходом |
| Pinia | 4.1 | хранилища: вход, уведомления, WebSocket |
| `@stomp/stompjs` | 7.5 | STOMP-клиент (одно подключение на приложение) |
| Vite / Vitest | 8.4 / 5.1 | сборка и dev-сервер / тесты логики |
| `@fontsource` Unbounded, Golos Text | — | шрифты интерфейса |
| `node:24-alpine` → `nginxinc/nginx-unprivileged:1.29-alpine` | — | сборка SPA / раздача и прокси `/api`, `/ws` |

## Архитектура

```mermaid
flowchart LR
    browser[Браузер] -->|":8093"| WEBC["контейнер web: nginx<br/>SPA на Vue"]
    WEBC -->|"/api, /ws"| RID
    user[curl] -->|":8094"| RID
    subgraph app["контейнер app (prod, uid 10001)"]
        RID["RequestIdFilter<br/>X-Request-Id → MDC"] --> SEC
        subgraph SEC[Spring Security]
            API["API-цепочка @Order(1)<br/>/api/**, /actuator/**: JWT"]
            SPA["цепочка @Order(2)<br/>/ws, /error: stateless"]
        end
        SEC --> CTRL["web: REST-контроллеры, @Valid"]
        CTRL --> SVC["service: LibraryService, ReservationService,<br/>FineService, AuditService, LoanMetrics …"]
        SVC --> REPO["repository: Spring Data JPA, JdbcClient"]
        SVC --> OLC["OpenLibraryClient<br/>кэш, повторы, Timer"]
        SVC -.AFTER_COMMIT.-> STOMP["STOMP-брокер<br/>/topic/loans, /user/queue/notifications"]
        CTRL -.ошибки.-> EH["ApiExceptionHandler<br/>ProblemDetail + requestId"]
        MGMT["Actuator :9091"]
    end
    STOMP -.WebSocket.-> WEBC
    REPO --> DB[("db: PostgreSQL 17<br/>том library-db-data")]
    SVC --> FS[("том library-storage<br/>covers/, reports/")]
    OLC --> OL[("openlibrary.org")]
    PROM["prometheus"] -->|"15 с"| MGMT
    GRAF["grafana"] --> PROM
```

**Путь запроса:** SPA (`frontend/src/api/http.js` добавляет `Authorization: Bearer`) → nginx → `RequestIdFilter` (идентификатор, таймер) → Spring Security (API-цепочка с JWT для
`/api/**` и `/actuator/**`; stateless-цепочка для `/ws` — пользователь WebSocket проверяется по JWT в кадре STOMP CONNECT; фильтр `rememberUser()`
запоминает имя для журнала) → контроллер → валидация `@Valid` → сервис (`@PreAuthorize`, транзакция,
блокировка строки книги при выдаче, брони и возврате, **запись в `audit_log` в той же транзакции**, метрики и
уведомления после фиксации) → репозиторий → PostgreSQL / Open Library
через кэш и повторы / файлы → ответ; ошибка → `ApiExceptionHandler` → ProblemDetail с `requestId` (интерфейс показывает `detail`)
→ строка журнала «метод путь код мс requestId user».

| Пакет | Назначение |
|---|---|
| `kg.course.library` | только `LibraryApplication` (точка входа) |
| `kg.course.library.config` | `AppProperties`, `SecurityConfig`, `OpenApiConfig`, `LibraryConfig` (`Clock`), `OpenLibraryConfig`, `BackgroundConfig`, `WebSocketConfig`, `WebSocketSecurityConfig`, `StompJwtAuthenticationInterceptor` |
| `kg.course.library.entity` | JPA-сущности и значения: `Book`, `Author`, `Reader`, `Loan`, `Person`, `User`, `Role`, `RefreshToken`, `Isbn`, `ReaderCategory`; **ЛР 10:** `Reservation`, `ReservationStatus`, `Fine`, `AuditEntry`, `AuditAction` |
| `kg.course.library.repository` | Spring Data репозитории, `Specification`, `ReportRepository` (`JdbcClient`); **ЛР 10:** `ReservationRepository`, `FineRepository`, `AuditRepository` |
| `kg.course.library.service` | `LibraryService` (6 правил выдачи), `PersonService`, JWT и вход, Open Library, файлы, отчёты (`ReportService`), события и напоминания, метрики, исключения; **ЛР 10:** `ReservationService`, `ReservationExpiryJob`, `ReservationNotifier`, `FineService`, `AuditService` |
| `kg.course.library.web` | REST-контроллеры, DTO, `ApiExceptionHandler`, `RequestIdFilter`; **ЛР 10:** `ReservationController`, `FineController`, `/api/admin/audit` в `AdminController`, `/api/me/reservations`, `/api/me/fines` в `MeController` |
| `frontend/` | SPA на Vue 3: `src/views` (страницы), `src/stores` (вход, уведомления, WebSocket), `src/api`, `router.js`, `access.js`, `Dockerfile`, `nginx.conf` |

Контроллеры работают только с сервисами (`ReportService` между контроллерами отчётов и `ReportRepository`).

## Структура проекта

```
library/
├── Dockerfile                      # ЛР 9: многоэтапная сборка (21-jdk → 21-jre-alpine), слои, uid 10001
├── .dockerignore                   # ЛР 9: target, IDE, .env, .git, docs, storage
├── compose.yaml                    # db + app + web + prometheus + grafana, healthcheck, тома, name: library-lab10-vue, TZ=Asia/Bishkek
├── .env.example                    # ЛР 9: все переменные окружения с описанием (.env — не в git)
├── render.yaml                     # из обычной ЛР 10 (деплой бэкенда на Render); в варианте на Vue не используется
├── .github/workflows/ci.yml        # CI: ./mvnw verify на каждый push и pull request
├── mvnw, mvnw.cmd, .mvn/wrapper/   # ЛР 9: Maven Wrapper (Maven 3.9.11)
├── pom.xml                         # зависимости, build-info, -Xlint:all + failOnWarning, JaCoCo ≥ 70 % строк
├── monitoring/
│   ├── prometheus.yml              # опрос app:9091/actuator/prometheus каждые 15 с
│   └── grafana/
│       ├── provisioning/           # источник данных Prometheus и загрузка панелей
│       └── dashboards/library.json # панель «Библиотека — ЛР 9»
├── books.csv                       # каталог для импорта (ЛР 2, POST /api/books/import)
├── README.md
├── frontend/                       # SPA на Vue 3 (вариант на Vue)
│   ├── Dockerfile, nginx.conf      # node:24 → nginx-unprivileged; SPA fallback, прокси /api и /ws
│   ├── package.json, vite.config.js
│   └── src/
│       ├── main.js, App.vue        # макет, меню по ролям, одно WebSocket-подключение, уведомления
│       ├── router.js, access.js    # маршруты и правило доступа (ЛР 10: /admin/audit только ADMIN)
│       ├── api/                    # http.js (JWT, ProblemDetail, refresh), library.js (все эндпоинты)
│       ├── stores/                 # auth, notices, realtime (Pinia)
│       ├── views/                  # Catalog, Book, BookForm, Loans, MyLoans, Reports, Audit (ЛР 10), Login, Register …
│       ├── components/             # BookCover, CopiesMeter, ConfirmDialog, NoticeStack
│       ├── utils/                  # dates, money (ЛР 10), jwt, spine
│       ├── styles/main.css         # дизайн-токены
│       └── logic.test.js           # 9 тестов Vitest
├── docs/lab3 … lab10/              # документация по лабам (lab10 — обычная ЛР 10 с Thymeleaf)
├── docs/lab8-vue, lab9-vue, lab10-vue/ # документация варианта на Vue, по файлу на тему
└── src/
    ├── main/java/kg/course/library/
    │   ├── config/                 # AppProperties, Security, OpenLibrary, Background, WebSocket …
    │   ├── LibraryApplication.java # точка входа
    │   ├── entity/                 # JPA-сущности; ЛР 10: Reservation, Fine, AuditEntry
    │   ├── repository/             # репозитории и спецификации
    │   ├── service/                # LibraryService; ЛР 10: ReservationService, FineService, AuditService; JWT, Open Library, файлы …
    │   └── web/                    # REST-контроллеры, DTO, ApiExceptionHandler, RequestIdFilter
    ├── main/resources/
    │   ├── application.properties       # общее: БД, JWT, Open Library, Actuator, graceful (секреты — из env)
    │   ├── application-dev.properties   # ЛР 9: SQL, DEBUG, Swagger
    │   ├── application-prod.properties  # ЛР 9: INFO, без Swagger, порт 9091, JSON-журнал, prometheus
    │   ├── db/migration/V1…V11          # миграции Flyway (ЛР 10: V8 брони, V9 штрафы, V10 журнал, V11 версии)
    └── test/java/kg/course/library/
        ├── config/                 # ЛР 9: AppPropertiesTest, ProfilesIntegrationTest, TestAppProperties
        ├── web/                    # ЛР 10: ReservationIntegrationTest, FineIntegrationTest, AuditIntegrationTest; REST, WebSocket …
        ├── service/                # ЛР 10: ReservationServiceTest, FineServiceTest; LibraryServiceTest, LastCopyRaceTest …
        ├── security/               # SecurityMatrixTest, AuthIntegrationTest, …
        └── repository/, entity/    # @DataJpaTest (миграции V1–V11), инварианты
```

## База данных и файлы

```mermaid
erDiagram
    authors ||--o{ book_authors : ""
    books ||--o{ book_authors : ""
    books ||--o{ loans : ""
    readers ||--o{ loans : ""
    readers |o--o| users : "card_number"
    users ||--o{ refresh_tokens : ""
    books ||--o{ reservations : "ЛР 10"
    readers ||--o{ reservations : "ЛР 10"
    readers ||--o{ fines : "ЛР 10"
    loans |o--o| fines : "loan_id"
    authors { bigint id PK "identity"
              varchar name UK }
    books { varchar isbn PK "13 цифр"
            varchar title
            int year "CHECK >= 1450"
            int copies "CHECK >= 1"
            int version "@Version" }
    book_authors { varchar book_isbn PK,FK "ON DELETE CASCADE"
                   bigint author_id PK,FK }
    readers { varchar card_number PK "R-00000"
              varchar full_name
              varchar category "STUDENT|TEACHER|GUEST" }
    loans { bigint id PK
            varchar book_isbn FK
            varchar card_number FK
            date issued_on
            date due_on "CHECK >= issued_on"
            date returned_on "NULL = на руках"
            int version "ЛР 10, @Version" }
    reservations { bigint id PK
                   varchar book_isbn FK "ON DELETE CASCADE"
                   varchar card_number FK
                   timestamptz created_at "порядок очереди"
                   varchar status "WAITING|HELD|FULFILLED|CANCELLED|EXPIRED"
                   date held_until "обязателен для HELD"
                   int version }
    fines { bigint id PK
            bigint loan_id UK,FK "ON DELETE SET NULL"
            varchar card_number FK
            varchar book_isbn "копия"
            varchar book_title "копия"
            int days_overdue "CHECK > 0"
            numeric amount "numeric(10,2), CHECK > 0"
            date accrued_on
            date paid_on "NULL = не оплачен"
            int version }
    audit_log { bigint id PK
                timestamptz created_at
                varchar username "или system"
                varchar action "7 значений, CHECK"
                varchar entity_type "BOOK|LOAN|FINE|USER"
                varchar entity_id
                varchar description "≤ 500" }
    users { bigint id PK
            varchar username UK "≤ 50"
            varchar password_hash "BCrypt"
            varchar role "READER|LIBRARIAN|ADMIN"
            varchar card_number UK,FK "только у READER"
            boolean enabled }
    refresh_tokens { bigint id PK
                     bigint user_id FK "ON DELETE CASCADE"
                     varchar token_hash UK "SHA-256 hex"
                     timestamptz expires_at }
    persons { bigint id PK
              varchar name
              int age
              bigint inn UK "14 цифр" }
```

Ограничение `users`: `CHECK ((role = 'READER') = (card_number IS NOT NULL))`. Последовательность
`reader_card_seq` выдаёт номера билетов. При выдаче, возврате и брони строка `books` блокируется
(`SELECT … FOR NO KEY UPDATE`) до конца транзакции. **ЛР 10:**
- частичный уникальный индекс `ux_reservations_active_reader_book` разрешает одну активную бронь читателя на книгу;
- `audit_log` намеренно без внешних ключей: запись переживает удаление объекта;
- штраф хранит копию ISBN и названия книги.

| Миграция | Лаба | Что делает |
|---|---|---|
| `V1__init.sql` | 4 | `authors`, `books`, `book_authors`, `readers`, `loans`, индексы выдач |
| `V2__seed.sql` | 4 | 4 книги, 5 авторов, читатели R-00001…R-00003 |
| `V3__add.sql` | 5 | доп. фича: таблица `users` с ИНН + 2 записи |
| `V4__book_version.sql` | 5 | `books.version` для оптимистической блокировки |
| `V5__rename_users_to_persons.sql` | 6 | `users` → `persons` |
| `V6__auth_users.sql` | 6 | учётные записи `users`, `reader_card_seq` |
| `V7__refresh_tokens.sql` | 6 | `refresh_tokens` |
| `V8__reservations.sql` | 10 | брони: статусы, `held_until`, частичный уникальный индекс, индексы очереди |
| `V9__fines.sql` | 10 | штрафы: `numeric(10,2)`, CHECK, частичный индекс неоплаченных, индексы отчёта |
| `V10__audit_log.sql` | 10 | журнал действий, CHECK на 7 действий, индексы фильтров |
| `V11__optimistic_versions.sql` | 10 | `version` у `loans`, `reservations`, `fines` (оптимистическая блокировка) |

В ЛР 7–9 миграций не было. Следующий свободный номер — **V12**.

**Файлы (ЛР 7)** — в каталоге `app.storage.dir` (по умолчанию `./storage`):

```
storage/
├── covers/<ISBN>.png | <ISBN>.jpg          исходная обложка
├── covers/<ISBN>-small.png | .jpg          миниатюра шириной 200 px
└── reports/overdue-ГГГГ-ММ-ДД.csv          cardNumber;fullName;title;dueOn;daysOverdue
```

**Тома Docker (ЛР 9)** — проект Compose `library-lab10`:

| Том | Где монтируется | Что хранит |
|---|---|---|
| `library-lab10_library-db-data` | `db:/var/lib/postgresql/data` | данные PostgreSQL |
| `library-lab10_library-storage` | `app:/app/storage` | обложки и отчёты |
| `library-lab10_prometheus-data` | `prometheus:/prometheus` | временные ряды метрик |
| `library-lab10_grafana-data` | `grafana:/var/lib/grafana` | состояние Grafana |

`docker compose down` тома сохраняет; `docker compose down -v` их **удаляет** (все данные).

## Требования к окружению

| Что | Проверка |
|---|---|
| Docker + Docker Compose v2 (для запуска — больше ничего не нужно) | `docker --version`, `docker compose version` |
| Docker без sudo | `docker ps` выполняется без ошибки прав |
| Для разработки и тестов: JDK 21 | `java -version` → `21…` |
| Maven — не нужен (в проекте `./mvnw`) | `./mvnw -v` → `Apache Maven 3.9.11` |
| Для разработки фронтенда: Node 24 (для запуска в Docker не нужен) | `node --version` → `v24…` |
| `openssl` (сгенерировать секрет), `curl`, `jq` (примеры) | `openssl version`, `curl --version`, `jq --version` |

## Запуск с нуля — пошагово

**1. Клонировать**

```bash
git clone git@github.com:Atambek07/JAVA_LAB_10_VUE.git
cd JAVA_LAB_10_VUE
```

**2. Файл `.env`** (в git не попадает)

```bash
cp .env.example .env
sed -i "s|^JWT_SECRET=.*|JWT_SECRET=$(openssl rand -base64 48 | tr -d '\n')|" .env
# вручную вписать в .env: DB_PASSWORD, ADMIN_PASSWORD (≥ 8 символов, буквы и цифры), GRAFANA_ADMIN_PASSWORD
chmod 600 .env
```

**3. Собрать и запустить всё**

```bash
docker compose up --build -d
```

Ожидается (первая сборка ≈ 3–5 минут, дальше — секунды):

```
 Container library-lab10-vue-db-1 Healthy
 Container library-lab10-vue-app-1 Healthy
 Container library-lab10-vue-web-1 Started
 Container library-lab10-vue-prometheus-1 Started
 Container library-lab10-vue-grafana-1 Started
```

Открыть интерфейс: <http://localhost:8081> (порт — `WEB_PORT`).

**4. Проверить, что всё поднялось**

```bash
docker compose ps                     # db, app, web — (healthy)
curl -s -o /dev/null -w '%{http_code}\n' localhost:8081/books       # 200 (SPA из nginx)
curl -s 'localhost:8080/api/books?size=1' | jq .totalElements          # 4
curl -s -o /dev/null -w '%{http_code}\n' localhost:8080/api/readers     # 401 (без токена)
curl -sI localhost:8080/api/books | grep X-Request-Id                   # X-Request-Id: <uuid>
docker compose exec -T app wget -qO- localhost:9091/actuator/health     # {"groups":["liveness","readiness"],"status":"UP"}
docker compose logs app | grep 'profile is active'                      # … "prod" (строка JSON)
```

**5. Разработка без Docker для приложения** (профиль dev, Swagger, Actuator на 8080)

```bash
docker compose up -d db                       # только PostgreSQL на 127.0.0.1:${DB_PORT}
export JAVA_HOME=/path/to/jdk-21
./mvnw spring-boot:run                        # .env подхватывается (spring.config.import)
```

В IntelliJ IDEA: открыть `library/`, Run → `LibraryApplication`; переменные берутся из `.env`
(или Run Configuration → Environment variables).

Фронтенд в режиме разработки: `cd frontend && npm ci && npm run dev` → <http://localhost:5173>
(Vite пересылает `/api` и `/ws` на `http://localhost:8080`, адрес меняется переменной `BACKEND_URL`).

**6. Тесты**

```bash
./mvnw clean verify     # 354 теста, JaCoCo (строки ≥ 70 %); нужен запущенный Docker (Testcontainers)
cd frontend && npm ci && npm test   # 9 тестов фронтенда
```

**7. Остановка**

```bash
docker compose stop     # корректная остановка (graceful, до 20 с на текущие запросы)
docker compose down     # удалить контейнеры, тома остаются
```

## Переменные окружения и конфигурация

| Переменная / параметр | Обязательна | Умолчание | Смысл |
|---|:-:|---|---|
| `DB_PASSWORD` → `spring.datasource.password` | **да** | — | пароль PostgreSQL (задаётся при первом создании тома) |
| `DB_PORT` | нет | `6767` | хост-порт БД (только 127.0.0.1) для запуска вне Docker |
| `POSTGRES_DB`, `POSTGRES_USER` | нет | `library` | имя БД и пользователь |
| `JWT_SECRET` → `app.jwt.secret` | **да** | — | ключ HMAC SHA-256, ≥ 32 символов |
| `ADMIN_USERNAME`, `ADMIN_PASSWORD` → `app.admin.*` | **да** | — | администратор, создаётся при старте |
| `APP_PORT` | нет | `8080` | хост-порт приложения |
| **`WEB_PORT`** (Vue) | нет | `8081` | хост-порт интерфейса (nginx) |
| **`APP_WEB_ALLOWED_ORIGINS`** → `app.web.allowed-origins` (Vue) | нет | `http://localhost:8081,http://127.0.0.1:8081` (Compose), `http://localhost:5173,…` (локально) | адреса страниц, с которых браузеру разрешено открывать WebSocket `/ws`; должен совпадать с адресом интерфейса |
| `SPRING_PROFILES_ACTIVE` | нет | `dev` (локально), `prod` (контейнер) | профиль; задаётся настоящей переменной окружения, не через `.env` |
| `APP_STORAGE_DIR` → `app.storage.dir` | нет | `./storage`, в контейнере `/app/storage` | обложки и отчёты |
| `APP_OVERDUE_CRON` → `app.reports.overdue-cron` | нет | `0 0 8 * * *` | отчёт о просрочках (cron Spring) |
| `APP_DUE_SOON_CRON` → `app.notifications.due-soon-cron` | нет | `0 0 9 * * *` | напоминания читателям |
| **`APP_RESERVATION_EXPIRY_CRON`** → `app.reservations.expiry-cron` (ЛР 10) | нет | `0 0 1 * * *` | снятие истёкших закреплений броней |
| `DEMO_PASSWORD` → `app.demo.password` | **да** в профиле `demo` | — | пароль демо-учёток профиля `demo` (из обычной ЛР 10; в Compose не включается) |
| `APP_DEMO_RESTORE_CRON` → `app.demo.restore-cron` | нет | `0 0 3 * * *` | ночное восстановление демо-состояния (профиль `demo`) |
| **`app.reservations.hold-days`** (ЛР 10) | — | `3` | срок закрепления: день возврата и ещё `hold-days − 1` дней (1–30) |
| **`TZ`** (ЛР 10, Compose) | нет | `Asia/Bishkek` | часовой пояс приложения в контейнере: «сегодня» для выдач, сроков и штрафов |
| `APP_OPENLIBRARY_BASE_URL` → `app.openlibrary.base-url` | нет | `https://openlibrary.org` | адрес Open Library |
| `APP_OPENLIBRARY_RETRY_DELAY` → `app.openlibrary.retry-delay` | нет | `500ms` | первая задержка повтора |
| `PROMETHEUS_PORT`, `GRAFANA_PORT` | нет | `9090`, `3000` | хост-порты (только 127.0.0.1) |
| `GRAFANA_ADMIN_USER` | нет | `admin` | вход в Grafana |
| `GRAFANA_ADMIN_PASSWORD` | **да** (Compose) | — | пароль Grafana |
| `app.jwt.access-ttl` / `refresh-ttl` | — | `15m` / `7d` | время жизни токенов |
| `app.openlibrary.connect-timeout` / `read-timeout` / `cache-ttl` / `batch-timeout` | — | `2s` / `3s` / `10m` / `5s` | Open Library |
| `management.server.port` (prod) | — | `9091` | порт Actuator, на хост не публикуется |
| `server.shutdown` / `spring.lifecycle.timeout-per-shutdown-phase` | — | `graceful` / `20s` | корректная остановка |
| `logging.structured.format.console` (prod) | — | `ecs` | JSON-журнал |
| `spring.servlet.multipart.max-file-size` / `max-request-size` | — | `2MB` / `3MB` | предел загрузки (больше — 413) |

Все параметры `app.*` проверяются при старте (`AppProperties`): неверное значение — приложение не
стартует и пишет имя параметра и причину. Значения секретов в документации не приводятся.

**Профиль `demo`** (`SPRING_PROFILES_ACTIVE=prod,demo`, перенесён из обычной ЛР 10): `DemoDataInitializer` создаёт учётки `librarian`, `reader`, `reader2` и книгу «Чистый код» (1 экземпляр, выдан `reader2`) и каждую ночь восстанавливает это состояние. Локально и в Compose не включается.

**Профили.** `dev` (по умолчанию): SQL в журнал, DEBUG для `kg.course.library`, Swagger, Actuator на 8080. `prod` (контейнер): без SQL, INFO, без Swagger и `/v3/api-docs`, JSON-журнал,
Actuator на 9091 с `prometheus`. Профиль prod предназначен только для контейнера: вне Docker порт 9091
слушал бы все интерфейсы.

## Адреса

| Что | Адрес |
|---|---|
| Веб-интерфейс (Vue в nginx) | <http://localhost:8081/books> (вход — `/login`, регистрация — `/register`) |
| REST API напрямую | `http://localhost:8080/api/...` |
| REST API через nginx (так ходит SPA) | `http://localhost:8081/api/...` |
| Swagger UI / OpenAPI (только dev) | <http://localhost:8080/swagger-ui.html>, <http://localhost:8080/v3/api-docs> |
| Actuator (prod, внутри сети Compose) | `docker compose exec -T app wget -qO- localhost:9091/actuator/health` (`/health/liveness`, `/health/readiness`, `/info`, `/metrics`, `/prometheus`) |
| Actuator (dev) | <http://localhost:8080/actuator/health> |
| Prometheus | <http://localhost:9090> (цели — `/targets`) |
| Grafana | <http://localhost:3000> → Dashboards → Библиотека → «Библиотека — ЛР 9» |
| WebSocket (STOMP, JWT в CONNECT) | `ws://localhost:8081/ws` через nginx: `/topic/loans`, `/user/queue/notifications` |
| Обложка книги | `http://localhost:8081/api/books/{isbn}/cover` (`?size=small`) |
| Внешний сервис | `https://openlibrary.org/isbn/{isbn}.json` |

Порты — умолчания из `.env.example`; на компьютере автора они сдвинуты (интерфейс 8093, API 8094), потому что одновременно запущены стеки других лаб.

## Роли и права доступа

| Запрос | Аноним | READER | LIBRARIAN | ADMIN |
|---|:-:|:-:|:-:|:-:|
| `POST /api/auth/register`, `/login`, `/refresh` | ✅ | ✅ | ✅ | ✅ |
| `POST /api/auth/logout` | 401 | ✅ | ✅ | ✅ |
| Swagger UI, `/v3/api-docs/**` (dev) | ✅ | ✅ | ✅ | ✅ |
| `GET /api/books/**` (в т. ч. `…/details`, `…/cover`) | ✅ | ✅ | ✅ | ✅ |
| `POST /api/books/details/batch` | ✅ | ✅ | ✅ | ✅ |
| `POST/PUT/DELETE /api/books/**` (в т. ч. обложки, импорт) | 401 | 403 | ✅ | ✅ |
| `/api/readers/**` | 401 | 403 | ✅ | ✅ |
| `GET /api/loans/{id}` | 401 | только своя | ✅ | ✅ |
| остальные `/api/loans/**`, `/api/reports/**` | 401 | 403 | ✅ | ✅ |
| `/api/admin/**`, `/api/persons/**` | 401 | 403 | 403 | ✅ |
| `/api/me/**` (в т. ч. **ЛР 10:** `/api/me/reservations`, `/api/me/fines`) | 401 | ✅ | 403 | 403 |
| **ЛР 10:** `/api/reservations/**` (очереди броней) | 401 | 403 | ✅ | ✅ |
| **ЛР 10:** `/api/fines/**` (список, оплата), `/api/reports/fines` | 401 | 403 | ✅ | ✅ |
| **ЛР 10:** `/api/admin/audit` | 401 | 403 | 403 | ✅ |
| **ЛР 9:** `/actuator/health`, `/actuator/health/**` | ✅ статус | ✅ статус | ✅ статус | ✅ + детали |
| **ЛР 9:** `/actuator/info`, `/actuator/metrics/**` | 401 | 403 | 403 | ✅ |
| **ЛР 9:** `/actuator/prometheus` на порту управления 9091 | ✅ | ✅ | ✅ | ✅ |
| остальные пути | 401 | ✅ (404, если пути нет) | ✅ | ✅ |

**Учётные записи для демонстрации.** На пустой БД готовых учёток нет, их создаёт скрипт
`docs/lab10-vue/demo.sh` (суффикс задаётся переменной `SUFFIX`, по умолчанию — 4 цифры времени):

| Учётная запись | Роль | Пароль | Откуда |
|---|---|---|---|
| значение `ADMIN_USERNAME` (в `.env.example` — `admin`) | ADMIN | из `ADMIN_PASSWORD` в `.env` (в документации не приводится) | создаётся при старте |
| `librarian<SUFFIX>` | LIBRARIAN | `Demo12345` | `POST /api/admin/librarians` |
| `alice<SUFFIX>` (STUDENT) | READER | `Demo12345` | `POST /api/auth/register` |
| `bob<SUFFIX>` (GUEST) | READER | `Demo12345` | `POST /api/auth/register` |

Читатели R-00001…R-00003 из начальных данных (V2) учётных записей не имеют.

Набор демо-данных с бронями и штрафами для показа хранится у автора локально (`docs/lab10-vue/08_ЗАДАНИЕ_6_ДЕМОНСТРАЦИЯ.md`, вариант Б); в репозиторий учётки с паролями не попадают.

**Как получить токен:**

```bash
TOKEN=$(curl -s -X POST localhost:8080/api/auth/login -H 'Content-Type: application/json' \
  -d "{\"username\":\"$ADMIN_USERNAME\",\"password\":\"$ADMIN_PASSWORD\"}" | jq -r .accessToken)
curl localhost:8080/api/readers -H "Authorization: Bearer $TOKEN"
docker compose exec -T app wget -qO- --header "Authorization: Bearer $TOKEN" localhost:9091/actuator/info
```

**Веб-страницы (Vue).** Маршрут с ролями проверяется перед переходом (`router.js` + `access.js`): без входа — на `/login` с возвратом, без прав — страница 403. Это удобство интерфейса; настоящая проверка — на сервере (401/403 из API). Пункты меню и кнопки, недоступные роли, не выводятся.

| Страница | Аноним | READER | LIBRARIAN | ADMIN |
|---|:-:|:-:|:-:|:-:|
| `/login`, `/register` | ✅ | → `/books` | → `/books` | → `/books` |
| `/books`, `/books/{isbn}` | ✅ | ✅ (ЛР 10: «Забронировать», своя бронь) | ✅ (ЛР 10: очередь, «Загрузить обложку») | ✅ |
| `/books/new`, `/books/{isbn}/edit`, удаление | → вход | 403 | ✅ | ✅ |
| `/loans` (ЛР 10: + неоплаченные штрафы, «Отметить оплату»), `/reports` (+ штрафы по месяцам) | → вход | 403 | ✅ | ✅ |
| `/me/loans` (ЛР 10: + брони с отменой, штрафы) | → вход | ✅ | 403 | 403 |
| **ЛР 10:** `/admin/audit` (журнал, пункт меню «Журнал») | → вход | 403 | 403 | ✅ |
| `/ws`: `/topic/loans` / `/user/queue/notifications` | — | — / ✅ | ✅ / — | ✅ / — |

## API


| Метод | Путь | Роль | Тело | Успех | Ошибки |
|---|---|---|---|---|---|
| POST | `/api/auth/register` | все | `username, password, fullName, category` | 201 | 400, 409 |
| POST | `/api/auth/login` | все | `username, password` | 200 | 400, 401 |
| POST | `/api/auth/refresh` | все | `refreshToken` | 200 | 400, 401 |
| POST | `/api/auth/logout` | вошедший | — | 204 | 401 |
| POST | `/api/admin/librarians` | ADMIN | `username, password` | 201 | 400, 401, 403, 409 |
| GET | `/api/me` | READER | — | 200 | 401, 403 |
| GET | `/api/me/loans` | READER | — | 200 | 401, 403 |
| **GET** | **`/api/me/reservations`** (ЛР 10) | READER | — | 200 | 401, 403 |
| **POST** | **`/api/me/reservations`** (ЛР 10) | READER | `isbn` | 201 | 400, 401, 403, 404, 409 |
| **DELETE** | **`/api/me/reservations/{id}`** (ЛР 10) | READER | — | 200 (`CANCELLED`) | 401, 403, 404, 409 |
| **GET** | **`/api/me/fines`** (ЛР 10) | READER | — | 200 | 401, 403 |
| **GET** | **`/api/reservations?isbn=`** (ЛР 10) | LIBRARIAN, ADMIN | — | 200 | 401, 403, 404 |
| **GET** | **`/api/fines?cardNumber&unpaid`** (ЛР 10) | LIBRARIAN, ADMIN | — | 200 | 401, 403 |
| **POST** | **`/api/fines/{id}/pay`** (ЛР 10) | LIBRARIAN, ADMIN | — | 200 | 401, 403, 404, 409 |
| **GET** | **`/api/reports/fines?year=`** (ЛР 10) | LIBRARIAN, ADMIN | — | 200 | 400, 401, 403 |
| **GET** | **`/api/admin/audit?username&action&from&to&page&size`** (ЛР 10) | ADMIN | — | 200 | 400, 401, 403 |
| GET | `/api/books?q&page&size&sort` | все | — | 200 | 400 |
| GET | `/api/books/search?title&author&yearFrom&yearTo&available` | все | — | 200 | 400 |
| **GET** | **`/api/books/catalog?title&author&page&size&sort`** (Vue) | все | — | 200 | 400 |
| GET | `/api/books/{isbn}` | все | — | 200 | 400, 404 |
| POST | `/api/books` | LIBRARIAN, ADMIN | `isbn, title, authors[], year, copies` | 201 | 400, 401, 403, 409 |
| PUT | `/api/books/{isbn}` | LIBRARIAN, ADMIN | `title, year, copies, version` | 200 | 400, 401, 403, 404, 409 |
| DELETE | `/api/books/{isbn}` | LIBRARIAN, ADMIN | — | 204 | 401, 403, 404, 409 (активные выдачи или, с ЛР 10, брони) |
| **GET** | **`/api/books/{isbn}/details`** | все | — | 200 | 400, 404, 502, 504 |
| **POST** | **`/api/books/details/batch`** | все | `isbns[]` (1–20) | 200 | 400 |
| **PUT** | **`/api/books/{isbn}/cover`** | LIBRARIAN, ADMIN | multipart, поле `file` | 204 | 400, 401, 403, 404, 413, 415 |
| **GET** | **`/api/books/{isbn}/cover?size=small`** | все | — | 200 | 400, 404 |
| **DELETE** | **`/api/books/{isbn}/cover`** | LIBRARIAN, ADMIN | — | 204 | 401, 403, 404 |
| **POST** | **`/api/books/import`** | LIBRARIAN, ADMIN | multipart, поле `file` (CSV) | 200 | 401, 403, 415 |
| GET | `/api/readers` | LIBRARIAN, ADMIN | — | 200 | 401, 403 |
| GET | `/api/readers/{cardNumber}` | LIBRARIAN, ADMIN | — | 200 | 401, 403, 404 |
| POST | `/api/readers` | LIBRARIAN, ADMIN | `cardNumber, fullName, category` | 201 | 400, 401, 403, 409 |
| GET | `/api/readers/{cardNumber}/loans` | LIBRARIAN, ADMIN | — | 200 | 401, 403, 404 |
| GET | `/api/loans?cardNumber&status&from&to&page&size` | LIBRARIAN, ADMIN | — | 200 | 400, 401, 403 |
| GET | `/api/loans/{id}` | LIBRARIAN, ADMIN, владелец | — | 200 | 401, 403, 404 |
| POST | `/api/loans` | LIBRARIAN, ADMIN | `cardNumber, isbn` | 201 | 400, 401, 403, 404, 409 |
| POST | `/api/loans/batch` | LIBRARIAN, ADMIN | `cardNumber, isbns[]` | 201 | 400, 401, 403, 404, 409 |
| POST | `/api/loans/{id}/return` | LIBRARIAN, ADMIN | — | 200 | 401, 403, 404, 409 |
| GET | `/api/reports/top?n=5` | LIBRARIAN, ADMIN | — | 200 | 400, 401, 403 |
| GET | `/api/reports/by-category` | LIBRARIAN, ADMIN | — | 200 | 401, 403 |
| GET | `/api/reports/authors` | LIBRARIAN, ADMIN | — | 200 | 401, 403 |
| **GET** | **`/api/reports/views`** | LIBRARIAN, ADMIN | — | 200 | 401, 403 |
| **GET** | **`/api/reports/files`** | LIBRARIAN, ADMIN | — | 200 | 401, 403 |
| **GET** | **`/api/reports/files/{name}`** | LIBRARIAN, ADMIN | — | 200 (attachment) | 400, 401, 403, 404 |
| GET | `/api/persons?page&size` | ADMIN | — | 200 | 401, 403 |
| GET | `/api/persons/{id}` | ADMIN | — | 200 | 401, 403, 404 |
| POST | `/api/persons` | ADMIN | `name, age, inn` | 201 | 400, 401, 403, 409 |
| PUT | `/api/persons/{id}` | ADMIN | `name, age` | 200 | 400, 401, 403, 404 |
| DELETE | `/api/persons/{id}` | ADMIN | — | 204 | 401, 403, 404 |
| **GET** | **`/actuator/health`**, `/health/liveness`, `/health/readiness` (ЛР 9) | все (детали — ADMIN) | — | 200 | 503 (DOWN) |
| **GET** | **`/actuator/info`** (ЛР 9) | ADMIN | — | 200 | 401, 403 |
| **GET** | **`/actuator/metrics`, `/actuator/metrics/{name}?tag=k:v`** (ЛР 9) | ADMIN | — | 200 | 401, 403, 404 |
| **GET** | **`/actuator/prometheus`** (ЛР 9, порт 9091) | все на порту управления | — | 200 | 401 на основном порту |

Каждый ответ содержит заголовок `X-Request-Id`. Основные сценарии ЛР 10 (ответы сняты с контейнера обычной ЛР 10 2026-12-08; бэкенд варианта на Vue тот же, прогон `docs/lab10-vue/demo.sh` 13.12.2026 дал те же коды и тела; токены получены входом `POST /api/auth/login`):

```bash
B=http://localhost:8080          # APP_PORT из .env
# 1. Читатель бронирует книгу без свободных экземпляров → 201
curl -s -X POST $B/api/me/reservations -H "Authorization: Bearer $BOB" -H 'Content-Type: application/json' -d '{"isbn":"9780134685991"}'
# {"id":1,"isbn":"9780134685991","title":"Effective Java","cardNumber":"R-00005","readerName":"Боб Демо","status":"WAITING","createdAt":"2026-12-07T21:19:17.224311965Z","heldUntil":null,"position":1}

# 2. Возврат книги другим читателем → у брони статус HELD, читателю уходит уведомление
curl -s -X POST $B/api/loans/1/return -H "Authorization: Bearer $LIB"
curl -s $B/api/me/reservations -H "Authorization: Bearer $BOB"
# [{"id":1,…,"status":"HELD",…,"heldUntil":"2026-12-09","position":null}]   (день возврата + 2)

# 3. Закреплённый экземпляр другому читателю не выдаётся → 409
curl -s -X POST $B/api/loans -H "Authorization: Bearer $LIB" -H 'Content-Type: application/json' -d '{"cardNumber":"R-00004","isbn":"9780134685991"}'
# {"detail":"Свободные экземпляры книги «Effective Java» закреплены за читателями из очереди броней","instance":"/api/loans","status":409,"title":"Conflict","requestId":"…"}

# 4. Штраф после возврата с просрочкой (11 дней × 5,00 сом)
curl -s $B/api/me/fines -H "Authorization: Bearer $ALICE"
# [{"id":1,"loanId":3,"cardNumber":"R-00004","isbn":"9780134685991","title":"Effective Java","daysOverdue":11,"amount":55.00,"accruedOn":"2026-12-07","paidOn":null,"paid":false}]

# 5. Шестое правило → 409
curl -s -X POST $B/api/loans -H "Authorization: Bearer $LIB" -H 'Content-Type: application/json' -d '{"cardNumber":"R-00004","isbn":"9780134685991"}'
# {"detail":"У читателя R-00004 есть неоплаченные штрафы — выдача невозможна до оплаты","instance":"/api/loans","status":409,"title":"Conflict","requestId":"…"}

# 6. Оплата библиотекарем → 200 (читателю — 403, повторно — 409)
curl -s -X POST $B/api/fines/1/pay -H "Authorization: Bearer $LIB"
# {"id":1,…,"amount":55.00,"accruedOn":"2026-12-07","paidOn":"2026-12-07","paid":true}

# 7. Отчёт по штрафам за год
curl -s "$B/api/reports/fines?year=2026" -H "Authorization: Bearer $LIB"
# {"year":2026,"months":[{"month":1,"accrued":0.00,"paid":0.00},…,{"month":12,"accrued":55.00,"paid":55.00}],"totalAccrued":55.00,"totalPaid":55.00}

# 8. Журнал действий (только ADMIN)
curl -s "$B/api/admin/audit?action=FINE_PAID" -H "Authorization: Bearer $ADMIN"
# {"content":[{"id":11,"createdAt":"2026-12-07T21:19:17.885840Z","username":"librarian1","action":"FINE_PAID","entityType":"FINE","entityId":"1","description":"Оплачен штраф 55.00 сом, читатель R-00004, книга «Effective Java»"}],"page":0,"size":20,"totalElements":1,"totalPages":1}

# 9. Метрика отказов из-за штрафов (Actuator, порт управления)
docker compose exec -T app wget -qO- --header "Authorization: Bearer $ADMIN" "localhost:9091/actuator/metrics/library.loans.rejected?tag=reason:unpaid_fines"
# {"availableTags":[],"description":"Количество отказов в выдаче","measurements":[{"statistic":"COUNT","value":1.0}],"name":"library.loans.rejected"}
```

Все эндпоинты с полными ответами (заголовки и тела, включая ошибки), Actuator, веб-страницы —
[`docs/lab10/API_EXAMPLES.md`](docs/lab10/API_EXAMPLES.md); примеры ЛР 9 (журнал, `X-Request-Id`,
Prometheus) — там же, разделы 15–17.

## Формат ошибок

Ошибки — `application/problem+json` (RFC 9457); с ЛР 9 у каждой есть `requestId` (совпадает с
заголовком `X-Request-Id` и полем `requestId` в журнале):

```json
{"detail":"Книга с ISBN 9780000000002 не найдена в каталоге","instance":"/api/books/9780000000002","status":404,"title":"Not Found","requestId":"demo-lab9-001"}
```

| Исключение | Код |
|---|---|
| `MethodArgumentNotValidException` (`@Valid`), `IllegalArgumentException` (неверный ISBN, номер билета, имя файла отчёта вне каталога, год отчёта вне 2000–2100, период журнала), `InvalidSortException`, нечитаемый JSON, **нет или неверный параметр запроса** (ЛР 10: по-русски, с `requestId`) | 400 |
| `AuthenticationException`: нет токена, истёк, чужая подпись, неверный вход, недействительный refresh (+ `WWW-Authenticate: Bearer`) | 401 |
| `AccessDeniedException`: не та роль, `@PreAuthorize` отказал | 403 |
| `NotFoundException` (в т. ч. нет обложки, нет файла отчёта, Open Library не знает книгу) | 404 |
| `BookUnavailableException` (нет экземпляров, в т. ч. закреплены за бронями), `LimitExceededException`, `OverdueException`, **`UnpaidFinesException`** (ЛР 10, правило 6), **`ReservationException`** (ЛР 10: есть свободные, повтор, > 3), `IllegalStateException` (повторная оплата, книга с бронями), `ObjectOptimisticLockingFailureException` (конфликт версии, в т. ч. двойной возврат), `DataIntegrityViolationException` | 409 |
| `MaxUploadSizeExceededException` — файл больше 2 МБ (ЛР 7) | 413 |
| `UnsupportedFileTypeException` — не PNG/JPEG по содержимому (ЛР 7); запрос не `multipart/form-data` | 415 |
| `ExternalServiceException` — Open Library ответил 5xx/неожиданно или недоступен (ЛР 7) | 502 |
| `ExternalServiceTimeoutException` — Open Library не ответил вовремя (ЛР 7) | 504 |
| любое другое (текст не раскрывается) | 500 |

Исключение из правила: запросы с `..` или закодированными `/` и `.` в пути отклоняются до
контроллера firewall'ом Spring Security и Tomcat — тоже 400, но тело не ProblemDetail
(подробности — `docs/lab7/LAB7_COMPLETE_GUIDE.md`, глава 7.5).

## Тесты

```bash
./mvnw clean verify     # компиляция с -Xlint:all (ошибка при предупреждении), тесты, JaCoCo, порог 70 % строк
```

| Класс | Вид | Тестов | Что проверяет |
|---|---|---:|---|
| **`ReservationServiceTest`** (ЛР 10) | unit + Mockito | 16 | правила брони (свободные, повтор, > 3, на руках), закрепление первого + событие, отмена, истечение, место в очереди, запрещённые переходы |
| **`ReservationIntegrationTest`** (ЛР 10) | `@SpringBootTest` + MockMvc + Testcontainers | 3 | «возврат → закрепление → уведомление только держателю → 409 другому → выдача держателю», истечение, отмена, роли, `available`, удаление книги с бронями |
| **`FineServiceTest`** (ЛР 10) | unit + Mockito, `@ParameterizedTest` | 12 | ставки категорий, начисление, оплата, 404, повторная, фильтры |
| **`FineIntegrationTest`** (ЛР 10) | `@SpringBootTest` + Testcontainers | 2 | возврат с просрочкой → штраф → 409 → оплата → выдача; отчёт по месяцам; возврат в срок |
| **`AuditIntegrationTest`** (ЛР 10) | `@SpringBootTest` + Testcontainers | 1 | все действия и авторы записей, **откат пакетной выдачи — записей нет**, фильтры, 400/403, страница |
| `AppPropertiesTest` (ЛР 9) | `ApplicationContextRunner` | 7 | связывание всех `app.*`, отказ при пустом/коротком секрете, пустом пароле, неверном cron, URL, тайм-ауте; секреты не в `toString` и не в сообщении |
| `ProfilesIntegrationTest` (ЛР 9) | 2 контекста + Testcontainers | 2 | dev: SQL, DEBUG, Swagger 200, graceful 20 с; prod: без SQL, INFO, ECS, Swagger 404 |
| `OperationsIntegrationTest` (ЛР 9) | `@SpringBootTest` + MockMvc + Testcontainers | 15 | health с деталями и без, readiness без Open Library, info, отказы в ProblemDetail, метрики через REST, `X-Request-Id`, requestId в 400/401/403/404, строка журнала, секреты не пишутся |
| `ManagementPortIntegrationTest` (ЛР 9) | `RANDOM_PORT`, `management.server.port=0` | 5 | Actuator только на порту управления, правила безопасности там же, prometheus без токена только там |
| `OpenLibraryHealthIndicatorTest` (ЛР 9) | unit + `MockRestServiceServer` | 5 | UP/DOWN, время ответа, кэш 30 с |
| `LoanMetricsTest` (ЛР 9) | unit + `SimpleMeterRegistry` | 6 | счётчики с нулём, после commit, откат не считается, отказы, Gauge |
| `OpenLibraryClientTest` | unit + `MockRestServiceServer` | 8 | разбор ответа, 404, 503, тайм-аут, отказ соединения; Timer с `outcome` (ЛР 9) |
| `OpenLibraryCacheTest` | `@SpringJUnitConfig` + Caffeine | 1 | повтор и повторный 404 — из кэша |
| `OpenLibraryRetryTest` | `@SpringJUnitConfig` + `@EnableResilientMethods` | 6 | число попыток: успех, 404, 503×3, 503-502-200, тайм-аут, 400 |
| `BookDetailsServiceTest` | unit + Mockito | 4 | параллельно vs последовательно, отказ и тайм-аут одного ISBN; перенос MDC (ЛР 9) |
| `BookDetailsControllerTest` | `@WebMvcTest` | 7 | 200/404/502/504, пакет без токена, валидация |
| `ViewCounterRaceTest` | unit, 50 потоков | 3 | гонка `HashMap` (< 1000), `ConcurrentHashMap` (= 1000) |
| `LastCopyRaceTest` | `@SpringBootTest` + Testcontainers | 2 | ≤ 1 выдачи последнего экземпляра (10 раундов); ЛР 10: двойной возврат — один штраф и одна запись журнала |
| `CoverServiceTest` | unit | 3 | сигнатуры PNG/JPEG |
| `CoverThumbnailerTest` | unit | 4 | масштабирование 200 px, испорченный файл |
| `BookFilesIntegrationTest` | `@SpringBootTest(RANDOM_PORT)` + Testcontainers | 8 | обложки, 415, 404, 413 на Tomcat, импорт, миниатюра в фоне |
| `OverdueReportServiceTest` | unit + `@TempDir` | 9 | формат отчёта, список, 6 вариантов обхода каталогов |
| `ReportFilesControllerTest` | `@WebMvcTest` | 4 | список и скачивание, обход, 404 |
| `SecurityMatrixTest` | `@ParameterizedTest` + `@CsvSource` | 92 | матрица «роль — эндпоинт — код» (ЛР 10: + журнал, штрафы, брони; Vue: `/api/books/catalog`) |
| `AuthIntegrationTest` | `@SpringBootTest` + настоящие JWT | 22 | вход, токены, 401/403, владелец выдачи, refresh/logout |
| `LibraryServiceTest` | unit + Mockito | 18 | шесть правил выдачи, возврат, правка и удаление книги с учётом броней (ЛР 10), метрики |
| `BookControllerTest` | `@WebMvcTest` | 10 | контроллер книг, ProblemDetail |
| `RepositoryTest` | `@DataJpaTest` + Testcontainers | 20 | репозитории, миграции V1–V11 |
| `LibraryApiIntegrationTest` | `@SpringBootTest` + Testcontainers | 25 | сценарии REST ЛР 3–5; Vue: каталог ищет по части имени автора, `/search` — по точному |
| `EntitiesValidationTest` | unit | 20 | инварианты сущностей |
| `WebSocketIntegrationTest` | `@SpringBootTest(RANDOM_PORT)` + STOMP-клиент | 6 | `/topic/loans` после фиксации, читателю тема закрыта, личная очередь только владельцу, CONNECT без JWT отклоняется, рукопожатие с чужого адреса отклоняется |
| `DueSoonNotifierTest` | unit + Mockito | 1 | напоминание только читателю с учётной записью |
| `JwtRolesConverterTest`, `AdminInitializerTest` | unit | 1 + 3 | роли в JWT, администратор при старте |
| `BookCsvImporterTest` | unit | 1 | разбор CSV формата ЛР 2 (перенесён из тестов ЛР 1–2) |
| `DemoDataInitializerIntegrationTest` | `@SpringBootTest` + профиль `demo` + Testcontainers | 2 | демо-учётки и выданная книга при старте, настоящий вход `reader` и бронь, повторное восстановление без дублей, досрочный возврат без штрафа |
| **Итого бэкенд** | | **354** | |
| `frontend/src/logic.test.js` | Vitest | 9 | разбор JWT, цвет корешка, доступ к маршрутам по ролям (в т. ч. журнал только ADMIN), даты и склонения, формат денег |

Покрытие (JaCoCo): строки **92,0 %** (1516 из 1648); порог ЛР 10 — **70 % строк** (и 60 % инструкций и
ветвей). По пакетам: `entity` 90,2 %, `repository` 99,1 %, `service` 91,7 %, `web` 92,5 % строк. Отчёт: `target/site/jacoco/index.html`. Open Library в тестах не вызывается
(`MockRestServiceServer`, `@MockitoBean`); в surefire заданы тестовые `JWT_SECRET`, `ADMIN_*`, `DB_PASSWORD` и тайм-аут соединения с БД 10 с (на загруженной машине 3 с не хватало Flyway при старте контекста).

## Сценарий проверки лабы (демонстрация)

> Как объяснить преподавателю, что сделано и как это работает, — [`docs/lab10-vue/11_КАК_ОБЪЯСНИТЬ_ПРЕПОДАВАТЕЛЮ.md`](docs/lab10-vue/11_КАК_ОБЪЯСНИТЬ_ПРЕПОДАВАТЕЛЮ.md).
> Полная таблица «шаг → команда → ожидаемый результат» с результатами реального прогона — [`docs/lab10-vue/08_ЗАДАНИЕ_6_ДЕМОНСТРАЦИЯ.md`](docs/lab10-vue/08_ЗАДАНИЕ_6_ДЕМОНСТРАЦИЯ.md).

Это задание 6 методички. Нужен Docker, время — 5–10 минут, команды выполняются в папке проекта.

1. **Пустая БД.**
   ```bash
   cp .env.example .env   # заполнить секреты
   docker compose up --build -d
   docker compose ps      # db, app, web — (healthy)
   ```
   Если стек уже запускался, для пустой БД — другое имя проекта Compose: `COMPOSE_PROJECT_NAME=library-demo docker compose up --build -d`.
2. **Весь REST-сценарий одной командой:** `bash docs/lab10-vue/demo.sh` — регистрация, вход админа и библиотекаря, книга с обложкой и Open Library, выдача, бронь, возврат и закрепление, штраф, отказ, оплата, отчёты, журнал, метрики, health. Перед возвратом скрипт ждёт Enter, чтобы открыть браузер.
3. **В браузере** (<http://localhost:8081>), два окна — читатель и библиотекарь:
   - читатель: «Регистрация» → вход; карточка книги без свободных экземпляров → «Забронировать» → «1 место в очереди»;
   - библиотекарь: «Каталог» → «Добавить книгу» → карточка → «Загрузить обложку»; «Выдачи» → выдать, затем «Принять» у книги, на которую есть бронь;
   - у читателя **сразу** всплывает «Книга … закреплена за вами до …», на «Мои книги» бронь зелёная «Отложена для вас до …»;
   - возврат просроченной книги → «начислен штраф»; выдача этому читателю → «есть неоплаченные штрафы»; «Отметить оплату» → выдача проходит;
   - «Отчёты» → «Штрафы за год»; вход администратора → «Журнал» → фильтр по действию.
4. **Метрики и состояние:** `docker compose exec -T app wget -qO- localhost:9091/actuator/health/readiness` → `UP`; Grafana <http://localhost:3000>.
5. **Качество:** `./mvnw clean verify` → 354 теста, `BUILD SUCCESS`, «All coverage checks have been met»; `cd frontend && npm test` → 9 тестов.

## Решение проблем

| Симптом | Причина и решение |
|---|---|
| `DB_PASSWORD не задан в .env` / `GRAFANA_ADMIN_PASSWORD не задан в .env` при `docker compose up` | заполните переменную в `.env` |
| `env file …/.env not found` | `cp .env.example .env` и заполнить |
| `APPLICATION FAILED TO START … Property: app.jwt.secret …` | `JWT_SECRET` пустой или короче 32 символов: `openssl rand -base64 48` |
| `Could not resolve placeholder 'DB_PASSWORD'` при `./mvnw spring-boot:run` | нет `.env` в рабочем каталоге или в нём нет `DB_PASSWORD` |
| `password authentication failed for user "library"` | том БД создан с другим паролем (пароль задаётся при первом создании тома): верните прежний `DB_PASSWORD` или (**удалит данные**) `docker compose down -v` |
| `Bind for 127.0.0.1:6767 failed: port is already allocated` | порт занят (например, контейнером ЛР 4–8): другой `DB_PORT` в `.env` |
| `app` долго `(health: starting)` / `unhealthy` | `docker compose logs app` — ошибка старта; healthcheck ждёт до 60 с + 5 × 10 с |
| `prometheus` не стартует: `dependency failed to start … is unhealthy` | сначала починить `app` (см. выше) |
| `/actuator/...` на 8080 → 404 | в prod Actuator на порту 9091 внутри сети: `docker compose exec -T app wget -qO- localhost:9091/actuator/health` |
| `/actuator/health` → 503 `DOWN` | Open Library недоступна (составляющая `openLibrary`), приложение исправно: смотрите `/actuator/health/readiness` |
| `/swagger-ui.html` → 404 в Docker | в prod Swagger выключен; запустите локально (dev) |
| В `.env` `SPRING_PROFILES_ACTIVE=prod`, а локально всё равно dev | Spring не берёт профиль из `.env`: `export SPRING_PROFILES_ACTIVE=prod` |
| `permission denied … /var/run/docker.sock` | `sudo usermod -aG docker $USER`, перелогиниться |
| Тесты: `Could not find a valid Docker environment` | Testcontainers не видит Docker: запустить Docker, проверить `docker ps` |
| `GET …/details` → 502 `Open Library недоступен` при локальном запуске | DNS хоста не разрешает `openlibrary.org` (в контейнере работает): `-Djdk.net.hosts.file` (см. `docs/lab7`) |
| 401 на всех запросах с токеном | токен истёк (15 мин) — новый `POST /api/auth/login` или `/api/auth/refresh` |
| `GET …/details` → 502 `Open Library недоступен: UnresolvedAddressException` в Docker | DNS-сервер хоста не разрешает `openlibrary.org` (SERVFAIL); проверить `resolvectl query openlibrary.org`; сменить DNS или показать 502 как обработку отказа внешнего сервиса |
| Точка WebSocket в шапке серая, уведомления не приходят | адрес страницы не в `APP_WEB_ALLOWED_ORIGINS`: значение должно совпадать с адресом интерфейса (`http://localhost:${WEB_PORT}`), затем `docker compose up -d app` |
| `web` не стартует: `dependency failed … app is unhealthy` | сначала починить `app`: `docker compose logs app` |
| Интерфейс открыт, но после F5 на `/books/…` — 404 | открыт не через nginx (например, `dist/` напрямую); nginx в `frontend/nginx.conf` отдаёт `index.html` для всех путей SPA |
| `npm run dev`: запросы `/api` → 502/ECONNREFUSED | бэкенд не запущен на `:8080`; задайте `BACKEND_URL=http://localhost:<APP_PORT> npm run dev` |
| Даты выдач «вчерашние» | контейнер в UTC: в `.env` должен быть `TZ=Asia/Bishkek` (ЛР 10, есть в `.env.example`) |
| 409 «Свободные экземпляры … закреплены за читателями из очереди броней» | экземпляр ждёт держателя брони 3 дня; выдайте его держателю или дождитесь ночного снятия |
| `DELETE /api/books/{isbn}` → 409 «есть активные брони» | сначала читатели отменяют брони (или они выполняются/истекают) |
| Сборка падает `warnings found and -Werror specified` | ЛР 10: любое предупреждение компилятора — ошибка; исправьте место из вывода `[WARNING]` |
| `Rule violated for bundle library: lines covered ratio is …, but expected minimum is 0.70` | новый код без тестов: добавьте тесты |

## Документация

**Вариант на Vue** (по файлу на тему, схемы mermaid):

| Файл | О чём |
|---|---|
| [`docs/lab10-vue/00_ОГЛАВЛЕНИЕ.md`](docs/lab10-vue/00_ОГЛАВЛЕНИЕ.md) | оглавление ЛР 10 |
| [`01_КАК_ЗАПУСТИТЬ_И_РАБОТАТЬ.md`](docs/lab10-vue/01_КАК_ЗАПУСТИТЬ_И_РАБОТАТЬ.md) | `.env`, Compose, адреса, тесты, разработка фронтенда |
| [`02_ЧТО_СДЕЛАНО_И_АРХИТЕКТУРА.md`](docs/lab10-vue/02_ЧТО_СДЕЛАНО_И_АРХИТЕКТУРА.md) | контейнеры, путь запроса, карта изменений |
| [`03_ЗАДАНИЕ_1_БРОНИРОВАНИЕ.md`](docs/lab10-vue/03_ЗАДАНИЕ_1_БРОНИРОВАНИЕ.md) | брони: состояния, правила, закрепление, уведомление |
| [`04_ЗАДАНИЕ_2_ШТРАФЫ.md`](docs/lab10-vue/04_ЗАДАНИЕ_2_ШТРАФЫ.md) | штрафы: `BigDecimal`, шестое правило, отчёт SQL |
| [`05_ЗАДАНИЕ_3_ЖУРНАЛ.md`](docs/lab10-vue/05_ЗАДАНИЕ_3_ЖУРНАЛ.md) | журнал действий: транзакция, фильтры, страница админа |
| [`06_ЗАДАНИЕ_4_КАЧЕСТВО.md`](docs/lab10-vue/06_ЗАДАНИЕ_4_КАЧЕСТВО.md) | тесты, покрытие, слои, ProblemDetail |
| [`07_ЗАДАНИЕ_5_README.md`](docs/lab10-vue/07_ЗАДАНИЕ_5_README.md) | где в README каждый пункт методички |
| [`08_ЗАДАНИЕ_6_ДЕМОНСТРАЦИЯ.md`](docs/lab10-vue/08_ЗАДАНИЕ_6_ДЕМОНСТРАЦИЯ.md) | сценарий демонстрации и результаты прогона |
| [`09_ЭКРАНЫ_VUE.md`](docs/lab10-vue/09_ЭКРАНЫ_VUE.md) | новые экраны: как устроены во Vue и почему так выглядят |
| [`10_КОНТРОЛЬНЫЕ_ВОПРОСЫ.md`](docs/lab10-vue/10_КОНТРОЛЬНЫЕ_ВОПРОСЫ.md) | ответы на 10 контрольных вопросов |
| [`11_КАК_ОБЪЯСНИТЬ_ПРЕПОДАВАТЕЛЮ.md`](docs/lab10-vue/11_КАК_ОБЪЯСНИТЬ_ПРЕПОДАВАТЕЛЮ.md) | речь на минуту, план показа, частые вопросы |
| [`docs/lab10-vue/demo.sh`](docs/lab10-vue/demo.sh) | демонстрация через REST одной командой |
| [`docs/lab9-vue/`](docs/lab9-vue/00_ОГЛАВЛЕНИЕ.md) | ЛР 9 на Vue: Docker, профили, мониторинг, фронтенд в Docker |
| [`docs/lab8-vue/`](docs/lab8-vue/00_ОГЛАВЛЕНИЕ.md), [`VUE_GUIDE.md`](docs/lab8-vue/VUE_GUIDE.md) | ЛР 8 на Vue: каждое задание отдельно; Vue 3 с нуля |
| [`HANDOFF.md`](HANDOFF.md) | состояние переделки ЛР 8–10 на Vue |

**Обычные лабы** (бэкенд тот же; страницы в `docs/lab8`, `docs/lab10` — Thymeleaf + HTMX):

| Файл | О чём |
|---|---|
| [`docs/lab10/LAB10_COMPLETE_GUIDE.md`](docs/lab10/LAB10_COMPLETE_GUIDE.md), [`API_EXAMPLES.md`](docs/lab10/API_EXAMPLES.md), [`LAB10_ANSWERS.md`](docs/lab10/LAB10_ANSWERS.md), [`LAB10_DEFENSE.md`](docs/lab10/LAB10_DEFENSE.md) | обычная ЛР 10: руководство, реальные ответы API, контрольные вопросы, защита |
| [`docs/lab9/LAB9_COMPLETE_GUIDE.md`](docs/lab9/LAB9_COMPLETE_GUIDE.md), [`API_EXAMPLES.md`](docs/lab9/API_EXAMPLES.md), [`LAB9_ANSWERS.md`](docs/lab9/LAB9_ANSWERS.md) | ЛР 9 |
| [`docs/lab8/LAB8_COMPLETE_GUIDE.md`](docs/lab8/LAB8_COMPLETE_GUIDE.md), [`API_EXAMPLES.md`](docs/lab8/API_EXAMPLES.md), [`LAB8_ANSWERS.md`](docs/lab8/LAB8_ANSWERS.md) | ЛР 8 (Thymeleaf) |
| [`docs/lab7/LAB7_COMPLETE_GUIDE.md`](docs/lab7/LAB7_COMPLETE_GUIDE.md), [`API_EXAMPLES.md`](docs/lab7/API_EXAMPLES.md), [`LAB7_ANSWERS.md`](docs/lab7/LAB7_ANSWERS.md) | ЛР 7 |
| [`docs/lab6/LAB6_COMPLETE_GUIDE.md`](docs/lab6/LAB6_COMPLETE_GUIDE.md), [`API_EXAMPLES.md`](docs/lab6/API_EXAMPLES.md), [`LAB6_ANSWERS.md`](docs/lab6/LAB6_ANSWERS.md) | ЛР 6 |
| [`docs/lab5/LAB5_COMPLETE_GUIDE.md`](docs/lab5/LAB5_COMPLETE_GUIDE.md) | ЛР 5 |
| [`docs/lab4/LAB4_COMPLETE_GUIDE.md`](docs/lab4/LAB4_COMPLETE_GUIDE.md) | ЛР 4 |
| [`docs/lab3/LAB3_COMPLETE_GUIDE.md`](docs/lab3/LAB3_COMPLETE_GUIDE.md), [`API_EXAMPLES.md`](docs/lab3/API_EXAMPLES.md) | ЛР 3 |

## История лаб

| ЛР | Тема | Репозиторий |
|---|---|---|
| 1–2 | Основы Java, классы и объекты; коллекции, исключения, Stream API, файлы | [`JAVA_LAB_2`](https://github.com/Atambek07/JAVA_LAB_2) |
| 3 | REST API на Spring Boot | [`JAVA_LAB_3`](https://github.com/Atambek07/JAVA_LAB_3) |
| 4 | PostgreSQL: SQL, JDBC и Spring Data JPA | [`JAVA_LAB_4`](https://github.com/Atambek07/JAVA_LAB_4) |
| 5 | Поиск, пагинация и тестирование | [`JAVA_LAB_5`](https://github.com/Atambek07/JAVA_LAB_5) |
| 6 | Spring Security и JWT | [`JAVA_LAB_6`](https://github.com/Atambek07/JAVA_LAB_6) |
| 7 | Внешние сервисы, многопоточность, файлы, фоновые задачи | [`JAVA_LAB_7`](https://github.com/Atambek07/JAVA_LAB_7) |
| 8 | Веб-интерфейс Thymeleaf + HTMX, WebSocket | [`JAVA_LAB_8`](https://github.com/Atambek07/JAVA_LAB_8); на Vue — [`JAVA_LAB_8_VUE`](https://github.com/Atambek07/JAVA_LAB_8_VUE) |
| 9 | Docker, Compose, профили, Actuator, метрики, журналирование | [`JAVA_LAB_9`](https://github.com/Atambek07/JAVA_LAB_9); на Vue — [`JAVA_LAB_9_VUE`](https://github.com/Atambek07/JAVA_LAB_9_VUE) |
| 10 | Итоговый проект (Thymeleaf + HTMX) | [`JAVA_LAB_10`](https://github.com/Atambek07/JAVA_LAB_10) |
| **10 (Vue)** | **Итоговый проект: бронирование, штрафы, журнал действий, качество, демонстрация — интерфейс на Vue 3** | [`JAVA_LAB_10_VUE`](https://github.com/Atambek07/JAVA_LAB_10_VUE) (этот репозиторий) |

## Автор

Абдисаламов Атамбек
