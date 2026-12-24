The bug is fixed: for the last headset, one order now succeeds and the other is refused with `Not enough stock for HD-03`. The full suite passes (10/10), and I haven't committed anything.

- **Failing test first:** `test/concurrent-orders.test.js` failed before the fix, with both orders `fulfilled`.
- **Root cause:** `createOrder` read and checked stock in one `await` step and wrote it in another, so two orders could both read `1` before either wrote. Both passed the check, and one stock update overwrote the other.
- **Fix:** a new `takeStock` in `src/db.js` checks and decrements with no `await` in between, and `createOrder` in `src/orders.js` now uses it. `setStock` has no callers left. With a real database, this would be `UPDATE ... SET stock = stock - ? WHERE sku = ? AND stock >= ?`.

Two related problems I noticed in the code and left unchanged:

| Problem | Effect |
|---|---|
| A multi-item order fails on a later item (out of stock or unknown product) | Stock already taken for earlier items isn't returned, even though no order is created |
| `src/server.js` treats "out of stock" as a server error | The customer gets HTTP 500 with a stack trace; a 409 with just the message would be correct |

The first one loses real stock, so I'd fix it next.
