# Explore an unfamiliar codebase and produce an implementation plan

**Project:** Task Tracker starter. **Feature to plan:** due dates.
**Method:** Claude Code ran in plan mode with read only tools. A main Claude Code session then checked its claims, edited the plan and drafted this page. The [unedited output](claude-first-draft.md) is included. No source file was edited: the project is identical to the starter, and its 6 tests pass.

## Architecture summary

A small JSON API with no dependencies. Each layer only calls the one below it.

| Layer | File | Job |
|---|---|---|
| Server | `src/server.js:5-10` | Parses the URL, passes `/tasks` on, otherwise 404 |
| Route | `src/routes/tasks.js:5-30` | Picks the action, turns errors into a 400 |
| Service | `src/services/taskService.js` | Business rules |
| Validation | `src/validate.js` | Returns a list of errors |
| Storage | `src/storage/fileStore.js:7-18` | Reads and rewrites one JSON file each time |
| Notification | `src/notify.js:4-8` | Stand-in: records and logs a message |

**Data:** one entity, a task: `id`, `title`, `status` (`todo`, `doing`, `done`), `assignee`, `createdAt`.

**Traced request,** `PATCH /tasks/1` with `{"assignee":"alex"}`:

1. `server.js:8` hands it to `tasks.js:18`, which reads the body and calls `updateTask`.
2. `taskService.js:35` validates it, and `:37` loads every task.
3. `:40` works out whether the assignee changed, before `:41` merges the patch.
4. `:42` saves the file, then `:43` notifies alex.

**Findings that affect this feature.** The first three were confirmed by running code in a separate copy, the last by reading:

| Finding | Where | Why it matters here |
|---|---|---|
| PATCH saves any field, even `id` | `taskService.js:41` | `{"dueDate":"garbage"}` is already stored today |
| Create drops unknown fields | `taskService.js:21-27` | `dueDate` must be added there |
| JavaScript turns `2026-02-30` into 2 March | Date parsing | The date check must reject it |
| Nothing runs on a schedule | `server.js:12-14` | A reminder needs a timer |

## Problem statement

Teams cannot see which tasks are late, and assignees get no warning before a deadline.

**Expected behavior**
- A task can have an optional `dueDate` (`YYYY-MM-DD`), set on create or PATCH and removed with `null`.
- `GET /tasks?overdue=true` lists unfinished tasks whose due date has passed. Due today is not overdue.
- The assignee gets one reminder the day before. Finished or unassigned tasks get none.

**Constraints:** no new dependencies, same layers, existing tasks keep working, existing tests stay unchanged.

**Success check:** `npm test` passes with the new tests, and a task due tomorrow logs exactly one reminder, even after a restart.

## Implementation plan

Before step 1, copy the project, run `git init` and commit. Commit again after each step. Start each new test's name with the word in its command.

| # | Step | Files | Main risk | Verify |
|---|---|---|---|---|
| 1 | Validate `dueDate`: a real date, or `null` | `validate.js` | Impossible dates such as 30 February get through | `node --test --test-name-pattern="validate"` |
| 2 | Let PATCH change only `title`, `status` and `assignee` | `taskService.js` | A client relying on extra fields stops working | `node --test --test-name-pattern="patch"` |
| 3 | Store `dueDate` on create, allow it on PATCH | `taskService.js` | Old tasks have no such field | `node --test --test-name-pattern="store"` |
| 4 | Add the overdue filter to `listTasks` | `taskService.js` | Off by one day: test yesterday, today, tomorrow and done | `node --test --test-name-pattern="overdue"` |
| 5 | Read `?overdue=true` in the route, tested over HTTP | `routes/tasks.js`, new `test/api.test.js` | No HTTP tests exist yet | `node --test --test-name-pattern="route"` |
| 6 | Find tasks due tomorrow that need a reminder. Pass the clock in | `taskService.js` | Time zone and month end | `node --test --test-name-pattern="select"` |
| 7 | Send each reminder once. Save a marker of due date and assignee, so changing either allows a new one | `notify.js`, `taskService.js` | A crash between send and save repeats one | `node --test --test-name-pattern="remind"` |
| 8 | Run the reminder check at startup and every hour | `server.js` | An error in the timer could stop the server, so catch it | `npm start` twice with one task due tomorrow: one `[notify]` line, then none |
| 9 | Document the field, filter and reminder rule | `README.md` | Docs drift from behavior | `grep -n "dueDate\|overdue" README.md` |

After every step run `npm test` and **check that the total went up**. A name that matches no test still exits as a success and shows "pass 1", so the filtered command alone is not proof.

## What I changed in Claude's plan

| Change | Reason |
|---|---|
| Removed "make storage fail loudly" | Real problem, but not part of due dates. Listed below instead |
| Split "store it and limit PATCH" into steps 2 and 3 | Two different behaviors to review |
| Split the overdue step into 4 and 5, with an HTTP test | The draft left the route untested |
| Split the reminder step into 6 and 7 | Choosing who to remind and never repeating are separate risks |
| Corrected how to confirm a test ran | The draft said to look for a pass count above zero, but a name matching nothing also shows 1 |

## Open questions

| Question | Assumed for now |
|---|---|
| Whose time zone decides "today"? | UTC |
| Should a task created or assigned on its due date trigger a reminder? | No |
| If the server is down all day before, send a late reminder? | No, it is missed |
| Will more than one copy of the server run? | No. Two copies could send duplicates and overwrite each other's saves |

## Existing problems left out of scope

- A damaged data file is read as empty, so the next save **erases every task** (`fileStore.js:10-11`). Fix this first, as its own change.
- One request to `//` crashes the server (`server.js:6`), which would also stop reminders.
- There is no sign in, so anyone who can reach the server can change tasks.
