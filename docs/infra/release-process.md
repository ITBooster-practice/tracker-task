# Выпуск версии без деплоя

Этот гайд ведёт от готового `main` через RC (релиз-кандидат) до GitHub Release и двух образов в GHCR (GitHub Container Registry). Команды выполняются из корня репозитория в PowerShell 7. Нужны Git, Node.js, pnpm, Docker Desktop и GitHub CLI с настроенной авторизацией. Проверяйте результат каждого блока. При ошибке остановитесь до следующего действия.

SHA — идентификатор коммита, по которому можно однозначно выбрать состояние проекта. Rebase and merge создаёт новые коммиты с другими SHA. Поэтому перед финальным тегом сравниваем содержимое файлов подтверждённого кандидата и результата слияния.

## Что именно выпускаем

| Объект         | Назначение                             | Пример v1.1.0                                           |
| -------------- | -------------------------------------- | ------------------------------------------------------- |
| Ветка          | Изменяемая линия подготовки            | `release/v1.1.0`                                        |
| Коммит         | Зафиксированное состояние файлов       | Подтверждённый RC `8403447`, результат в main `f687f1d` |
| Тег            | Постоянная ссылка на конкретный коммит | `v1.1.0-rc.4`, затем `v1.1.0`                           |
| GitHub Release | Пользовательская заметка к тегу        | `v1.1.0`, отмеченный Latest                             |
| Образы         | Собранные API и web в Packages         | Оба с тегом `release-v1.1.0-sha-f687f1d`                |
| Деплой         | Запуск образов в целевой среде         | При выпуске v1.1.0 не выполнялся                        |

В v1.1.0 проверили четыре RC. Дерево последнего `8403447` совпало с результатом Rebase and merge `f687f1d`. В [GitHub Release v1.1.0](https://github.com/ITBooster-practice/tracker-task/releases/tag/v1.1.0) подтверждена отметка Latest, в приватных Packages — оба образа из [успешного запуска публикации](https://github.com/ITBooster-practice/tracker-task/actions/runs/53002630806). Деплой не выполнялся.

Путь по гайду — [исходное состояние](#1-выберите-версию-и-проверьте-исходное-состояние), [заметка и PR](#2-создайте-заметку-и-откройте-релизный-pr), [RC и локальная проверка](#3-зафиксируйте-кандидата-и-проверьте-локально), [блокеры](#4-исправьте-блокеры-и-подтвердите-rc), [финальный тег](#5-слейте-pr-и-поставьте-финальный-тег), [публикация](#публикация-релизных-образов-в-ghcr) и [уборка](#уборка-веток). Пример v1.1.0 выше показывает связь итоговых объектов.

## 1. Выберите версию и проверьте исходное состояние

Убедитесь, что согласованный состав готов, задачи завершены, проверки изменений прошли, а известные ограничения понятны. Ответственный за релиз подтверждает состав и готовность, разработчики исправляют блокеры, тестировщик проверяет пользовательские сценарии.

Выберите номер по изменениям с предыдущего релиза. Исправления без изменения возможностей повышают patch, совместимые новые возможности — minor, несовместимые изменения — major. Пример ниже готовит будущую `v1.2.0` после `v1.1.0`. Замените значения один раз и используйте их во всех дальнейших шагах.

Предыдущую опубликованную версию найдите в **Releases → Latest** или командой `gh release view --repo ITBooster-practice/tracker-task`. Сверьте её с тегами через `git tag --list --sort=-version:refname`. Последний созданный RC не является предыдущим финальным релизом.

```powershell
$Repo = 'ITBooster-practice/tracker-task'
$PreviousTag = 'v1.1.0'
$Version = 'v1.2.0'
$ReleaseBranch = "release/$Version"
$NotesPath = "docs/releases/$Version.md"
$RcNumber = 1

gh auth status
git status --short
if (git status --porcelain) { throw 'Сначала сохраните незакоммиченные изменения' }
git fetch origin --prune --tags
git switch main
git pull --ff-only origin main
git rev-parse HEAD
git rev-parse origin/main
gh release view $PreviousTag --repo $Repo
git rev-parse --verify "refs/tags/${PreviousTag}^{commit}"
```

При незакоммиченных изменениях сначала сохраните свою работу отдельно. Локальный `main` должен совпасть с `origin/main`. Не исправляйте расхождение сбросом данных или force push. Если предыдущая версия или её тег не найдены, уточните базу сравнения.

Проверьте, что новая версия свободна. Следующие команды поиска могут вернуть код отсутствия найденной записи.

```powershell
git tag --list $Version
git ls-remote --tags origin "refs/tags/$Version" "refs/tags/$Version^{}"
git branch --list $ReleaseBranch
git ls-remote --heads origin "refs/heads/$ReleaseBranch"
gh release list --repo $Repo --limit 100
gh release view $Version --repo $Repo
```

Ожидаются отсутствие нового тега, ветки и релиза, включая черновик. Ошибка авторизации или сети не подтверждает свободный номер. При совпадении остановитесь и выясните назначение существующего объекта. Опубликованные теги не переставляют.

### Если продолжаете в другой день

В новой сессии повторите только начальные присваивания `$Repo`, `$PreviousTag`, `$Version`, `$ReleaseBranch` и `$NotesPath` с выбранной версией. Не повторяйте создание ветки, коммитов, тегов или push. Обновите сведения Git и восстановите номер PR и выбранный RC.

```powershell
git fetch origin --prune --tags
$ReleasePr = Read-Host 'Номер релизного PR'
$RcTag = Read-Host 'Существующий тег кандидата, например v1.2.0-rc.2'
$RcNumber = [int]($RcTag -replace '^.*-rc\.', '')
$RcSha = git rev-parse --verify "${RcTag}^{commit}"
```

Сверьте тег и SHA с комментарием о проверке в PR. Только если этот кандидат уже подтверждён, восстановите `$ConfirmedRcTag = $RcTag` и `$ConfirmedRcSha = $RcSha`. Само наличие тега не подтверждает smoke. До первого RC достаточно задать `$RcNumber = 1`.

После слияния восстановите `$FinalSha` из PR. Если финальный тег уже создан, дополнительно сверьте его коммит с результатом PR.

```powershell
$FinalSha = gh pr view $ReleasePr --repo $Repo --json mergeCommit --jq '.mergeCommit.oid'
# Только если финальный тег уже существует
git rev-parse --verify "${Version}^{commit}"
```

При расхождении остановитесь. Продолжайте с первого ещё не выполненного этапа.

## 2. Создайте заметку и откройте релизный PR

```powershell
git switch -c $ReleaseBranch
git log --oneline "$PreviousTag..origin/main"
git diff --stat "$PreviousTag...origin/main"
notepad $NotesPath
```

В заметке нужен заголовок версии, краткий текст для пользователя об изменениях с прошлого релиза и небольшая внутренняя часть с ограничениями и условиями обновления. Пишите итоговое поведение, проверяйте обещания по интерфейсу. Пользовательскую часть должно быть удобно скопировать в GitHub Release. Пример оформления — [заметка v1.1.0](../releases/v1.1.0.md).

Сохраните файл, проверьте его и создайте первый коммит до первого push. Именно этот коммит создаёт разницу с `main`, необходимую для PR.

Откройте также `https://github.com/ITBooster-practice/tracker-task/compare/<предыдущий-тег>...main`, подставив `$PreviousTag` вместо `<предыдущий-тег>`. Сравнение помогает проверить полный состав заметки.

```powershell
pnpm.cmd exec prettier --check $NotesPath
pnpm.cmd exec markdownlint-cli2 $NotesPath
git diff --check
git add -- $NotesPath
git diff --cached --stat
git commit -m "docs: подготовить заметку к релизу $Version"
git push -u origin $ReleaseBranch
```

Убедитесь, что в коммит попала только заметка. После согласования текста PR откройте в GitHub **Pull requests → New pull request**, выберите base `main` и compare `$ReleaseBranch`. Укажите freeze в описании. В релизную ветку принимаются только блокеры и необходимые исправления, новые возможности откладываются.

PR остаётся открытым на всём этапе RC. Запомните его номер.

По договорённости проекта назначьте исполнителем PR `SuvStreet`, ревьюерами — `Khimish009`, `Fing0r`, `RomanPipko` и `AlexMadM`. Аккаунт автора определяется текущей авторизацией GitHub, поле исполнителя его не меняет.

Номер виден в заголовке PR и в конце его URL. Следующая команда получает его по релизной ветке.

```powershell
$ReleasePr = gh pr view $ReleaseBranch --repo $Repo --json number --jq '.number'
gh pr view $ReleasePr --repo $Repo --json state,baseRefName,headRefName,url
gh pr checks $ReleasePr --repo $Repo
```

Если base/head отличаются от ожидаемых, остановитесь. Проверяйте актуальные правила в **Settings → Rules → Rulesets**. Для `release/*` действуют PR с Rebase and merge и запрет force push, удаление разрешено, линейная история не требуется, исключений нет. Для `main` обязательны PR и линейная история, запрещены удаление и force push. Не обходите правила прямым push.

У первого PR только с заметкой прикладные проверки могут быть пропущены. Это ожидаемо для docs-only изменений. Проверяйте итоговый статус по [правилам выбора CI](./ci-cd-overview.md). Добавление исправлений меняет состав необходимых проверок.

## 3. Зафиксируйте кандидата и проверьте локально

```powershell
git switch $ReleaseBranch
git pull --ff-only origin $ReleaseBranch
git status --short
$RcTag = "$Version-rc.$RcNumber"
$RcSha = git rev-parse HEAD
git tag --list $RcTag
git ls-remote --tags origin "refs/tags/$RcTag"
```

Дерево должно быть чистым, тег — свободным. Проверьте SHA удалённой ветки перед фиксацией.

```powershell
git rev-parse "origin/$ReleaseBranch"
```

Проверьте совпадение SHA и отсутствие обоих тегов перед созданием. Если любая проверка не прошла, исправьте причину или выберите следующий номер кандидата.

```powershell
if ((git rev-parse "origin/$ReleaseBranch") -ne $RcSha) { throw 'Релизная ветка изменилась' }
if (git tag --list $RcTag) { throw 'Локальный RC-тег занят' }
$RemoteRc = git ls-remote --tags origin "refs/tags/$RcTag"
if ($LASTEXITCODE -ne 0) { throw 'Не удалось проверить удалённый тег' }
if ($RemoteRc) { throw 'Удалённый RC-тег занят' }
git tag -a $RcTag $RcSha -m "Кандидат $RcTag"
if ($LASTEXITCODE -ne 0) { throw 'Тег не создан' }
git show --no-patch $RcTag
```

Сверьте вывод с ожидаемыми версией и SHA. Только затем отправляйте тег.

```powershell
git push origin "refs/tags/$RcTag"
if ($LASTEXITCODE -ne 0) { throw 'Тег не отправлен' }
git switch --detach $RcSha
```

SHA ветки должен совпасть с `$RcSha`. Используем аннотированный тег без обязательной подписи. Отправляем только этот тег. Push тега сам по себе не публикует образы.

Подготовьте изолированный локальный стек по [local-stage](../work/local-stage.md). Его БД и Redis должны быть отделены от рабочих сред. Новый стенд может начинаться с пустой БД, как при подготовке v1.1.0. Для проверки обновления существующей БД восстановите обезличенный срез и сохраните резервную копию. Проверьте целевую БД до запуска команд. Compose содержит фиксированные имена контейнеров, поэтому один лишь другой `--project-name` не гарантирует изоляцию.

При первой подготовке создайте два локальных файла окружения. В корневом `.env.local` задайте `POSTGRES_USER`, `POSTGRES_PASSWORD` и `POSTGRES_DB` для тестовой БД. В `apps/api/.env.local` укажите `DATABASE_URL` и `DIRECT_URL` с теми же учётными данными и адресом `postgres:5432`. Остальные обязательные настройки API перенесите из [apps/api/.env.example](../../apps/api/.env.example), используя отдельные тестовые значения.

Для API в контейнере задайте `REDIS_URL=redis://redis:6379`, `MAIL_TRANSPORT=smtp`, `MAIL_HOST=mailpit`, `MAIL_PORT=1025`, `COOKIE_DOMAIN=localhost`, `WEB_APP_URL=http://localhost`, `NODE_ENV=production`. Приложение открывается на `http://localhost`, почта — на `http://localhost:8026`. Не добавляйте локальные файлы окружения в Git. Остановка или `local:down` сохраняет прежнюю БД в томе, поэтому перед восстановлением среза проверьте его назначение.

```powershell
docker compose -f docker-compose.local.yml build api web
docker compose -f docker-compose.local.yml up -d postgres redis mailpit
docker compose -f docker-compose.local.yml stop api web caddy
docker compose -f docker-compose.local.yml exec postgres sh -c 'pg_isready -U "$POSTGRES_USER" -d "$POSTGRES_DB"'
```

Дождитесь `accepting connections`. При отказе проверьте состояние PostgreSQL и повторите `pg_isready` до продолжения.

Для существующей БД пройдите [проверку данных до и после обновления](../backend/prisma/README.md#проверка-существующих-данных-до-и-после-обновления). Для пустой БД срез и сравнение прежних задач не требуются. В обоих случаях применяйте миграции из нового образа при остановленном API. Общие команды `local:build` и `local:migrate` запускают API до миграций либо требуют уже работающий API и для несовместимого обновления не подходят.

```powershell
docker compose -f docker-compose.local.yml run --rm api node_modules/.bin/prisma migrate status --config prisma.config.mjs
```

Прочитайте результат до применения. Ожидающие миграции на новой или обновляемой БД допустимы. При ошибке соединения, неуспешной миграции или расхождении истории остановитесь и устраните причину.

```powershell
docker compose -f docker-compose.local.yml run --rm api node_modules/.bin/prisma migrate deploy --config prisma.config.mjs
docker compose -f docker-compose.local.yml run --rm api node_modules/.bin/prisma migrate status --config prisma.config.mjs
```

После успешного применения ожидающих миграций оставаться не должно. Для существующей БД выполните SQL-сверку из руководства Prisma и проверьте сохранность задач и связей. Для пустой БД тестовые данные создайте через интерфейс после запуска. Только после проверки миграций поднимайте приложение.

```powershell
docker compose -f docker-compose.local.yml up -d api web caddy
docker compose -f docker-compose.local.yml ps
docker compose -f docker-compose.local.yml logs --tail 100 api web
```

### Дымовые проверки

Откройте `http://localhost`. CI проверяет код, ручная проверка подтверждает работу собранного приложения с данными и браузером.

- Вход и регистрация открывают «Команды» или исходную внутреннюю ссылку. Выход завершает сессию.
- Возврат с главной в уже открытое приложение работает повторно. Команда и проект сохраняются после перезагрузки и перехода в профиль.
- Создание, просмотр и редактирование задачи отражаются в списке и доске. Поиск, фильтры и сортировка сохраняют ожидаемый результат.
- Доска открывается с нужными колонками. Перенос, настройка и архивация сохраняют задачи. Конфликт версии даёт `409` без потери данных, права ограничивают чужие действия.
- В мобильной эмуляции браузера на компьютере работают вход, создание и редактирование задачи и нижнее переключение колонок. Уменьшите также высоту окна и проверьте доступность кнопок формы.
- После действий в логах API и web нет новых критических ошибок.

Остановите стек с сохранением данных после проверки.

Штатный локальный production-образ web использует API на `localhost`. Вход с настоящего телефона по LAN этим образом не подтверждается, поскольку `localhost` у телефона указывает на сам телефон. Для отдельной LAN-проверки используйте настроенный dev-стенд с доступным адресом компьютера и проверьте брандмауэр. Результат такой проверки учитывайте отдельно от smoke собранного RC.

```powershell
docker compose -f docker-compose.local.yml stop
```

Не используйте `down -v` и `local:reset`. Сохраните краткий результат проверки RC и ограничения в комментарии к релизному PR. Непроверенные сценарии не отмечайте пройденными.

## 4. Исправьте блокеры и подтвердите RC

При блокере создайте отдельную ветку от актуальной релизной ветки.

```powershell
git switch $ReleaseBranch
git pull --ff-only origin $ReleaseBranch
$FixBranch = "fix/$Version-blocker-$RcNumber"
git switch -c $FixBranch
```

Внесите исправление, выполните подходящие проверки и создайте коммит только с нужными файлами. Если для одного кандидата нужны несколько fix-веток, задайте каждой свободное имя.

```powershell
git push -u origin $FixBranch
```

Откройте PR с base `$ReleaseBranch`. После ревью выполните Rebase and merge. Автоматический CI для PR в `release/*` может отсутствовать, поскольку [CI workflow](../../.github/workflows/ci.yml) выбирает PR в `main` и `develop`. При необходимости запустите **Actions → CI → Run workflow** для точного SHA исправления и дождитесь результата. Основной PR в `main` должен пройти свои проверки.

Обновите релизную ветку, выполните `$RcNumber += 1` и повторите шаг 3 с новым тегом. Одноразовую настройку из шага 1 повторять не нужно. Не меняйте уже созданный тег и не переносите результат старого smoke на новое дерево файлов.

После успешных проверок зафиксируйте подтверждённый кандидат.

```powershell
$ConfirmedRcTag = $RcTag
$ConfirmedRcSha = git rev-parse "${ConfirmedRcTag}^{commit}"
git fetch origin --tags
git rev-parse "origin/$ReleaseBranch"
gh pr checks $ReleasePr --repo $Repo
```

SHA удалённой релизной ветки должен совпасть с подтверждённым RC. При новых коммитах нужен новый RC и повторная проверка. Если интеграция с изменившимся `main` потребует дополнительных правок, проведите их через PR в release и снова подтвердите RC.

## 5. Слейте PR и поставьте финальный тег

Сверьте состав, миграции, ограничения, актуальность ревью и результаты CI главного PR. После подтверждения выполните в GitHub **Rebase and merge** релизного PR. Не используйте squash или merge-коммит для этого сценария.

Получите итоговый коммит именно из слитого PR.

```powershell
gh pr view $ReleasePr --repo $Repo --json state,mergedAt,mergeCommit,baseRefName,headRefName
$FinalSha = gh pr view $ReleasePr --repo $Repo --json mergeCommit --jq '.mergeCommit.oid'
git fetch origin --prune --tags
git switch main
git pull --ff-only origin main
git rev-parse origin/main
git diff --exit-code "${ConfirmedRcSha}^{tree}" "${FinalSha}^{tree}"
```

Продолжайте только для слитого PR в `main`, если `$FinalSha` получен и деревья совпали. Код `0` у `git diff` означает совпадение. Rebase может изменить SHA при тех же файлах. Если `origin/main` уже ушёл дальше `$FinalSha`, остановитесь и согласуйте целевой коммит. Не ставьте тег на случайный текущий HEAD.

Повторно проверьте свободный тег и создайте его на явном SHA.

```powershell
git tag --list $Version
git ls-remote --tags origin "refs/tags/$Version"
```

При занятом теге остановитесь. Следующий блок повторяет ключевые проверки перед фиксацией версии.

```powershell
if ((git rev-parse origin/main) -ne $FinalSha) { throw 'main изменился, проверьте целевой коммит' }
git diff --exit-code "${ConfirmedRcSha}^{tree}" "${FinalSha}^{tree}"
if ($LASTEXITCODE -ne 0) { throw 'Деревья RC и результата PR отличаются' }
if (git tag --list $Version) { throw 'Локальный финальный тег занят' }
$RemoteFinal = git ls-remote --tags origin "refs/tags/$Version"
if ($LASTEXITCODE -ne 0) { throw 'Не удалось проверить удалённый тег' }
if ($RemoteFinal) { throw 'Удалённый финальный тег занят' }
git tag -a $Version $FinalSha -m "Релиз $Version"
if ($LASTEXITCODE -ne 0) { throw 'Финальный тег не создан' }
node scripts/ci/release.mjs --tag $Version --expected-sha $FinalSha
if ($LASTEXITCODE -ne 0) { throw 'Проверка релиза не прошла' }
```

Проверьте напечатанные SHA и тег образов. Затем отправьте только финальный тег.

```powershell
git push origin "refs/tags/$Version"
```

[release.mjs](../../scripts/ci/release.mjs) проверяет формат тега, определяет SHA и вычисляет тег образов. При ошибке не продолжайте публикацию. Удалённый тег не переставляют даже при обнаруженной ошибке, исправления получают новую версию.

## Публикация релизных образов в GHCR

### Черновик и человеческий текст

Создайте черновик GitHub Release через **Releases → Draft a new release**. Выберите существующий `$Version`. Вставьте только человеческий текст из заметки, перечитайте его и ссылку сравнения с прошлой версией. Не переносите служебную часть в пользовательское описание.

Заголовок должен называть главное изменение. Для v1.1.0 использовали «v1.1.0 — задачи и канбан-доски». Ссылка сравнения имеет вид `https://github.com/ITBooster-practice/tracker-task/compare/<предыдущий-тег>...<новый-тег>`. Для текущих переменных её можно получить строкой `"https://github.com/$Repo/compare/$PreviousTag...$Version"`.

В интерфейсе сначала нажмите **Save draft**. Проверьте сохранённый черновик, затем переходите к публикации.

Выберите UI или CLI для создания черновика. Если выбрали CLI, сохраните согласованный пользовательский текст в отдельный UTF-8 файл вне репозитория.

```powershell
$ReleaseBody = Join-Path $env:TEMP "$Version-release-body.md"
notepad $ReleaseBody
```

Сохраните файл, закройте редактор и перечитайте текст. Затем передайте его через `--notes-file`.

```powershell
gh release create $Version --repo $Repo --verify-tag --draft --title "$Version" --notes-file $ReleaseBody
gh release view $Version --repo $Repo
```

Перед публикацией проверьте тег, заголовок и текст. В UI снимите отметку предварительного выпуска, выберите **Set as the latest release** и нажмите **Publish release**. Эквивалент для уже проверенного черновика в CLI выполняется отдельно.

```powershell
gh release edit $Version --repo $Repo --draft=false --prerelease=false --latest
gh release view $Version --repo $Repo
```

### Проверка запуска и образов

[Workflow «Релизные Docker-образы»](../../.github/workflows/cd-build-images.yml) запускается по событию GitHub Release `published` или вручную с существующим тегом. Черновик и простой push тега не запускают публикацию. Для повторного запуска используйте **Actions → Релизные Docker-образы → Run workflow** с `$Version`.

Workflow определяет точный SHA тега и запускает полный CI обоих приложений. Только после успешной проверки публикуются оба образа. Формат тега — `release-<tag>-sha-<первые 7 символов SHA>`.

```powershell
$ImageTag = "release-$Version-sha-$($FinalSha.Substring(0, 7))"
gh run list --repo $Repo --workflow cd-build-images.yml --branch $Version --event release --limit 5
```

Найдите запуск своей версии. ID виден в выводе CLI и в URL страницы Actions. Для ручного запуска используйте отдельную команду ниже. При запуске из `main` тег передаётся параметром `tag`, поэтому фильтр `--branch $Version` здесь не подходит. Сверьте нужный тег и SHA в summary выбранного запуска.

```powershell
gh run list --repo $Repo --workflow cd-build-images.yml --event workflow_dispatch --limit 5
```

```powershell
$RunId = Read-Host 'ID запуска публикации'
gh run watch $RunId --repo $Repo --exit-status
gh run view $RunId --repo $Repo
```

Продолжайте после успешного результата. В summary должны совпасть релизный тег, проверенный SHA и имена двух образов `ghcr.io/itbooster-practice/tracker-api:$ImageTag` и `ghcr.io/itbooster-practice/tracker-web:$ImageTag`. В **Releases** возле новой версии должна быть отметка **Latest**.

В текущем workflow web собирается с `NEXT_PUBLIC_API_URL=https://stage.easy-tasktraker.ru/api`. Адрес встраивается при сборке. Локально проверенный web-образ с localhost и опубликованный образ имеют разные настройки подключения.

Откройте **ITBooster-practice → Packages** под аккаунтом с доступом к приватным пакетам. В `tracker-api` и `tracker-web` найдите одинаковый `$ImageTag` и проверьте время публикации. При необходимости сопоставьте digest каждой версии с логами соответствующего шага сборки. Digest у API и web разные.

Дополнительно можно проверить версии через API GitHub, если текущая авторизация CLI уже имеет `read:packages` и доступ к организации.

```powershell
$PackageFilter = '.[] | select(.metadata.container.tags | index("' + $ImageTag + '")) | {id, digest: .name, tags: .metadata.container.tags}'
gh api --paginate 'orgs/ITBooster-practice/packages/container/tracker-api/versions?per_page=100' --jq $PackageFilter
gh api --paginate 'orgs/ITBooster-practice/packages/container/tracker-web/versions?per_page=100' --jq $PackageFilter
```

При нехватке разрешения выполните `gh auth refresh -h github.com -s read:packages` и подтвердите доступ в открывшемся браузере. Затем повторите запросы. При `403` или `404` проверьте также права организации и Packages UI. Не печатайте токены. Отсутствие доступа CLI не подтверждает отсутствие образов.

Успех **CI**, успех **Релизные Docker-образы** и запуск **Deploy Stage** означают разные действия. Автоматический деплой отключён. Для выпуска без деплоя не запускайте Deploy Stage и серверные скрипты. Публикация Release и образов не обновляет стенд.

## Ошибки и повторная проверка

- При падении CI или сборки откройте упавший шаг. Не отмечайте релиз готовым по одному опубликованному образу. После устранения внешней причины повторите workflow с тем же неизменённым тегом. Если требуется изменение кода, подготовьте новый выпуск.
- При ошибке миграции оставьте API остановленным и сохраните БД для разбора. Следуйте руководству Prisma. Возврат старого образа допустим только с совместимой схемой или восстановленной резервной копией.
- При несовпадении дерева подтверждённого RC и результата PR не создавайте финальный тег. Определите расхождение и повторите проверку согласованного кандидата.
- Если прервались между шагами, сначала перечитайте состояние ветки, PR, тега и Release. Не повторяйте создание объектов вслепую.

## Уборка веток

После подтверждения Latest и двух версий Packages сначала проверьте fix-ветки, затем release-ветку. Для каждой используйте её собственный слитый PR. После rebase проверка `--merged` может не распознать исходные коммиты.

Введите номер PR очищаемой ветки один раз. Для release это сохранённый `$ReleasePr`, для исправления найдите номер его PR в GitHub. Выполняйте дальнейший блок отдельно для каждой ветки.

```powershell
git status --short
```

При незакоммиченных изменениях остановитесь. Получите сохранённую вершину PR и реальное состояние веток.

```powershell
$CleanupPr = Read-Host 'Номер слитого PR очищаемой ветки'
$CleanupInfo = gh pr view $CleanupPr --repo $Repo --json state,baseRefName,headRefName,headRefOid,mergeCommit | ConvertFrom-Json
if ($LASTEXITCODE -ne 0 -or $CleanupInfo.state -ne 'MERGED') { throw 'PR не подтверждён как слитый' }
$CleanupBranch = $CleanupInfo.headRefName
$CleanupHead = $CleanupInfo.headRefOid
$CleanupMerge = $CleanupInfo.mergeCommit.oid
if (-not $CleanupHead -or -not $CleanupMerge) { throw 'Нет SHA для проверки' }
if ($CleanupBranch -eq $ReleaseBranch) {
  if ($CleanupInfo.baseRefName -ne 'main') { throw 'Неверная база релизного PR' }
} elseif ($CleanupBranch -like 'fix/*') {
  if ($CleanupInfo.baseRefName -ne $ReleaseBranch) { throw 'Исправление относится к другой базе' }
} else {
  throw 'Выбран PR другой ветки'
}
git switch main
git pull --ff-only origin main
git fetch origin --prune
$LocalHead = git rev-parse --verify "refs/heads/$CleanupBranch" 2>$null
$RemoteBranch = git ls-remote --heads origin "refs/heads/$CleanupBranch"
if ($LASTEXITCODE -ne 0) { throw 'Удалённая ветка не проверена' }
$RemoteHead = if ($RemoteBranch) { ($RemoteBranch -split '\s+')[0] } else { $null }
if ($LocalHead -and $LocalHead -ne $CleanupHead) { throw 'Локальная ветка содержит другую работу' }
if ($RemoteHead -and $RemoteHead -ne $CleanupHead) { throw 'Удалённая ветка изменилась после PR' }
git diff --exit-code "${CleanupMerge}^{tree}" "${CleanupHead}^{tree}"
if ($LASTEXITCODE -ne 0) { throw 'Деревья ветки и результата её PR отличаются' }
$CherryResult = git cherry origin/main $CleanupHead
if ($LASTEXITCODE -ne 0) { throw 'Проверка перенесённых коммитов не выполнена' }
$CherryResult
if ($CherryResult -match '^\+') { throw 'Есть коммиты для ручного разбора' }
```

При строках `+` в `git cherry` разберите каждый коммит вручную и остановите удаление до подтверждения переноса всех правок. Отсутствующая удалённая ветка допустима после автоматического удаления в GitHub. Если коммиты больше нельзя получить или проверить, сохраняйте локальную ветку до разбора.

После этих проверок удаление разрешено. Точное условие `--force-with-lease` защищает от удаления удалённой ветки, изменившейся после проверки. Эта команда удаляет ссылку, не перезаписывая её другим коммитом. При отказе остановитесь и перечитайте состояние.

```powershell
if ($RemoteHead) {
  git push "--force-with-lease=refs/heads/${CleanupBranch}:$CleanupHead" origin ":refs/heads/$CleanupBranch"
  if ($LASTEXITCODE -ne 0) { throw 'Удаление удалённой ветки отклонено' }
}
if ($LocalHead) {
  if ((git rev-parse "refs/heads/$CleanupBranch") -ne $CleanupHead) { throw 'Локальная ветка изменилась' }
  git branch -d $CleanupBranch
}
```

Если `-d` отказал из-за rebase, используйте `git branch -D $CleanupBranch` только после разбора отказа и повторного подтверждения всех проверок выше. Это отдельное осознанное действие.

Теги RC и финального релиза сохраняйте. Они связывают проверенные состояния с выпуском. Порядок будущего развёртывания описан отдельно в [руководстве инфраструктуры](./README.md) и [инструкции ручного stage-деплоя](./runbooks/step-2-manual-stage-deploy.md).
