# Claude's unedited plan mode output

## Task tracker: exploration and due-date plan

I edited nothing. Plan mode asked for a plan file, but you said not to edit any file, so everything is here. I did not run `npm test`, because the tests write temp files.

**Marks:** **[probed]** = confirmed by an in-memory snippet on Node 22.23.2. **[inference]** = reasoned from the code or Node behaviour, not run. Unmarked = read directly in the code.

## Part 1: Exploration

## Overview

- A small JSON API for tasks, with no dependencies, ES modules, Node 18+ (`package.json:5-6`, `README.md:4`).
- Endpoints: `/health` (`src/server.js:7`) and `/tasks`, `/tasks/:id` (`src/routes/tasks.js:6`).
- Storage is one JSON file (`src/storage/fileStore.js:4-5`). Notifications are a stand-in that logs (`src/notify.js:1-7`).

| File | Role |
|---|---|
| `src/server.js:5-14` | HTTP server, top-level dispatch, listens on 3000 |
| `src/http.js:2-15` | `send` and `readJson` helpers |
| `src/routes/tasks.js:5-30` | Method routing and error mapping |
| `src/services/taskService.js:5-53` | Business rules |
| `src/validate.js:1-17` | Input checks |
| `src/storage/fileStore.js:7-18` | Load and save the whole file |
| `src/notify.js:2-8` | `sent` array and `notifyAssigned` |
| `test/taskService.test.js:16-47` | Six service-level tests |

## Architecture patterns

- **Layers:** route calls service (`tasks.js:2`), service calls validate, storage and notify (`taskService.js:1-3`).
- **Handled flag:** the route returns `false` when the path is not its own (`tasks.js:4-7`), then the server sends 404 (`server.js:8-9`).
- **Whole-file persistence:** each operation loads everything, changes it in memory and rewrites it (`taskService.js:37-42`).
- **Synchronous core:** storage uses sync file calls (`fileStore.js:9`, `:17`).
- **Errors:** `ValidationError` carries a list (`taskService.js:5-7`) and becomes a 400 (`tasks.js:26`). Every other error also becomes a 400 (`tasks.js:27`).
- **Side effects after save:** notify runs after `saveAll` (`taskService.js:29-30`, `:42-43`).
- **Config by environment:** `TASKS_FILE` (`fileStore.js:5`) and `NODE_ENV` (`notify.js:7`).
- **Tests:** they call the service directly against a fresh temp file (`test/taskService.test.js:11-14`). No HTTP tests.

## Data model

One entity, `Task`, stored as an array (`fileStore.js:17`).

| Field | Set at | Rules on create | Rules on patch |
|---|---|---|---|
| `id` | `taskService.js:22` (max + 1) | generated | **none, can be overwritten** |
| `title` | `taskService.js:23` | required, max 120, trimmed (`validate.js:5-6`) | non-empty only (`validate.js:14`) |
| `status` | `taskService.js:24` (`todo`) | input ignored | `todo`, `doing`, `done` (`validate.js:1`, `:13`) |
| `assignee` | `taskService.js:25` | text if present (`validate.js:7`) | text or null (`validate.js:15`) |
| `createdAt` | `taskService.js:26` | generated | **none, can be overwritten** |

## Traced flow: `PATCH /tasks/:id` reassigning a task

Example: `PATCH /tasks/1` with `{"assignee":"alex"}`.

| # | Step | Where |
|---|---|---|
| 1 | Server receives the request and parses the URL | `server.js:5-6` |
| 2 | Not `/health`, so hand off to the task routes | `server.js:7-8` |
| 3 | Path matches, `id` becomes the number 1 | `tasks.js:6-8` |
| 4 | PATCH branch is chosen | `tasks.js:17` |
| 5 | Body is buffered and JSON parsed (empty body gives `{}`) | `tasks.js:18`, `http.js:7-14` |
| 6 | `updateTask` validates the patch | `taskService.js:34-36`, `validate.js:11-16` |
| 7 | All tasks are read from disk | `taskService.js:37`, `fileStore.js:7-12` |
| 8 | Task is found, or `null` is returned | `taskService.js:38-39` |
| 9 | `reassigned` is computed **before** the change | `taskService.js:40` |
| 10 | The whole patch is merged into the task | `taskService.js:41` |
| 11 | The whole list is written back | `taskService.js:42`, `fileStore.js:15-17` |
| 12 | If reassigned and the new assignee is non-empty, notify | `taskService.js:43` |
| 13 | Message is pushed to `sent` and logged | `notify.js:4-7` |
| 14 | 200 with the task, or 404 | `tasks.js:19`, `http.js:2-4` |

Behaviour at the edges:

- Same assignee again: no notification (`taskService.js:40`).
- Unassigning with `null` or `""`: nobody is told (`taskService.js:43`).
- The previous assignee is never told (`notify.js:5`).
- Steps 7 to 11 have no `await`, so two requests in one process cannot interleave there **[inference]**. Two processes sharing the file could lose writes.

## Surprising or risky

| Severity | Finding | Evidence |
|---|---|---|
| High | A corrupt or unreadable file is treated as empty, so the next create overwrites all tasks **[inference]** | `fileStore.js:8-11`, `taskService.js:20-29` |
| High | A request for path `//` throws outside any `try`, which should crash the process **[URL throw probed, crash inferred]** | `server.js:5-6` |
| High | PATCH merges any field, including `id` and `createdAt` **[probed: validation passes]** | `validate.js:11-16`, `taskService.js:41` |
| High | No authentication, and no host is given to `listen`, so it is likely reachable from your network **[inference]** | `server.js:5-13` |
| Medium | A string body such as `"abc"` passes validation and adds keys `0`, `1`, `2` to the task **[probed]** | `validate.js:11-16`, `taskService.js:41` |
| Medium | Body size is unlimited | `http.js:9-10` |
| Medium | The file write is not atomic; a crash mid-write leaves a corrupt file, which triggers the first row **[inference]** | `fileStore.js:17` |
| Medium | If a real notifier threw, the task would be saved but the client would get 400 **[inference]** | `taskService.js:42-43`, `tasks.js:27` |
| Low | `/tasks/0` is treated as `/tasks`: GET lists all, POST creates | `tasks.js:8-13` |
| Low | A `null` body returns 400 with an internal TypeError message **[probed throw]** | `validate.js:13`, `tasks.js:27` |
| Low | The 120-character title limit and trimming apply only on create **[probed]** | `validate.js:6`, `:14`, `taskService.js:23` |
| Low | Deleting the highest id lets the next task reuse it | `taskService.js:22` |
| Low | Non-ASCII text split across chunks can be garbled **[inference]** | `http.js:10` |
| Low | The default data path depends on the folder you start from | `fileStore.js:5` |
| Low | Reassignment has no test; the only notify test covers create | `test/taskService.test.js:26-29` |

## Part 2: Plan for due dates

## Problem statement

The request is at `README.md:36`.

**Expected behaviour**

- A task may have a `dueDate`, set on create or patch, and cleared with `null`.
- `GET /tasks?overdue=true` returns unfinished tasks whose due date has passed.
- The assignee gets one reminder on the day before the due date.

**Constraints**

- No new dependencies, Node 18+ (`README.md:4`).
- Keep the layers above. Existing tasks without `dueDate` must work with no migration.
- Existing six tests keep passing.

**Assumptions (change these if wrong)**

- `dueDate` is a calendar date, `YYYY-MM-DD`, and "today" means UTC.
- A task due today is not overdue. A `done` task is never overdue or reminded.
- "Listed by overdue" means a filter, not a sort.
- One server process.

**Success check**

- `npm test` passes, including new tests for validation, the overdue filter and reminders.
- A task due tomorrow logs exactly one reminder, and none after a restart.

## Ordered steps

Before you start: the folder is not a git repo, so run `git init` and commit to have a way back. Run `npm test` for a baseline.

Name each new test with the prefix shown, so its command selects it. Check the pass count is above zero.

### 1. Make storage fail loudly (recommended prerequisite)

- **Change:** `loadAll` returns `[]` only when the file is missing (`ENOENT`), and throws otherwise.
- **Files:** `src/storage/fileStore.js`, `test/taskService.test.js`
- **Risk:** a damaged file now causes errors. On GET, the current route turns that into a 400 (`tasks.js:27`).
- **Verify:** `node --test --test-name-pattern=storage`

### 2. Validate `dueDate`

- **Change:** one shared date check used by both validators. Accept a real `YYYY-MM-DD` date or `null`.
- **Files:** `src/validate.js`, `test/taskService.test.js`
- **Risk:** `Date` silently turns `2026-02-30` into March 2 **[probed]**. Compare the round-tripped string, and check for an invalid date before calling `toISOString`.
- **Verify:** `node --test --test-name-pattern=validation`

### 3. Store it, and allow only known fields on PATCH

- **Change:** add `dueDate: input.dueDate ?? null` in `createTask`. In `updateTask`, copy only `title`, `status`, `assignee`, `dueDate`.
- **Files:** `src/services/taskService.js`, `test/taskService.test.js`
- **Risk:** clients that PATCH extra fields lose that ability. This is needed so nobody can forge the reminder marker in step 5.
- **Verify:** `node --test --test-name-pattern=dueDate`

### 4. Overdue filter

- **Change:** `listTasks` takes `overdue`: `dueDate && dueDate < today && status !== 'done'`. The route passes `overdue=true`.
- **Files:** `src/services/taskService.js`, `src/routes/tasks.js`, `test/taskService.test.js`
- **Risk:** UTC "today" can differ from the user's date by a day. The test covers the service only, not the route line.
- **Verify:** `node --test --test-name-pattern=overdue`

### 5. Reminder logic

- **Change:** add `notifyDueSoon(task)`, and `sendReminders(now = new Date())` for unfinished, assigned tasks due tomorrow.
- **No duplicates:** store `remindedFor = "<dueDate>:<assignee>"`, so a new date or assignee re-arms it.
- **Files:** `src/notify.js`, `src/services/taskService.js`, `test/taskService.test.js`
- **Risk:** send then save can repeat a reminder after a crash; save then send can lose one. I suggest send then save, per task, with errors caught.
- **Verify:** `node --test --test-name-pattern=reminder`

### 6. Schedule it

- **Change:** inside the main-module block, run `sendReminders()` at startup and hourly with `setInterval`. Catch errors so the timer cannot crash the server.
- **Files:** `src/server.js`
- **Risk:** if the server is down the whole day before, that reminder is never sent. Several processes would send duplicates.
- **Verify** (PowerShell; expect one `[notify]` line, then stop with Ctrl+C and run `npm start` again to expect none):

```powershell
$env:TASKS_FILE="$env:TEMP\due-check.json"; Set-Content $env:TASKS_FILE ('[{"id":1,"title":"t","status":"todo","assignee":"sam","dueDate":"' + (Get-Date).ToUniversalTime().AddDays(1).ToString('yyyy-MM-dd') + '"}]') -Encoding ascii; npm start
```

`TASKS_FILE` stays set in that shell; clear it with `Remove-Item Env:TASKS_FILE`.

### 7. Document it

- **Change:** add `dueDate`, `?overdue=true`, the reminder rule and the UTC assumption.
- **Files:** `README.md`
- **Risk:** the stated test count (`README.md:11`) goes stale.
- **Verify:** `Select-String -Path README.md -Pattern "dueDate|overdue"`

## Open questions

| Question | Default in this plan |
|---|---|
| Whose timezone defines "today"? | UTC |
| Date only, or date and time? | Date only |
| A task is created or assigned on its due date: remind? | No, only the day before |
| May a due date be in the past? | Yes |
| Does "listed by overdue" also mean sorting? | Filter only |
| Will more than one server process run? | No |

## Left out of this plan

- The `//` crash, authentication, body limit and atomic writes are separate fixes.
- I would do the `//` crash first, since a crash also stops the reminder timer.
