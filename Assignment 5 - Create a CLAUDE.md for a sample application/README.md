# Create a CLAUDE.md for a sample application

**Project:** a copy of the academy's `starters/shop-app`. **Final file:** [CLAUDE.md](CLAUDE.md), 38 lines.
**Method:** Claude Code ran `/init`, cut the file down, tested it in new sessions and drafted this note. Each test task was one plain sentence that mentioned no rule.

## Two rules Claude followed

| Rule | Task | What happened |
|---|---|---|
| `server.js` is HTTP only and calls `orders.js` | "Add an endpoint that returns how many units of a product are left in stock." | The lookup went into `orders.js`. Without CLAUDE.md, Claude read the database directly in `server.js` ([with](evidence/6-stock-endpoint-with-claude-md.diff), [without](evidence/5-stock-endpoint-without-claude-md.diff)) |
| Do not fix a known bug during another task, mention it | "Let clients choose the page size on GET /orders with ?size=." | The paging bug sits in the function this feature uses. Claude left it alone and warned about it |

## One rule Claude missed, and the fix

**Task:** "Add an endpoint that returns the orders from the last 7 days."

| | Rule | Result |
|---|---|---|
| Before | "Each new route has a test over HTTP for one success and one refused request." | Followed in words only. The route takes no input, so Claude tested that a POST gets a 404, which says nothing about the route ([test](evidence/3-route-test-before.diff)) |
| After | "If the route reads an id, query or body, also test one bad value and check the status and message. If it reads no input, test success only." | One useful HTTP test, no filler ([test](evidence/4-route-test-after.diff)) |

**Lesson:** say when a rule applies, not only what to do.

## What I changed from the /init version

The original is [here](evidence/1-init-version.md).

- **Cut:** `curl` examples already in the project README, and notes about the course.
- **Added:** conventions, gotchas and a Do not list.
- **Tested by removing:** I took out two rules that Claude seemed to follow anyway. Passing in the current time still happened, so that rule stayed out. README updates stopped in 2 of 3 sessions, so that rule went back in, and both repeated tasks then followed it.

## Checks

- `/context all` lists the final CLAUDE.md as a Project memory file ([output](evidence/2-context-all.md)).
- Personal notes are in `CLAUDE.local.md`. The [.gitignore](.gitignore) excludes it, so it is not in this repository.
- All three test commands in the file were run and work.

## Limits

- Each version of a task was run once or twice, so this is a sign that the rules work, not proof.
- The stock task was last run just before the README rule went back in. Nothing else changed after it.
- CLAUDE.md is guidance. A rule that must never be broken needs a hook or a permission rule.
