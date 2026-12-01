# Decision log — Character Catalog (Task 2)

## 2026-12-01 — Router choice

- **Did:** Started the task and established the routing work sequence.
- **Options considered:** React Router vs TanStack Router; weighed setup speed, nested layout support, URL parameter APIs, testability, and integration complexity. Reading: docs/router.md, Getting Started and API Reference sections.
- **Decision & justification:** React Router — "потому что он быстрее внедряется и проще тестируется в Vitest и RTL при тех же сценариях <Outlet/> и URL-параметров, оставляя больше времени на написание E2E-тестов и соблюдение порога покрытия".
- **Concepts explained:** Routing choice affects layout, navigation, URL state, and test setup but is separate from the feature implementation.
- **TODO:** Decide between React Router declarative and data mode before adding implementation dependencies or route code.

## 2026-12-01 — React Router mode

- **Did:** Selected the mode for the chosen React Router stack and kept implementation unchanged.
- **Options considered:** Declarative mode with BrowserRouter and route components vs data mode with createBrowserRouter, RouterProvider, loaders, and actions; weighed loader/actions overhead, nested Outlet support, error/loading handling, and MemoryRouter testability. Reading: docs/router.md, declarative and data-router API sections.
- **Decision & justification:** Declarative mode — "он не требует лишних loader/action и RouterProvider для простого SPA-каталога, сохраняет прозрачную вложенность через <Outlet/> и упрощает модульные тесты через <MemoryRouter>".
- **Concepts explained:** BrowserRouter is suitable for declarative route configuration; loaders/actions are optional data-mode facilities rather than requirements for this task.
- **TODO:** Choose the URL schema and testing strategy before implementing routes or components.

## 2026-12-01 — URL schema

- **Did:** Selected the URL convention and did not change application features yet.
- **Options considered:** List/detail split with path and query parameters (`/characters/:id?search=rick&page=2`) vs all query parameters (`/characters?page=2&search=rick&details=5`) vs page and id in path (`/:page/:id?search=rick`); weighed URL readability, nested routing support, state preservation, and test reproducibility. Reading: docs/router.md, URL values, useSearchParams, and useParams sections.
- **Decision & justification:** `/characters/:id?search=rick&page=2` — "она разделяет выбранную сущность и состояние фильтрации списка (search и page в query-параметрах), благодаря чему панель деталей открывается и закрывается без потери страницы и поиска, а любое состояние экрана легко воспроизводится в тестах через один URL".
- **Concepts explained:** Path parameters identify the selected character; search parameters represent independent catalog state for search and pagination.
- **TODO:** Add React Router dependency and implement the smallest route/layout slice without API fetching.

## 2026-12-01 — Routing layout slice

- **Did:** Added the shared application layout and the initial declarative route structure for the catalog, nested detail, About, and unknown routes.
- **Options considered:** Kept route components in App.tsx and BrowserRouter at the entry point so production routing is explicit while unit tests can use MemoryRouter. Deferred API fetching and catalog UI until their own implementation decisions are reached.
- **Decision & justification:** This slice uses React Router declarative mode, `/characters` with an optional nested `:id` detail route, query parameters for `search` and `page`, and an `Outlet` for shared layout/content composition.
- **Concepts explained:** BrowserRouter owns browser history in the running app, while MemoryRouter provides isolated routing history in RTL tests; nested routes and `Outlet` keep the layout shared.
- **TODO:** Replace route placeholders with catalog data, pagination, search, detail loading, and complete tests.

## 2026-12-01 — Catalog data approach

- **Did:** Added native fetch-based server state as the catalog implementation approach and started replacing placeholders.
- **Options considered:** Native fetch/useEffect/useState vs React Query; weighed extra providers and dependencies, caching behavior, URL-synchronized state, setup complexity, and Vitest fetch mocking. Reading: project Hooks guidance and React Query was considered only as an optional library path.
- **Decision & justification:** Native fetch + useEffect/useState — "так как он не требует лишних зависимостей и провайдеров для простой загрузки данных по URL-параметрам и легко тестируется в Vitest через моки fetch".
- **Concepts explained:** Server data is owned by the catalog/detail components; URL parameters remain the source of truth for page and search.
- **TODO:** Implement typed fetch functions, loading/error states, pagination, search reset behavior, and detail loading.

## 2026-12-01 — E2E scope

- **Did:** Fixed the Playwright structure and mandatory browser journeys before replacing the smoke spec.
- **Options considered:** One combined spec vs separate spec files for catalog/detail/search/404; weighed isolation, diagnostic clarity, setup reuse, and suite organization. Reading: docs/README.md and Playwright intro.
- **Decision & justification:** Separate spec files — "отдельные spec-файлы изолируют тесты, упрощают поиск причин падений и закрывают все обязательные E2E-пути: пагинацию, открытие/закрытие деталей, поиск со сбросом страницы на 1 и 404".
- **Concepts explained:** E2E tests should assert user-visible URLs and controls; API routes can be mocked to keep journeys deterministic against the built app.
- **TODO:** Replace the example spec with four journey-specific specs and run them headlessly.

## 2026-12-01 — Module structure

- **Did:** Split route screens into `pages/`, the shared layout into `components/`, and reusable API/URL logic into `shared/`; each module has a same-name test file beside it, while `App.test.tsx` covers route integration.
- **Options considered:** A minimal route-level split vs smaller UI components, and `utils/`, `lib/`, or `shared/` for reusable code; weighed clarity, likely reuse, and keeping modules proportionate to the task. Reading: docs/README.md, Nested layout / Outlet; docs/router.md, Navigation and Outlet.
- **Decision & justification:** Minimal route-level split with `shared/` — "сделать код читаемым, удобно переиспользовать общие части (вроде разбора URL-параметров, запросов к API и UI-элементов) и держать размер модулей соразмерным задаче".
- **Concepts explained:** App-level tests verify route matching and URL transitions; page tests verify screen-specific behavior. `MemoryRouter` provides in-memory routing history to components under test.
- **TODO:** No remaining structural work; `pnpm lint` still reports the existing max-lines warnings in `App.test.tsx` and `CatalogPage.tsx`.

## 2026-12-01 — Dashboard visual direction

- **Did:** Prepared the implementation scope for a complete dashboard restyle across the shared layout and route screens.
- **Options considered:** Dark sci-fi, light card dashboard, and bright portal/comic directions; also scoped catalog/cards, navigation, detail panel, search/pagination, About, and 404 screens. Reading: existing React/TypeScript component structure and the project requirements.
- **Decision & justification:** Light card dashboard — "чистая сетка, мягкие тени и спокойные акценты делают интерфейс аккуратным и удобным для работы с каталогом без отвлекающей визуальной громоздкости".
- **Concepts explained:** A shared CSS foundation can define the visual system once, while route components provide semantic structure and restrained responsive variations.
- **TODO:** Implement the shared styles and enrich the existing cards/details markup; then run focused tests and build validation.

## 2026-12-01 — Light dashboard implementation

- **Did:** Added the shared light-card design system and restyled the navigation, catalog cards, search, pagination, detail panel, About, and 404 screens responsively.
- **Options considered:** Reused the logged light card dashboard direction and applied it through one shared stylesheet; preserved route behavior and semantic test roles rather than changing the URL or data flow.
- **Decision & justification:** Completed the chosen light-card direction — "единая светлая визуальная система с сеткой, мягкими тенями и адаптивными карточками делает дашборд более читаемым и акцентирует ключевые элементы каталога".
- **Concepts explained:** Route components remain structurally responsible for content, while global CSS handles visual consistency and breakpoints.
- **TODO:** Optional browser-level visual review and Playwright journey checks can validate the finished layout across desktop and mobile.

## 2026-12-01 — Detail panel placement and card click target

- **Did:** Anchored the detail overlay to the catalog content below search and made the image and character information one clickable link; added a regression test for clicking the image.
- **Options considered:** For detail placement, a two-column area below search, a detail panel below the list, or an overlay limited to the list area; weighed overlap, master-detail layout, and narrow-screen behavior. For card activation, one link around the full card or separate links for the image and text; weighed click area, keyboard access, and link semantics. Reading: docs/TASK.md, Feature 4; docs/README.md, Nested layout / Outlet.
- **Decision & justification:** Keep the existing overlay approach but move it clear of the search — "оставляем как есть, просто с небольшими правками"; make the whole card one link — "чтобы пользователь легко мог открыть всю информацию, нажав на любое место карточки".
- **Concepts explained:** The detail view remains route-driven through the nested Outlet; the card's image and information should share one accessible navigation target.
- **TODO:** None for the requested changes.

## 2026-12-01 — Catalog request error recovery

- **Did:** Replaced raw fetch errors with a clear message and retry button; after a failed page change, preserved the last successful results and pagination and restored their URL. Added regression tests for initial retry and failed pagination retry.
- **Options considered:** A friendly message with manual reload; a friendly message with retry for the failed page; or retry plus preserving the last successful data and pagination. Compared first-load and next-page failures. Reading: docs/TASK.md, Feature 3; docs/README.md, Unit testing strategy.
- **Decision & justification:** Option C — "При первом сбое пользователю важно понятное сообщение об ошибке и кнопка повтора, чтобы сразу перезапросить страницу без перезагрузки всего приложения. При ошибке перехода на другую страницу важно не потерять уже загруженные данные и пагинацию, чтобы можно было повторить запрос или вернуться/перейти на доступную страницу без сброса контекста."
- **Concepts explained:** `fetch` network failures reject before an HTTP response; user-facing UI should translate technical messages and offer recovery. URL pagination should stay consistent with the results currently displayed.
- **TODO:** None.

## 2026-12-01 — Catalog retry presentation

- **Did:** Added 16px separation between the error panel and saved results. Manual retries now keep the previous list and pagination visible with an inline loading status; the URL changes only after the retry succeeds. Added regression coverage for repeated failure and recovery.
- **Options considered:** One immediate automatic retry while retaining the previous list; one immediate retry while hiding it until failure; or manual retry only. Compared loading clarity, preserving context, and avoiding unrequested network calls. Reading: docs/TASK.md, Feature 3; docs/README.md, Unit testing strategy.
- **Decision & justification:** Option C — "Во время повторного запроса пользователю важен понятный индикатор загрузки и сохранение уже загруженного списка на экране, чтобы интерфейс не «прыгал» и не терялся контекст. Если повтор снова завершится ошибкой, важно оставить этот список и пагинацию доступными, вывести ясное сообщение об ошибке и сохранить кнопку ручного повтора."
- **Concepts explained:** Automatic retry policy is separate from whether previously loaded data remains visible during a manual retry.
- **TODO:** None.

## 2026-12-01 — Catalog image loading feedback

- **Did:** Added an accessible loading spinner for catalog card images and replaced failed image requests with the existing character placeholder; added tests for successful and failed image loads.
- **Options considered:** Show a loading indicator and fallback without retries; retry failed image requests a limited number of times; or offer a manual retry control. Compared clarity, network load, and recovery behavior. Reading: docs/TASK.md, Feature 3; React event handling and MDN `<img>` `load`/`error` and `loading` documentation.
- **Decision & justification:** Loading indicator plus fallback without retries — "понятность состояния для пользователя и отсутствие лишней сетевой нагрузки: карточка должна сразу показывать, грузится ли картинка или уже заменилась заглушкой, не создавая фоновых повторных запросов и не перегружая интерфейс элементами управления".
- **Concepts explained:** Image load and error events let the UI distinguish a pending image from one that cannot be displayed.
- **TODO:** None.

## 2026-12-01 — Reducing lint function-length warnings

- **Did:** Extracted catalog URL/data hooks, split catalog and detail markup into focused components, and moved shared API responses out of the integration-test `describe` callback.
- **Options considered:** Extract focused UI components while retaining page state; extract data/loading logic into custom hooks; or combine components, hooks, and test helpers. Compared responsibility boundaries, state ownership, reuse, and test readability. Reading: docs/TASK.md, layout/list/detail requirements; docs/README.md, Nested layout / Outlet and Unit testing strategy; React component and custom Hook documentation.
- **Decision & justification:** Mixed approach — "потому что сочетание небольших UI-компонентов, кастомных хуков для загрузки/состояний, хелперов для URL/API и аккуратного разнесения тестовых фикстур уменьшает объём функций без подавления правил линта и сохраняет код и тесты понятными".
- **Concepts explained:** Keep route orchestration, stateful data flow, presentational UI, and reusable test setup in focused functions with clear ownership.
- **TODO:** None.
