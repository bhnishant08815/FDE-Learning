# Debug an existing buggy application

**Result:** all five reported bugs are fixed, each with a regression test and its own commit. The full suite passes (26 of 26) with the server in UTC, India and Los Angeles time. No existing test was edited.

| What | Where |
|---|---|
| Fixed code and history | `shop-debug` folder, run `npm test` |
| Claude's answer for each bug | `session-logs` folder |

## How it was done

Each bug got a new `claude -p` session (Sonnet). It received the report text word for word from `BUG_REPORTS.md`, then this instruction:

> Fix this bug. First write a failing test and run it. Then state the root cause in two sentences. Then make the smallest fix and run the full suite until green. Do not edit existing tests. Do not read BUG_REPORTS.md or any answers file. Do not commit.

No session was told a file or a cause. A main Claude Code session started these runs, committed the results and drafted this document.

## The five bugs

| Bug | Report given | Root cause | Fix | First attempt correct | Added to the prompt |
|---|---|---|---|---|---|
| 1 | Report 1: Order list shows the wrong orders | Pages start at 1 but the offset was `page * size`. Page 1 therefore skipped the first five orders. | `(page - 1) * size` | Yes | Nothing |
| 2 | Report 2: Discount stays after I remove an item | `applyPromo` stored the discount as a fixed amount. Changing the cart updated the subtotal but not that amount. | Store the rate, work out the discount in `total` | Yes for the fix, no for the process: its test commands were blocked, so it ran no tests | Nothing. I ran the tests afterwards |
| 3 | Report 3: Strange quantity crashes the server response | Quantity was never checked, so `new Array(-1)` threw an error. The server returned every error as a 500 with its stack trace. | Check quantity before touching stock, return 400 | Partly: invalid quantities were fixed, but other errors still leaked the stack trace | Nothing. Finished in a follow up |
| 4 | Report 4: Two people bought the last headset | Stock was read, then awaited, then written. Two orders could both read 1 before either wrote. | Check and decrement in one step with no `await` between | Partly: the race was fixed, but the refused customer got a 500 instead of "out of stock" | Nothing. Finished in a follow up |
| 5 | Report 5: "Orders created today" is wrong near midnight | The date was compared using the server's local time zone. Orders are stored in UTC, so the day changed at the wrong moment. | Compare the UTC date | Yes | Nothing |

**Proof that the tests are real:** each new test was run against the commit just before its fix, and every one failed there.

## Follow up fixes, each a separate commit

These came from reviewing the result, after the answer key had been opened. Tests were written first and failed first.

| Problem found | Fix |
|---|---|
| Out of stock, unknown product and bad JSON returned a 500 with a stack trace | 409 or 400 with a short message. Unexpected errors return "Internal error" and are logged on the server |
| One request to `//` crashed the whole server | Returns 400 |
| A refused order kept the stock it had already taken for earlier items | An order takes all its stock or none |
| Names such as `toString` were accepted as products or promo codes | Only real products and codes are accepted |

## Comparison with ANSWERS.md

- All five root causes match the key.
- The first fix for bug 1 missed one point in the key: pages below 1 must be rejected. A follow up added it.
- The first fix for bug 3 missed another: never return `err.stack`. A follow up added it.

## What I would do differently

- Check that the test command is allowed before starting, so no session has to work blind like bug 2.
- Test through the HTTP API as well as the functions. The bug 4 test passed while real customers would still have seen a 500.
- "Smallest fix" keeps changes focused, but someone still has to read what Claude lists as left open.

## Limits

- Later sessions could see earlier fixes in the code, because all runs shared one repository.
- Stock and orders live in memory. With a real database, the stock step must be one conditional update inside a transaction.
