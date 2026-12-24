Report 3 is fixed: `-1`, `"abc"`, `0` and `1.5` now return `400 {"error":"Invalid quantity: it must be a positive whole number"}`, with no stack trace. The full suite passes, 9 of 9.

| Step | Result |
|---|---|
| Failing test first | `test/invalid-quantity.test.js` (new) failed with `500 !== 400` |
| Fix in `src/orders.js` | Checks every quantity before any stock is written |
| Fix in `src/server.js` | Returns a 400 with only the error message |
| Existing tests | Not edited |
| Commit | None |

The bug was worse than the report says: from reading the code, `-1` also **added** a unit of stock before crashing. The test now checks that stock stays unchanged.

**Still open, outside this report:** other errors still return a 500 with a stack trace. From the code, these include:
- unknown product
- not enough stock
- malformed JSON
- a body with no `items`

That leaks internal details to any client, so I'd fix it next as its own change.
