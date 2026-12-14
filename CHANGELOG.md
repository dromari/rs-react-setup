# Decision log — Weather Dashboard (Task 1)

## 2026-12-04 — Выбор погодного API

- **Did:** Определены endpoint'ы Open-Meteo для геокодирования и текущей погоды.
- **Options considered:** Open-Meteo (рекомендован в TASK.md, no API key) vs любой другой key-free API.
- **Decision & justification:** Open-Meteo — бесплатный API без необходимости регистрировать ключ (нет риска утечки секретов в репозитории) и удобный формат ответа с нужными погодными данными.
- **Concepts explained:** Структура endpoint'ов Open-Meteo: `geocoding-api.open-meteo.com/v1/search` для поиска города и `api.open-meteo.com/v1/forecast` для текущей погоды.
- **TODO:** Выполнено — типы API-ответов и внутренние типы зафиксированы в `src/types.ts`.

## 2026-12-04 — State tool для сохранённых локаций

- **Did:** Выбран инструмент управления состоянием коллекции сохранённых локаций.
- **Options considered:** `useState` vs `useReducer`. Критерии: консистентность add/remove/refetch, выражение жизненного цикла элемента (`idle → loading → success/error`), возможность unit-тестировать логику изолированно от компонентов.
- **Decision & justification:** `useReducer` — для каждой локации нужно синхронно управлять жизненным циклом (`idle → loading → success/error`) и несколькими действиями (`add`, `remove`, `refetch`), а чистую функцию-редьюсер гораздо проще и надёжнее покрыть unit-тестами изолированно от компонентов.
- **Concepts explained:** Различие между `useState` и `useReducer`: `useState` удобен для простых значений, `useReducer` — для сложных состояний с множеством связанных действий.
- **TODO:** Выполнено — реализован `savedLocationsReducer` в `src/savedLocationsReducer.ts`, покрыт unit-тестами.

## 2026-12-05 — Итоги сессии: reducer + тесты

- **Did:** Я самостоятельно написала и закоммитила `src/types.ts`, `src/savedLocationsReducer.ts` и 6 юнит-тестов в `src/savedLocationsReducer.test.ts` (проверены `ADD`, защита от дубликатов, `REMOVE`, `REFETCH_START`, `REFETCH_SUCCESS`, `REFETCH_ERROR`). Все проверки (`vitest`, `oxlint`, `oxfmt`, `verify:harness`) пройдены.
- **Options considered:** —
- **Decision & justification:** —
- **Concepts explained:** Типизация экшенов через Discriminated Union, иммутабельные обновления массива через `map`/`filter`/`spread`, паттерн тестирования Arrange-Act-Assert в Vitest.
- **TODO / Next step:** Следующий шаг — написание API-слоя `src/api/weather.ts` (функции `searchCity` и `fetchCurrentWeather` с поддержкой `AbortSignal` и обработкой ошибок), затем кастомный хук `useLocalStorage` и UI-компоненты.

## 2026-12-07 — API-слой для Open-Meteo (`src/api/weather.ts`)

- **Did:** Самостоятельно реализовала модуль `src/api/weather.ts` с двумя асинхронными функциями (`searchCity` и `fetchCurrentWeather`) и проверила их работу живым запросом к API Open-Meteo.
- **Options considered:** Официальный npm-пакет `openmeteo` (бинарный формат FlatBuffers) vs встроенный `fetch` с JSON и `URLSearchParams`.
- **Decision & justification:** Выбран встроенный `fetch` с JSON — он напрямую соответствует описанным типам (`GeocodingResponse`, `WeatherResponse`), позволяет легко передавать `AbortSignal` для отмены устаревших запросов в `useEffect` и просто мокается в юнит-тестах.
- **Concepts explained:** Сборка query-параметров через `URLSearchParams`, ручная проверка `response.ok` (так как `fetch` не отклоняет промис на статусах 4xx/5xx) и передача `signal?: AbortSignal`.
- **TODO / Next step:** Написать кастомный хук `src/hooks/useLocalStorage.ts` (и тесты к нему), затем перейти к UI-компонентам (`SearchBar`, `WeatherCard`, `SavedLocations`, `ErrorBoundary`) и сборке в `App.tsx`.

## 2026-12-07 — Ретроспектива работы с ИИ-ассистентом (Kimi CLI)

- **Did:** Зафиксировала сбой в процессе работы с первым агентом (Kimi CLI) и переход на самостоятельную разработку с пошаговым ревью.
- **What happened:** Несмотря на системный промпт-ограничение, Kimi CLI при обсуждении архитектуры начал самостоятельно генерировать готовые файлы проекта и израсходовал большой объём токенов. После обнаружения этого я откатила сгенерированный код к начальному состоянию, переписала все модули (`src/types.ts`, `src/savedLocationsReducer.ts`, тесты и `src/api/weather.ts`) самостоятельно с нуля и перешла на формат коучинга без автогенерации файлов.
- **Takeaway:** Выключила автономный режим (`/auto`), переключилась в режим планирования (`/plan`) в Kimi CLI, чтобы агент сначала согласовывал шаги и не редактировал файлы без явного разрешения, а основное ревью и разбор кода перенесла в текстовый коучинг.

## 2026-12-08 — Юнит-тесты для API-слоя (`src/api/weather.test.ts`)

- **Did:** Самостоятельно написала 5 юнит-тестов для `searchCity` и `fetchCurrentWeather` в `src/api/weather.test.ts` с полным мокированием сетевых запросов через `vi.stubGlobal('fetch', ...)`. Все проверки (`vitest`, `oxlint`, `oxfmt`) пройдены.
- **Options considered:** Мокирование глобального `fetch` через `vi.fn()` + `vi.stubGlobal` vs подключение библиотеки MSW (Mock Service Worker).
- **Decision & justification:** Выбрала встроенный в Vitest `vi.stubGlobal('fetch', fetchMock)` — для двух простых GET-запросов этого достаточно без лишних зависимостей и бойлерплейта.
- **Concepts explained:** Изоляция тестов от реальной сети с помощью `vi.stubGlobal` / `vi.unstubAllGlobals`, проверка асинхронных ошибок через `await expect(...).rejects.toThrow(...)` и проверка переданных query-параметров через `expect.stringContaining(...)`.
- **TODO / Next step:** Написать кастомный хук `src/hooks/useLocalStorage.ts` (и тесты к нему), затем перейти к UI-компонентам (`SearchBar`, `WeatherCard`, `SavedLocations`, `ErrorBoundary`) и сборке в `App.tsx`.

## 2026-12-08 — Проектирование кастомного хука useLocalStorage<T>

- **Did:** Разобраны ключевые аспекты реализации `useLocalStorage<T>` перед написанием кода.
- **Options considered:** —
- **Decision & justification:**
  - Ленивая инициализация через функцию-инициализатор в `useState(() => { ... })` — чтобы `localStorage.getItem` + `JSON.parse` вызывались один раз при монтировании, а не при каждом рендере, и не ломали SSR.
  - Обработка ошибок `JSON.parse` через `try/catch` с возвратом `initialValue` — гарантирует тип `T` без `| undefined`, компонентам не нужны лишние проверки.
  - Синхронизация между вкладками через `window.addEventListener('storage', ...)` в `useEffect` с cleanup-функцией — позволяет обновлять стейт во всех вкладках при изменении `localStorage` извне.
- **Concepts explained:** Функция-инициализатор в `useState`, fallback-поведение при повреждённых данных в `localStorage`, событие `storage` для межвкладочной синхронизации.
- **TODO / Next step:** Написать `src/hooks/useLocalStorage.ts` и юнит-тесты к нему, затем перейти к UI-компонентам.

  ## 2026-12-08 — Реализация useLocalStorage<T> + тесты
  - **Did:** Реализован кастомный хук `src/hooks/useLocalStorage.ts` с ленивой инициализацией, обработкой ошибок `JSON.parse`, синхронизацией между вкладками через событие `storage` и
    стабилизацией `initialValue` через `useRef`. Написано 5 юнит-тестов в `src/hooks/useLocalStorage.test.ts` с использованием `renderHook`.
    Также исправлен тест `weather.test.ts` для проверки передачи `temperature_unit=fahrenheit` при имперских единицах.
  - **Options considered:** —
  - **Decision & justification:** - Ленивая инициализация через функцию-инициализатор в `useState`, чтобы избежать повторных чтений `localStorage` при ререндерах.
    - `try/catch` вокруг `JSON.parse` с fallback на `initialValue` — гарантирует тип `T` без `| undefined`.
    - Синхронизация между вкладками через `window.addEventListener('storage', ...)` в `useEffect` с cleanup.
    - `useRef(initialValue)` для стабилизации начального значения и исключения лишних пересозданий слушателя при изменении пропа `initialValue`.
  - **Concepts explained:** `useRef` для стабилизации значений в зависимостях `useEffect`, тестирование хуков через `renderHook` из `@testing-library/react`, имитация межвкладочных событий через `window.dispatchEvent(new StorageEvent(...))`.
  - **TODO / Next step:** UI-компоненты (`SearchBar`, `WeatherCard`, `SavedLocations`, `ErrorBoundary`) и сборка в `App.tsx`.

## 2026-12-09 — Утверждение плана UI + выбор размещения ErrorBoundary

- **Did:** Согласован план реализации UI-слоя (компоненты, data flow, тесты) и выбрано размещение ErrorBoundary.
- **Options considered:** Обёртка всего приложения (`ErrorBoundary` вокруг `App`) vs обёртка только контента погоды (SearchBar остаётся доступен при сбое).
- **Decision & justification:** Обёртка всего приложения — проще и меньше точек отказа; для небольшого дашборда достаточно одного boundary с кнопкой сброса.
- **Concepts explained:** Error Boundary — единственный классовый компонент в задаче, отлавливает ошибки рендера дочерних компонентов, восстановление через сброс состояния (key / reset callback).
- **TODO / Next step:** Написать `SearchBar` → `WeatherCard` → `SavedLocations` → `ErrorBoundary` → собрать в `App.tsx` и покрыть тестами.

## 2026-12-10 — Компонент `SearchBar` и тесты (`src/components/SearchBar.tsx`)

- **Did:** Самостоятельно реализовала компонент формы поиска `SearchBar.tsx` (с управляемыми полями города и единиц измерения `metric`/`imperial`) и покрыла его 4 тестами в `SearchBar.test.tsx` через React Testing Library и `userEvent`.
- **Options considered:** Неуправляемые поля через `FormData`/`ref` vs управляемые компоненты (`useState` + `value`/`onChange`).
- **Decision & justification:** Выбраны управляемые компоненты через `useState` (согласно Функции 2 ТЗ) — это позволяет легко валидировать пустой ввод, блокировать кнопку отправки и очищать поле после сабмита.
- **Concepts explained:** Controlled inputs/selects в React, предотвращение стандартной отправки формы через `event.preventDefault()`, доступные селекторы RTL (`getByLabelText`, `getByRole`) и симуляция действий пользователя через `userEvent`.
- **TODO / Next step:** Реализовать `WeatherCard.tsx` (карточку результата с состояниями загрузки, ошибки и кнопкой сохранения), затем `SavedLocations.tsx`, `ErrorBoundary.tsx` и сборку в `App.tsx`.

## 2026-12-10 — Кастомный хук `useWeatherSearch` и тесты (`src/hooks/useWeatherSearch.ts`)

- **Did:** Самостоятельно реализовала кастомный хук `useWeatherSearch` с `useEffect` и `AbortController` и покрыла его юнит-тестами в `src/hooks/useWeatherSearch.test.ts` (успешный поиск, ошибка API, отмена устаревшего запроса). Все проверки (`vitest`, `oxlint`, `oxfmt`) пройдены.
- **Options considered:** Хранить логику поиска и отмены запросов напрямую в `App.tsx` vs вынести в переиспользуемый/изолированный кастомный хук `useWeatherSearch`.
- **Decision & justification:** Вынесен в отдельный хук `useWeatherSearch` — это разгружает `App.tsx` (оставляя ему только компоновку и работу со списком сохранённых локаций) и позволяет тестировать гонку запросов и очистку `useEffect` изолированно через `renderHook`.
- **Concepts explained:** Cleanup в `useEffect` через `AbortController.abort()`, защита от устаревших ответов через счётчик `useRef`, предотвращение каскадных рендеров (`set-state-in-effect`) переносом начального `setState` в обработчик события `search`.
- **TODO / Next step:** Реализовать оставшиеся UI-компоненты (`WeatherCard.tsx`, `SavedLocations.tsx`, `ErrorBoundary.tsx`) и собрать финальное приложение в `App.tsx`.

## 2026-12-10 — Компоненты `WeatherCard`, `SearchResultCard`, утилита `describeWmoCode` и тесты

- **Did:** Самостоятельно реализовала `src/components/WeatherCard.tsx` (карточка сохранённой локации с состояниями loading/error/success, кнопками Refresh и Remove), `src/components/SearchResultCard.tsx` (карточка результата поиска с кнопкой Save) и утилиту `src/utils/weatherCode.ts` ( human-readable описание WMO-кодов погоды). Покрыла оба компонента юнит-тестами (`WeatherCard.test.tsx` — 4 теста, `SearchResultCard.test.tsx` — 4 теста).
- **Options considered:** —
- **Decision & justification:** —
- **Concepts explained:** Разделение UI на презентационные компоненты (`WeatherCardBody` внутри `WeatherCard`) для соблюдения лимита max-lines-per-function, использование семантического тега `<output>` вместо `role="status"` для accessibility (jsx-a11y), флаг `u` в регулярных выражениях (require-unicode-regexp).
- **TODO / Next step:** Реализовать `SavedLocations.tsx` (список сохранённых локаций), `ErrorBoundary.tsx` и собрать финальное приложение в `App.tsx`.

## 2026-12-11 — Где живёт логика refetch сохранённых локаций

- **Did:** Выбрано место для `useEffect`, который двигает `idle → loading → success/error` у сохранённых локаций; следующий шаг — хук `useSavedLocations` и сборка `App.tsx`.
- **Options considered:** Эффект в `App.tsx` vs отдельный кастомный хук (`useSavedLocations` с `useReducer` + `useLocalStorage` + `useEffect`/`AbortController`) vs эффект внутри `SavedLocations`/`WeatherCard`. Критерии: где живёт cleanup и защита от дублей, тестируемость (по аналогии с `useWeatherSearch`), сколько остаётся в `App.tsx`, поведение при `remove` во время загрузки и повторном `Refresh`.
- **Decision & justification:** Кастомный хук `useSavedLocations` — инкапсулирует `useReducer`, `useLocalStorage` и `useEffect` с `AbortController`, оставляет `App.tsx` чистым и позволяет тестировать логику обновления изолированно через `renderHook`, как и `useWeatherSearch`.
- **Concepts explained:** Фазы жизненного цикла ошибки в Error Boundary: `getDerivedStateFromError` на рендере для fallback, `componentDidCatch` на коммите для логирования, сброс через `onReset`/`setState` без перезагрузки страницы.
- **TODO / Next step:** Решить, как `useReducer` и `useLocalStorage` сосуществуют без двух источников истины, что именно персистить (в частности, `status`), затем реализовать хук `useSavedLocations` и собрать `App.tsx`.

## 2026-12-11 — Персист сохранённых локаций: владелец состояния и нормализация

- **Did:** Договорились, как `useSavedLocations` сочетает `useReducer` и `useLocalStorage`, и какие поля переживают перезагрузку.
- **Options considered:** Редьюсер как владелец состояния vs `useLocalStorage` как источник истины; персистить `status`/`error` как есть vs нормализовать при гидратации; поддержка `SYNC`-экшена для межвкладочной синхронизации vs отказ от неё.
- **Decision & justification:** В рантайме коллекцией владеет `useReducer`, `useLocalStorage` используется как хранилище: из него берётся стартовое значение при монтировании, а обновлённый массив записывается обратно через `useEffect`. Персистим данные локации и кэш `weather`, но зависшие `status: 'loading'` и старые `error` при восстановлении нормализуем в `idle` (или `success`, если есть `weather`), чтобы после перезагрузки не висел вечный спиннер. `SYNC`-экшен осознанно не вводим — для ТЗ достаточно персиста между перезагрузками.
- **Concepts explained:** Два источника истины при сочетании редьюсера и хранилища; гидратация состояния и нормализация переходных статусов; компромисс между межвкладочной синхронизацией и сложностью редьюсера.
- **TODO / Next step:** Спроектировать сигнатуру `useSavedLocations` и решить, как избежать повторных запросов, когда эффект видит `loading` у уже загружаемых элементов; затем реализовать хук и собрать `App.tsx`.

## 2026-12-11 — Гидратация, защита от дублей и API хука `useSavedLocations`

- **Did:** Утвердили дизайн `useSavedLocations`: где нормализуются статусы, как предотвращаются повторные запросы и какая у хука сигнатура.
- **Options considered:** Нормализация на чтении (чистая `hydrateLocations` третьим аргументом `useReducer`) vs на каждой записи в `localStorage`. Защита от дублей: `useRef<Map<string, AbortController>>` vs сравнение предыдущего набора `loading`-id vs дополнительное поле в состоянии vs эффект на каждый элемент. API: `useSavedLocations(storageKey?)` → `{ locations, addLocation, removeLocation, refreshLocation }`.
- **Decision & justification:** `hydrateLocations` на чтении — выполняется один раз при инициализации, не гоняет лишний `.map()` при каждой записи и тестируется как чистая функция. `useRef<Map<string, AbortController>>` — если элемент в `loading` и id уже в Map, запрос не дублируется; при удалении или выходе из `loading` контроллер отменяется и удаляется; на размонтировании отменяются все оставшиеся.
- **Concepts explained:** Третий аргумент `useReducer` как ленивый инициализатор; `AbortController` как способ отмены устаревших запросов; хранение in-flight запросов в `ref`, чтобы не вызывать ререндеры.
- **TODO / Next step:** Уточнить поведение cleanup эффекта при изменениях `locations` и StrictMode, семантику `id` при добавлении локации и стартовый статус новой записи; затем реализовать хук с тестами.

## 2026-12-11 — Эффекты `useSavedLocations`, id и стартовый статус локации

- **Did:** Закрыты последние детали дизайна хука: разделение эффектов, очистка Map контроллеров и семантика `id`.
- **Options considered:** Один эффект с abort-all в cleanup vs два эффекта (`[locations]` для запуска/отмены ненужных, `[]` для abort-all при размонтировании). `id` случайный (`crypto.randomUUID()`) vs детерминированный из координат и единиц. Новая запись в статусе `success` с готовой погодой vs `idle` с повторным запросом.
- **Decision & justification:** Два эффекта: первый на `[locations]` запускает запросы для новых `loading` и отменяет только контроллеры, чьих id больше нет в `loading`; второй с `[]` отменяет всё при размонтировании. Id детерминированный — `${latitude.toFixed(4)}_${longitude.toFixed(4)}_${units}`, поэтому защита от дубликатов в редьюсере работает, а `metric`/`imperial` для одной локации — две разные записи. Новая локация сразу кладётся со статусом `success` и уже полученной погодой, без лишнего запроса. Id удаляется из Map сразу при `abort()` и в `.finally()` с проверкой `controllers.get(id) === controller`, чтобы StrictMode и гонки не оставляли локацию в вечном `loading`.
- **Concepts explained:** Порядок `mount → cleanup → mount` в StrictMode и почему `ref` переживает этот цикл; сравнение контроллера по идентичности перед удалением из Map; cleanup эффекта как «отменить то, что больше не нужно», а не «отменить всё».
- **TODO / Next step:** Реализовать `hydrateLocations` с тестами, затем тело хука `useSavedLocations`.

## 2026-12-11 — Поведение восстановленных локаций без кэша

- **Did:** Решено, что после перезагрузки страницы сохранённые локации не загружаются автоматически; обновление — только по кнопке Refresh.
- **Options considered:** Сразу переводить восстановленные `idle`-элементы в `loading` и грузить при старте vs оставить `idle` с ручным Refresh. Критерии: количество запросов при старте (в т.ч. при 10+ городах и rate limits Open-Meteo), предсказуемость по Feature 4/6, что видит пользователь в карточке с кэшем и без него.
- **Decision & justification:** Оставляем `idle` и ручной Refresh — при старте 0 сетевых запросов даже при большом списке городов, а карточки без кэша честно показывают отсутствие данных и обновляются по явному действию пользователя. Карточки с кэшем показывают сохранённую погоду и `fetchedAt`.
- **Concepts explained:** Гидратация состояния и разница между «показать кэш» и «сходить в сеть»; почему автозапросы на старте дают пачку параллельных запросов.
- **TODO / Next step:** Дописать тесты на `hydrateLocations` (error → idle, success без weather, idle без изменений, испорченный weather), затем тело `useSavedLocations`.

## 2026-12-11 — Реализация `useSavedLocations` и тесты

- **Did:** Написан хук `src/hooks/useSavedLocations.ts`: `useLocalStorage<unknown>` + `useReducer(..., hydrateLocations)`, персист через эффект, два эффекта для refetch (`[locations]` — запуск и отмена лишних, `[]` — abort all на размонтировании), `Map<string, AbortController>` в `ref`, детерминированный `buildLocationId`, функции `addLocation`/`removeLocation`/`refreshLocation`. Тесты — 6 кейсов в `src/hooks/useSavedLocations.test.ts` (гидратация без запросов, добавление и персист, успешный и ошибочный refetch, два параллельных refetch без дублей, abort при удалении и размонтировании).
- **Options considered:** `useLocalStorage<unknown>` vs `useLocalStorage<SavedLocation[]>` — что считать доверенной границей; защита от повторного запуска в `refreshLocation` vs свободный повторный dispatch; мок модуля API vs мок глобального `fetch`.
- **Decision & justification:** `useLocalStorage<unknown>` — данные из браузерного хранилища не гарантируют форму `SavedLocation[]` (ручная правка, старый формат), поэтому вся рантайм-валидация в одной точке — `hydrateLocations`. `refreshLocation` игнорирует клик, если элемент уже `loading` (повторный клик не рождает дубль). В тестах мокается модуль `../api/weather`, потому что хук импортирует функции напрямую.
- **Concepts explained:** Гонка «ответ уже пришёл, abort вызван до `.then`» и зачем проверка `signal.aborted` в `.then`; сравнение контроллера по идентичности в `.finally`, чтобы отменённый старый запрос не удалил живой; порядок `mount → cleanup → mount` в StrictMode; почему cleanup эффекта `[locations]` пустой.
- **TODO / Next step:** Собрать `App.tsx` (поиск, сохранение результата, список), обернуть в `ErrorBoundary` в `main.tsx`, проверить `pnpm format`/`pnpm lint`/coverage.

## 2026-12-13 — Note

- **Note:** студент попросил коуча самому решить, что делать дальше («сам реши, что ещё»). Решение за студента не принято — продолжили коучинг: показан фактический статус проекта и предложены варианты следующего шага (триггер тестовой ошибки для Error Boundary, затем сборка `App.tsx`, тесты `App`, деплой).

## 2026-12-13 — Демонстрация Error Boundary: демо-секция с триггером

- **Did:** Утверждён план сборки `App.tsx` (хуки `useWeatherSearch` + `useSavedLocations`, `SearchBar` → `SearchResultCard` → `SavedLocations`) и способ демонстрации Error Boundary.
- **Options considered:** A — всегда видимая кнопка «Test error» в интерфейсе; B — кнопка только в dev-сборке (`import.meta.env.DEV`); C — отдельная демо-секция внизу страницы с поясняющей подписью и кнопкой. Критерии: видимость на задеплоенном production-URL (ссылка в PR обязательна), поведение после «Try again», влияние на основной сценарий, объём нового состояния, где проверяется логирование ошибки. Чтение: `docs/README.md` → Error Boundary, React docs _Catching rendering errors with an Error Boundary_, Feature 7 в `docs/TASK.md`.
- **Decision & justification:** Вариант C — проверяющий будет смотреть задеплоенную production-сборку (B скрыл бы кнопку на проде), а поясняющая подпись в отдельной секции не смешивает демо с основным интерфейсом.
- **Concepts explained:** Ошибки в обработчиках событий (`onClick`) Error Boundary не ловит — бросок должен происходить во время рендера дочернего компонента; «Try again» перемонтирует дочернее дерево, поэтому триггер-компонент возвращается в исходное состояние, а сохранённые локации переживают сброс благодаря `useLocalStorage`.
- **TODO:** Написать `App.tsx`, компонент-триггер демо-ошибки, заменить смоук-тест `App.test.tsx` интеграционным сценарием (boundary в тесте нужно отрендерить вручную, как в `main.tsx`); решить способ проверки `isCurrentSaved` (переиспользовать `buildLocationId` или сравнивать поля); затем coverage, деплой и PR.

## 2026-12-13 — Проверка `isCurrentSaved` через `buildLocationId`

- **Did:** Выбран способ вычисления флага «текущий результат поиска уже сохранён» для кнопки Save.
- **Options considered:** переиспользовать `buildLocationId(latitude, longitude, units)` и сравнивать с `id` элементов `locations` vs сравнивать `latitude`/`longitude`/`units` полями напрямую. Критерий: где живёт правило идентичности локации и не разъедется ли оно с проверкой дубликатов в редьюсере.
- **Decision & justification:** Переиспользован `buildLocationId` — правило уникальности локации живёт в одном месте (единый источник истины), и логика кнопки «Save» гарантированно совпадает с проверкой дубликатов в редьюсере.
- **Concepts explained:** Вычисление производного значения в рендере вместо отдельного состояния (никакого `useState`/`useEffect` для синхронизации — оно всегда выводится из `data` и `locations`).
- **TODO / Next step:** Реализовать `App.tsx`, компонент-триггер демо-ошибки и `App.test.tsx`.

## 2026-12-13 — Реализация `App.tsx`, `ErrorTrigger` и интеграционных тестов

- **Did:** Собрано приложение: `App.tsx` вызывает `useWeatherSearch` и `useSavedLocations`, передаёт данные в `SearchBar`, `SearchResultCard` и `SavedLocations`, вычисляет `isSaved` через `buildLocationId`. Добавлены `src/components/ErrorTrigger.tsx` (демо-секция с кнопкой, бросок при рендере) и `ErrorTrigger.test.tsx`. `App.test.tsx` заменён на интеграционные сценарии: поиск → сохранение → удаление, ошибка API, срабатывание boundary и восстановление через «Try again». Проверки: 54 теста, `pnpm lint`, `pnpm format`, `pnpm build` — зелёные; coverage 96.5% statements / 92.2% branches / 100% functions / 97.2% lines.
- **Options considered:** Реализация следует уже зафиксированным решениям (вариант C для демо-секции, `buildLocationId` для идентичности); в тесте boundary рендерится вручную вокруг `App`, как в `main.tsx`.
- **Decision & justification:** Новых решений не принималось; проверка `isSaved` — через `buildLocationId` (решение от 2026-12-13).
- **Concepts explained:** Производное значение `isSaved` вычисляется в рендере без отдельного состояния; интеграционный тест рендерит `ErrorBoundary` вокруг `App`, потому что boundary подключён в точке входа, а не внутри `App`.
- **TODO / Next step:** Решить, нужен ли App-интеграционный тест на Refresh; уточнить название/проверку теста про дубликат; опционально проверить сохранение локаций после «Try again»; затем деплой (выбор площадки) и PR.

## 2026-12-13 — Тест-стратегия: сквозной App-тест Refresh

- **Did:** Добавлен интеграционный тест `refreshes saved card weather with updated temperature` в `src/App.test.tsx`; тест про дубликат переименован в «disables Save button».
- **Options considered:** оставить Refresh покрытым юнит-тестами `WeatherCard` + `useSavedLocations` vs добавить сквозной App-тест. Критерий: проверена ли связка `App → WeatherCard → refreshLocation` и доходит ли обновлённая температура до экрана.
- **Decision & justification:** Сквозной тест — юнит-тесты проверяют части по отдельности, но только интеграционный подтверждает, что проп `onRefresh` реально связан с `refreshLocation` и обновлённые данные доходят до UI.
- **Concepts explained:** — (по ходу проверки: тест мокает два последовательных ответа API — для поиска и для refetch).
- **TODO / Next step:** Исправить `ErrorTrigger.test.tsx` (в файл попал код компонента вместо теста), прогнать `pnpm format:fix` и убрать предупреждение `max-lines-per-function` в `App.test.tsx`.

## 2026-12-13 — Площадка деплоя: Vercel

- **Did:** Выбрана платформа для деплоя приложения.
- **Options considered:** GitHub Pages vs Netlify vs Vercel. Критерии: настройка `base` для project-site, объём CI-конфигурации, preview-деплои, стабильность URL. Чтение: Vite docs → _Deploying a Static Site_, Technical Requirements #5 в `docs/TASK.md`.
- **Decision & justification:** Vercel — zero-config деплой из GitHub без правки `base` в `vite.config.ts` и без собственного CI-воркфлоу, preview-деплои на каждый PR для ревью и стабильный HTTPS-домен из корня `/`.
- **Concepts explained:** — (отмечено: для Vite Vercel определяет build `pnpm build` и output `dist` автоматически; `pnpm-lock.yaml` в репозитории есть, так что сборка воспроизводима).
- **TODO / Next step:** Закоммитить и запушить ветку, импортировать репозиторий в Vercel, получить production-URL и добавить его в описание PR.

## 2026-12-13 — Преддеплойная проверка

- **Did:** Полная проверка перед деплоем: `pnpm test` (55 тестов, 14 файлов), `pnpm coverage`, `pnpm lint`, `pnpm format`, `pnpm build`, `pnpm verify:harness` — всё зелёное. Coverage: 96.52% statements / 92.2% branches / 100% functions / 97.18% lines. Аудит кода: нет `any`/`ts-ignore`/disable-комментариев, единственный класс — `ErrorBoundary`, прямого DOM-доступа в компонентах нет, сетевые вызовы в тестах замоканы.
- **Options considered:** — (проверка, а не решение).
- **Decision & justification:** — (новых решений не принималось).
- **Concepts explained:** — (сверено с Feature 1–8 и Technical Requirements: пункт про деплой ещё открыт).
- **TODO / Next step:** Закоммитить новые файлы `ErrorTrigger.tsx` / `ErrorTrigger.test.tsx` и правки `App.tsx` / `App.test.tsx` / `CHANGELOG.md`, запушить ветку (Husky: pre-commit — harness/lint/format, pre-push — harness/test), импортировать репозиторий в Vercel (Node 24.x при необходимости), добавить URL в описание PR.

## 2026-12-13 — Стили и фавикон

- **Did:** Добавлены `src/App.css` (CSS-переменные, карточки, grid для сохранённых локаций, стили демо-секции), импорт стилей в `App.tsx`, `public/favicon.ico` и `<link rel="icon">` в `index.html`.
- **Options considered:** — (оформление вне гейтов задачи; component-библиотеки запрещены, использован обычный CSS).
- **Decision & justification:** — (новых решений по функциональности нет).
- **Concepts explained:** — (проверка вёрстки: глобальный каскад, grid `auto-fill/minmax`, хрупкость селекторов по `aria-label` и `:last-of-type`).
- **TODO / Next step:** Исправить ссылку на фавикон (`/favicon.svg` не существует, файл — `favicon.ico`), прогнать `pnpm format:fix` (`index.html`, `App.css`, `App.tsx`), исправить `[role="alert"] { margin: 5rem }` (ломает карточку при ошибке), затем закоммитить `public/` и `src/App.css` и обновить деплой.

## 2026-12-13 — Фиксы вёрстки и фавикона

- **Did:** Отформатированы `App.tsx`, `App.css`, `index.html` (oxfmt проходит), `[role='alert']` уменьшен с `5rem` до `1rem`, ссылка на иконку исправлена на существующий `public/favicon.ico`. Проверки: 55 тестов, lint, format, build — зелёные.
- **Options considered:** — (исправление по ревью, без новых решений).
- **Decision & justification:** — (не требуется).
- **Concepts explained:** — (почему `type` у `<link rel="icon">` должен соответствовать формату файла).
- **TODO / Next step:** Заменить `type="image/svg+xml"` на `type="image/x-icon"` (или убрать атрибут), затем закоммитить `public/`, `src/App.css`, `src/App.tsx`, `index.html`, `CHANGELOG.md` и запушить для редеплоя.

## 2026-12-14 — Деплой и PR, Финальная проверка

- **Did:** Ветка `functional-components_dromari` запушена, Vercel-деплой собран из коммита `e2513e1` (GitHub status: success), production URL `https://weather-dashboard-dromari.vercel.app/` добавлен в PR #1. Проверено живым запросом: страница 200, CSS и `favicon.ico` (MIME `image/vnd.microsoft.icon`) отдаются, заголовок страницы корректный, хэши ассетов совпадают с локальной сборкой. PR #1 открыт в `functional-components`.
- **Options considered:** — (следует решению о Vercel от 2026-12-13).
- **Decision & justification:** — (новых решений нет).
- **Concepts explained:** — (проверка production-ассетов: HTML → хэшированные CSS/JS, корректный MIME иконки, соответствие задеплоенного коммита PR head).
- **TODO / Next step:** Закоммитить `CHANGELOG.md` и запушить; после пуша Vercel пересоберёт проект.
