# CHECKPOINT — BIKE MOSCOW — пауза по требованию пользователя

**Время среза:** 2026-12-22 ~15:12 МСК (12:12 UTC).
**Статус:** РАЗРАБОТКА ПРИОСТАНОВЛЕНА. Новые задачи и субагенты не запускались. Все 15 активных QA-субагентов получили команду остановиться, сохранить файлы и прислать отчёт; по live `list_agents` сейчас running только `lead`. Все существующие файлы сохранены. Никаких изменений исходников после паузы не делалось — только этот чекпоинт, журнал статусов и локальный checkpoint-коммит.

## 1. Что уже реализовано и работает

- **Каркас приложения:** Vite 8 + TypeScript + Three.js/WebGL2, статическая сборка. `tsc --noEmit` — 0 ошибок; `vite build` — успешен; `dist/` ≈ 125 MB (125–128 MB). JS entry `index-D6MV317D.js` ≈ 812 KB (gzip ≈ 224 KB), CSS 18 KB (gzip 4.6 KB).
- **Пользовательский поток:** загрузчик → 3D-облёт центра (CoverFlyover) → выбор места / поиск → посадка (LandingTransition) → HUD → езда. В smoke-тестах и QA-пилотах подтверждены cover, переход `go-start` → landing → ride, переключение вида `F` (first↔third), карта `M` (открытие/закрытие), меню, список 13 стартов, поиск «Арбат» → 9 результатов. На 15:08 в QA-пилоте найдены дефекты Escape/фокуса/Enter/search (см. §6).
- **Геоданные:** 1 404 тайла 1024×1024 м (весь bbox BBBike-выгрузки OSM), 198 951 здание, 479 461 запись дорог, 2 548 водных полигонов, 86 566 зелёных полигонов, 276 843 дерева, SRTM-поле 257×257 (108.4–260.5 м), overview 1400×1517, поиск 5 000 имён. `data/processed/validation.json`: `ok=true`, `errorCount=0`, `warningCount=0`. `releaseHash sha256:31e64f5e...6d3833`.
- **Мир:** загрузка тайлов и стриминг, слияние геометрии (фасады по стилям, крыши, дороги, разметка, вода, зелень, деревья instanced), SRTM-высоты, OSM-здания и дороги, вода/мосты, процедурные 3D-ориентиры (14 типов), уличная мебель/фонари/ограждения, кириллические подписи улиц, 90 машин и 120 пешеходов (instanced), 3D-миникарта + большая карта, поиск/телепорт, URL `lat,lon,h,view`, аудио WebAudio, пресеты времени суток afternoon/golden/night, адаптивное качество.
- **Велосипед:** процедурная модель + райдер (`src/world/bikeModel.ts`), физика ускорения/торможения/наклона/поворота/склона, коллизии зданий/воды/мостов, `R` — восстановление, защита от туннелирования субшагами. 26/26 unit-тестов (`coords`, `collision`, `player`) проходят после правок лида.
- **Локальный запуск:** production preview уже работает: <http://127.0.0.1:4173/> → 200; `?quality=low` — быстрый QA-режим. `npm run dev` / `npm run preview` документированы в package.json. `dist/` — готовая статическая сборка.
- **Публикация:** создан публичный репозиторий <https://github.com/britsyn/britsyn.github.io> (HTTP 200), в него запушен только `dist/` (коммит `87d0ba2`). **GitHub Pages ещё не включён**: Pages API → 404, <https://britsyn.github.io/> → 404. Нужно включить Pages после возобновления.
- **Итог приёмки (QA 005):** **NOT PASSED — PARTIAL**. Definition of Done не закрыт; см. `docs/ACCEPTANCE.md` и `docs/agent-reports/005-acceptance.md`.

## 2. Что сделал каждый из пяти первых субагентов

| Субагент | Фактическая работа |
|---|---|
| **geodata** | `tools/geo/build_world.py` + helper-модули: двухпроходный pyosmium-разбор PBF, area-сборка мультиполигонов; очистка/упрощение/валидация геометрии; высоты/стили зданий; дороги, тропы, вода, зелень, детерминированные деревья; SRTM-поле; нарезка 1404 тайлов; manifest, search, overview, attribution; stats/validation. Починил 11 самопересекающихся колец. Финальные counts выше. |
| **landmarks** | `src/world/landmarks.ts`: 14 оригинальных процедурных типов (Saint Basil, Kremlin, GUM, Historical Museum, Christ the Saviour, Bolshoi, MSU, Moscow City, VDNKh, Ostankino, Seven Sisters, Luzhniki, Zaryadye, genericChurch), 2.3k строк; геометрия/bbox/центрирование/детерминизм; 2.8k–28k треугольников на модель, Moscow City <100k; все собраны в Node/Chrome-смоуке. Кириллический 3D-силуэт Кремля позже исправлен лидом на реальный OSM-периметр. |
| **bike** | `src/world/bikeModel.ts`: оригинальная модель города-велосипеда + райдер (147 мешей, 23 геометрии, 18 материалов), колёса, руль, рама, крылья, багажник, цепь, педали, IK рук/ног; API `BikeRig` — steering, wheel spin, pedaling, rider visibility; Playwright-смоук. |
| **audio** | `src/audio/audio.ts` (882 строки): WebAudio-синтез без сэмплов — городской гул, ветер/шины/трещотка по скорости, птицы, колокольчик; mute, suspend/resume, dispose; тесты в Chrome и Node. |
| **atmosphere** | `src/render/sky.ts` + `src/render/waterMaterial.ts`: шейдер неба (afternoon/golden/night, облака/дымка/солнце), шейдер Москвы-реки (волны, Fresnel, блики); затем отдельный агент 092 сделал `src/render/atmosphere.ts` (свет, тени, туман, пресеты). |

## 3. Какие файлы созданы

- **Исходники (30 файлов в `src/`):** `main.ts`, `style.css`, `config.ts`, `types.ts`, `vite-env.d.ts`; `geo/coords.ts`; `data/landmarks.ts`; `gameplay/{collision,input,player,camera,flyover,landing}.ts`; `render/{facadeMaterials,sky,waterMaterial,atmosphere}.ts`; `world/{terrain,tileGeometry,streaming,landmarks,bikeModel,traffic,pedestrians,streetFurniture,streetLabels}.ts`; `audio/audio.ts`; `ui/{ui,minimap,touch}.ts`.
- **Геоданные:** `public/world/tiles/` — 1 404 JSON; `public/world/{manifest.json,terrain.json,search.json,overview.png,attribution.txt}`; `data/processed/{stats.json,validation.json,build_world.log}`; исходники `data/raw/{Moscow.osm.pbf,N55E037.hgt.gz}` (в .gitignore, лежат на диске).
- **Инструменты:** `tools/geo/` (13 файлов: `build_world.py`, `buildings.py`, `cities.py` и др. — точный список смотреть в каталоге), `tools/agents/{seed,status,token-usage.cjs}.mjs`, `tools/qa/_smoke*.mjs` (наши smoke-скрипты).
- **Тесты:** `tests/coords.test.ts`, `tests/collision.test.ts`, `tests/player.test.ts` — 26 тестов, 26 pass.
- **Документация (корень):** `GOAL.md`, `ARCHITECTURE.md`, `AGENTS.md`, `ROADMAP.md`, `TASKS.md`, `TASKS.json`, `PROGRESS.md`, `DECISIONS.md`, `DATA_SOURCES.md`, `ASSET_LICENSES.md`, `BENCHMARKS.md`, `KNOWN_ISSUES.md`, `AGENT_STATUS.md`, `CHECKPOINT.md` (этот файл), `agents/{registry,runtime}.json`.
- **Документация/отчёты:** `docs/VISUAL_DIRECTION.md`, `docs/ACCEPTANCE.md`, `docs/AGENT_BRIEF.md`, `docs/DEPLOYMENT.md`, `docs/data/{OVERTURE.md,MOSCOW_OPEN_DATA.md}`; 20+ отчётов `docs/agent-reports/*.md` (24 файла в каталоге, включая 3 PNG) — фактически написанные субагентами audits/partial QA.
- **Скриншоты/исследования:** `research/cover-low3.png`, `research/ride-south3.png`, `research/ride-low.png`, `research/cover-low*.png`, `research/qa/089/` (17 PNG), `research/qa/018/` (8 PNG), `research/qa/landmarks/st-basil.png` и др. (`research/` в .gitignore, но файлы лежат на диске).
- **Сборка:** `dist/` (125 MB; HTML, CSS, JS, 1404 тайла + world). `package-lock.json` обновлён; node_modules установлены. **Локальный git:** репозиторий инициализирован, checkpoint-коммит создан этим действием (SHA — в `git log -1`).

## 4. Можно ли уже запустить проект и посмотреть результат?

**Да, локально.** Сервер preview сейчас отвечает: <http://127.0.0.1:4173/> (200). Также можно `npm run dev` или `npm run preview`. `dist/` — готовая production-сборка. Для слабого/программного WebGL добавлен `?quality=low` (без теней, 3×3 тайла, 42 машины).

**Публично — пока нет.** Репозиторий <https://github.com/britsyn/britsyn.github.io> уже создан и содержит только `dist/` (HTTP 200), но GitHub Pages не включён: <https://britsyn.github.io/> отвечает **404**. Включение Pages — первый шаг после возобновления (runbook в `docs/DEPLOYMENT.md`).

**Важно про производительность:** в headless-Chrome с программным SwiftShader даже `quality=low` даёт 0.1–4 FPS, а `page.screenshot` иногда падает по 30-секундному таймауту. Это не измерение реального GPU; утверждать достижение целевых 60/30 FPS нельзя. `BENCHMARKS.md` пока не заполнен фактическими замерами.

## 5. Какие задачи находятся в процессе (на паузе)

- Все 15 запущенных QA/аудит-субагентов остановлены и прислали отчёты; активных субагентов нет (running только lead). Это: `qa-robot-cyclist`, `qa-geography`, `qa-visual`, `qa-performance`, `qa-device`, `integration-audit`, `acceptance-qc`, `ui-audit`, `landmark-spotcheck`, `building-spotcheck`, `streaming-audit`, `instancing-audit`, `mobile-gpu-audit`, `opening-review`, `landing-review`.
- Часть deliverables **не создана из-за паузы:** `tools/qa/{robot-cyclist,geography-check,visual-check,benchmark,device-check}.mjs`, `data/qa/*.json`, `data/benchmarks/first-run.json`, финальные визуальные baseline, полный прогон робота (сгенерировать ≥1000 маршрутов), полный benchmark, скриншоты лендинга. Вместо них — частичные отчёты в `docs/agent-reports/` (005, 018, 038, 076, 078, 086, 087, 088, 093, 095, 096, 097, 098, 089, 003).
- Не завершено: README, FINAL_EVALUATION, чистый `npm ci`, повторный `geo:build`, `scripts/verify.mjs`, обновление устаревших ссылок в DEPLOYMENT.md, включение Pages и проверка live URL, финальная приёмка.
- Очередь оркестрации: **35 фактических субагентских вызовов** (5 первых + 15 + 15); по ролям: 43 completed, 15 paused, 2 lead-active, 40 queued. То есть не все 100 ролей получили отдельного фактического исполнителя — 40 ролей в очереди (см. `AGENT_STATUS.md`).

## 6. Какие проблемы обнаружены

1. **Приёмка:** QA 005 — `NOT PASSED — PARTIAL`. Не проверены до конца landing/ride/views/map/share; `README.md` и `FINAL_EVALUATION` отсутствуют, бенчмарков нет, live URL нет.
2. **UI/клавиатура (P1):** `Escape` во втором нажатии не закрывает меню (порядок window-listener: UI закрывает, затем Input открывает меню снова); Enter в поиске перезагружает приложение; нет focus trap / `inert` фона, фокус остаётся на кнопке позади модалки, не восстанавливается после закрытия; на мобильном touch-hint перекрывает place-chip; нет touch-кнопки recover. Отчёт: `089-ui-audit.md`, `098-device-check.md`, `005-acceptance.md`.
3. **Streaming/память:** `dispose()` не отменяет in-flight тайлы, возможна установка тайла после dispose, pending-промисы не резолвятся; `InstancedMesh` деревьев не вызывает `.dispose()` (утечка GPU-буферов); старые in-flight тайлы строятся после телепорта; `viewRadius=1` не уменьшает prune-радиус 3 — возможен рост числа загруженных тайлов; 451/47 766 стыковых пар дорог с рассогласованием касательных (большинство — короткие <1 м хвосты). Отчёт: `076-streaming-audit.md`, `086-mobile-gpu-audit.md`.
4. **Данные поиска:** 2 из 5 000 items вне extent (Калужское шоссе, Осташковское шоссе); ещё 50 вне bbox (лежат в snapped extent). Нужна фильтрация/проверка при телепорте. Отчёт: `095-geography.md`.
5. **Производительность:** на SwiftShader 0.1–4 FPS; после автоматического снижения pixelRatio до 0.8. Полноценные замеры на реальном GPU не сделаны; не заявлять целевые 60/30 FPS. `BENCHMARKS.md` пока не обновлён; отчёт 097 частичный.
6. **Физика:** тестами найдено и исправлено лидом: тормоз не держал на склоне, субшаги использовали старую дистанцию после удара; 26/26 тестов проходят. Остаётся открытой настройка: спринт на равнине стабилизируется ~8.86 м/с при `sprintSpeed=11.2` (быстрее обычного хода, но ниже конфига).
7. **Геоданные:** только 3 085 (1.55%) высот — измеренные OSM-теги; 101 183 выведены из `building:levels`, 94 683 — fallback; отверстия зданий отброшены (в схеме их нет), `tunnel=yes` дороги (11 978 путей) опущены, площади зелени могут пересекаться, покрытие — bbox, не аудит точной границы МКАД. Landsmen-модели процедурные (не обмер), Кремль после правки периметра не прошёл полный spot-check.
8. **Публикация:** Pages API 404 / сайт 404; публичного URL пока нет. `docs/DEPLOYMENT.md` описывает состояние до создания репозитория; ссылка на старый asset устарела. `README.md` отсутствует.
9. **Организация:** 100-ролевой реестр существует, но реально запущено 35 субагентских вызовов (20 завершены, 15 приостановлены, 40 ролей в очереди) — не выдавать реестр за 100 фактически работавших агентов.
10. **QA/инфраструктура:** скрипты робота/визуальных регрессий/бенчмарка/девайс-теста и JSON-артефакты не дописаны; скриншоты в SwiftShader нестабильны (таймауты 30 с); отсутствует `scripts/verify.mjs`; `npm ci` и `geo:build` не перепроверены.

## 7. Почему запущено только 5 агентов вместо 100?

На первом live-запросе `list_agents` harness сообщал **limit=8**, а пять независимых модульных задач были единственными, которые уже имели стабильный контракт (геоданные, ориентиры, велосипед, аудио, атмосфера). Поэтому стартовали 5, а остальное время лид строил общие интерфейсы. После вашей поправки я перепроверил лимит — он стал **100** — и запустил ещё 15 специалистов (волна 2) и ещё 15 QA/аудит (волна 3). Сейчас: **35 фактических субагентских вызовов**; 20 завершены, 15 остановлены на паузе, 40 ролей в очереди. Ни один из этих 35 не выдаётся за 100; «100 агентов» — это пока реестр ответственности, а не факт исполнения.

## 8. Сколько токенов потрачено?

По локальным журналам сессий DSH (36 файлов: корневая сессия + 35 субагентских сессий), срез на ~15:12 МСК:

- **Всего:** 138 779 586 токенов (`totalTokens`), из них input 1 716 268, output 1 963 542, cacheRead 135 099 776, cacheWrite 0.
- **Корневая сессия:** 42 338 895 totalTokens (input 177 499, output 317 428, cacheRead 41 843 968).
- Без кэшированных чтений: ≈ 3 679 810 токенов. Это данные локального журнала, а не сумма счёта API; денежная стоимость и точный биллинг мне неизвестны. Срез не включает токены этого финального ответа.

## 9. Что планируется делать дальше (после вашего разрешения)

1. Разобрать отчёты QA (005, 018, 038, 076, 078, 086–098, 089, 003) и исправить P0/P1: Escape/меню, Enter в поиске, focus trap/`inert`, touch-hint/recover, dispose и in-flight тайлы, tree InstancedMesh dispose, prune radius, фильтрация search items вне extent, настройка спринта.
2. Дописать и прогнать QA: robot-cyclist (≥1000 сгенерированных маршрутов, фактически выполненная выборка с failure-логами), geography-check, visual baseline, benchmark с реальными условиями и оговоркой SwiftShader, device-check; обновить `BENCHMARKS.md`, `KNOWN_ISSUES.md`, `README.md`, `FINAL_EVALUATION.md`.
3. Включить GitHub Pages для `britsyn/britsyn.github.io`, проверить live URL (index + manifest + assets), перепушить финальный `dist/`, зафиксировать evidence.
4. Запустить оставшиеся 40 ролей из очереди (до фактических 100 вызовов), поддерживая `AGENT_STATUS.md` и `TASKS.json` в актуальном состоянии.
5. Повторить финальную приёмку и дать честный отчёт: что достигнуто, что остаётся за рамками.

**До вашей следующей инструкции разработка не продолжается.**
