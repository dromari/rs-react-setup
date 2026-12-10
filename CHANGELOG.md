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
