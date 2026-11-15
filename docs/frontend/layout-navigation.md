# Frontend Layout, Route Groups и Навигация

Рабочий интерфейс `apps/web` объединяет страницы в общий layout с header и sidebar. Каркас и навигация находятся в `apps/web/widgets/main-layout`; ниже описаны точки подключения, выбор команды и проекта и добавление пунктов меню.

## 1) Route groups и точки входа

В проекте используется App Router (`apps/web/app`) с route groups:

- `(dashboard)` — защищенная часть приложения с рабочим интерфейсом.
- `(auth)` — страницы авторизации.

Текущая раскладка:

```text
apps/web/app/
├── layout.tsx                 # RootLayout: html/body + Providers
├── page.tsx                   # Landing (без dashboard-layout)
├── (dashboard)/
│   ├── layout.tsx             # Подключает MainLayout (sidebar + header)
│   ├── projects/page.tsx
│   ├── tasks/page.tsx
│   ├── boards/page.tsx
│   └── sprints/page.tsx       # legacy redirect на /boards
└── (auth)/
    ├── layout.tsx             # Центрирует auth-страницы
    ├── auth-form-layout.tsx   # Общая обёртка для форм авторизации
    ├── login/page.tsx
    └── register/page.tsx
```

Важно:

- Имя группы в скобках не попадает в URL.
- `/projects`, `/tasks`, `/boards` отрисовываются внутри `MainLayout`.
- `/sprints` оставлен как legacy redirect на `/boards`.
- `/login`, `/register` используют отдельный auth-layout и не показывают sidebar/header.

Подключение `tasks/new`, просмотр по `taskId` и параметры списка описаны в [руководстве по созданию, просмотру и редактированию задач](./task-workflow.md).

Общая форма создания и настройки доски, локальные изменения колонок и сохранение описаны в [руководстве по редактору доски](./board-settings.md).

## 2) Где лежат Sidebar/Header

Основные компоненты layout находятся в `apps/web/widgets/main-layout`:

- `ui/main-layout.tsx` — собирает каркас:
  - `sidebar={<Sidebar />}`
  - `header={<Header />}`
- `ui/layout.tsx` — базовая двухколоночная разметка:
  - слева `aside` (desktop),
  - справа `header` + `main`.
- `ui/sidebar/sidebar.tsx` — меню разделов, блок пользователя.
- `ui/header/header.tsx` — toggle/sidebar-trigger, уведомления (заглушка), переключатель темы, профиль. Применение темы описано в [дизайн-системе](../design-system/README.md#цвета-и-темы).

[ProfileLink](../../apps/web/widgets/main-layout/ui/header/profile-link.tsx) в header с 768px ведёт прямо в `ROUTES.profile`. Ниже 768px профиль доступен в открытом sidebar. В `MobileSidebarAccount` аватар и имя ведут в профиль через `renderProfileLink` общего UserSummary. Роль остаётся вне ссылок.

До 768px Header одинаков на всех рабочих страницах: слева название текущего проекта, иначе команды, иначе «Tracker Task» (`sidebarWorkspace.title`), справа доступные уведомления, тема и кнопка sidebar. Данные берутся из общего с Sidebar `useWorkspaceContext`; размеры и сокращение длинного названия заданы в [дизайн-системе каркаса](../design-system/README.md#контейнеры-отступы-и-адаптивность).

Для выхода используйте общий [LogoutButton](../../apps/web/features/auth/ui/logout-button.tsx) из `features/auth`: в sidebar он отображается отдельной иконкой, в личном кабинете — кнопкой в `PageHeader.actions`, включая загрузку и ошибку страницы. Все экземпляры блокируют повторный выход на время запроса. [useLogout](../../apps/web/shared/api/use-auth.ts) после успеха API очищает пользователя и контекст рабочей области, отменяет запросы, очищает кэш и переводит на `/login?clearAuth=1`. При ошибке кнопка показывает toast и позволяет повторить запрос; очистка и переход не выполняются.

### Контекст команды и проекта

[Store рабочей области](../../apps/web/shared/lib/workspace-context/store.ts) сохраняет `ownerId`, `teamId` и `projectId` в `localStorage` под ключом `workspace-context`. `ownerId` — идентификатор текущего пользователя: выбор принадлежит аккаунту. [useWorkspaceContext](../../apps/web/widgets/main-layout/model/use-workspace-context.ts) связывает сохранённый выбор с маршрутом и загружает списки и детали команды и проекта с ключами запросов, включающими аккаунт.

При переходе на `/teams/[id]/…` команда из URL имеет приоритет; маршрут проекта также задаёт `projectId`. Это действует для прямой ссылки, перезагрузки и переходов назад/вперёд. Глобальные страницы, например профиль или список команд, сохраняют выбор. Переход к другой команде сбрасывает прежний проект; переход внутри той же команды сохраняет его, если URL не задаёт другой проект. Селекторы sidebar выбирают команду или проект и открывают соответствующую страницу.

Выход и смена аккаунта очищают прежний контекст. Ответ `403` или `404` запроса деталей команды сбрасывает команду вместе с проектом, а такой ответ для проекта — только проект. Успешное удаление выбранной сущности очищает тот же уровень; проект другой команды не используется. Загрузка, пустой или неполный список и ошибка `5xx` не считаются подтверждением потери доступа и не сбрасывают выбор.

### Пользователь и роль в Sidebar

[SidebarUser](../../apps/web/widgets/main-layout/ui/sidebar/sidebar-user.tsx) при ширине меньше 768px и раскрытом sidebar показывает `MobileSidebarAccount` с UserSummary и кнопкой выхода. В остальных случаях он показывает кнопку выхода.

Общий для `MobileSidebarAccount` и `ProfileLink` [useAccountSummary](../../apps/web/widgets/main-layout/model/use-account-summary.ts) получает профиль через `useMe`, команду через `useTeamDetail(teamId)` и проект через `useProjectDetail(teamId, projectId)`. Идентификаторы хук получает из `useWorkspaceContext`. Запросы деталей привязаны к аккаунту. Имя и инициалы готовят `getUserDisplayName` и `getNameInitials` из `shared/lib/user`.

Роль определяется по участнику `team.members` с идентификатором текущего пользователя. Подпись принимает значения «Владелец команды», «Администратор» или «Участник команды». Хук проверяет совпадение `team.id`, `project.id` и `project.teamId` с выбранным контекстом. Это роль в команде, которая даёт доступ к проекту; отдельную роль проекта блок не назначает.

Без выбранной команды, при загрузке или повторном запросе контекста, ошибке, несовпадении идентификаторов или отсутствии пользователя в составе команды блок показывает нейтральное «Роль не определена». На глобальных страницах роль определяется по сохранённой команде и проекту.

Меняйте получение данных и правила контекста в `useAccountSummary`, подключение мобильного блока — в `SidebarUser`, общую композицию — в презентационном [UserSummary из UI-kit](../../packages/ui/README.md#usersummary). Размеры и состояния заданы в [дизайн-системе](../design-system/README.md#usersummary).

## 3) Как работает сворачивание Sidebar

### Desktop-навигация

На всех рабочих страницах постоянный sidebar и кнопка его сворачивания появляются с `xl` (1280px). Ниже 1280px кнопка меню открывает sidebar через Sheet. При ширине 768–1279px Header показывает название приложения «Tracker Task» из `sidebarWorkspace.title`; ниже 768px шапка показывает контекст рабочей области. Норма адаптивности — в [дизайн-системе](../design-system/README.md#контейнеры-отступы-и-адаптивность).

- Состояние хранится в Zustand store: `widgets/main-layout/model/sidebar/store.ts`.
- Store имеет `isOpen`, `open`, `close`, `toggle`.
- Zustand persist сохраняет только `isOpen` в cookie `sidebar-state` со значением `true` или `false` (`path=/`, `max-age=31536000`, `SameSite=Lax`). `DashboardLayout` читает cookie через `await cookies()` и передаёт `initialSidebarOpen` в `MainLayout`; `SidebarStateProvider` создаёт отдельный store для экземпляра layout с общим начальным состоянием для SSR и гидратации. При отсутствии или некорректном значении cookie sidebar раскрыт. Если запись cookie недоступна, переключение работает в памяти. Мобильный `<Sidebar forceOpen />` не меняет сохранённый desktop-выбор.
- В `Header` кнопка `SidebarToggle` вызывает `toggle`.
- В `Sidebar` ширина переключается по `isOpen`:
  - открыто: `w-56`,
  - свернуто: `w-12`.
- Контент не скрывается полностью: остаются иконки, текст пунктов меню скрывается.
- В свёрнутом состоянии ссылки и селекторы используют общий Tooltip справа вместо нативного `title`. Геометрия контролов и отступы заданы в [дизайн-системе](../design-system/README.md#usersummary). Недоступные пункты показывают причину через общий `SidebarMenuItem`, как описано ниже.

Недоступный свёрнутый `SidebarSelector` остаётся фокусируемой кнопкой с `aria-disabled`. Tooltip объясняет причину при наведении, фокусе и нажатии, например «Сначала выберите команду». Такой селектор не создаёт dropdown и не вызывает `onSelect`. У доступного селектора открытие dropdown закрывает подсказку; `modal={false}` сохраняет возможность нажимать соседние контролы. Изменение вида или доступности закрывает открытые меню и подсказку.

### Мобильная навигация

- Ниже порога desktop-навигации aside скрыт, вместо него используется `MobileSidebarTrigger`.
- `MobileSidebarTrigger` до 768px открывает полноэкранный `Sheet` справа; при 768–1279px — слева шириной 260px. С 1280px используется постоянный sidebar.
- Внутрь `Sheet` рендерится `<Sidebar forceOpen />`:
  - мобильный сайдбар всегда в раскрытом виде,
  - выбор команды или проекта и переход по ссылке бренда или пункта меню вызывают `onNavigate` и закрывают `Sheet`.

## 4) Как собирается меню

[getSidebarSections](../../apps/web/widgets/main-layout/model/sidebar/navigation.ts) строит секции меню по выбранной команде, проекту и правам. Адреса задаёт [shared/config/routes.ts](../../apps/web/shared/config/routes.ts); `getSidebarRouteId(pathname)` определяет активный раздел. Breadcrumbs в `Header` не отображаются.

Для перехода пункт получает `href`, для недоступного действия — `disabledReason`, например «Сначала выберите проект». Не используйте `#` вместо адреса. Разделы без доступа скрываются; ссылка на настройки выбранной команды доступна владельцу и администратору. Пока права проверяются, пункт объясняет ожидание, а без команды предлагает сначала выбрать её.

Один [SidebarMenuItem](../../apps/web/widgets/main-layout/ui/sidebar/sidebar-menu-item.tsx) обслуживает раскрытый, свёрнутый и мобильный sidebar. Доступный пункт — ссылка с `aria-current` для активного раздела. Недоступный пункт — кнопка с `aria-disabled` и связанным через `aria-describedby` объяснением; она остаётся в порядке фокуса и показывает tooltip при наведении, фокусе и нажатии, включая touch. Такой пункт не выполняет переход и не закрывает мобильное меню.

## 5) Практические правила

- Для нового пункта добавьте адрес и сопоставление активного раздела в `shared/config/routes.ts`, затем пункт в `getSidebarSections`. Используйте контекст и правила доступа из `useWorkspaceContext`.
  Для пункта, зависящего от проекта, задавайте `href` только при наличии команды и проекта, иначе передавайте причину недоступности:

```typescript
const taskItem = {
	title: 'Задачи',
	href: teamId && projectId ? teamRoutes.projectTasks(teamId, projectId) : undefined,
	disabledReason: !teamId
		? 'Сначала выберите команду'
		: !projectId
			? 'Сначала выберите проект'
			: undefined,
	routeId: SIDEBAR_ROUTE_IDS.tasks,
	icon: ListTodo,
}
```

Для auth-страниц breadcrumbs и sidebar не рендерятся.
