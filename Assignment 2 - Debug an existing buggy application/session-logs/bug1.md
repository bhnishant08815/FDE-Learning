Page 1 now shows your first orders and page 2 shows the next ones. The full suite passes (6 of 6), and nothing is committed.

| Step | Result |
|---|---|
| Failing test (`test/pagination.test.js`, new file) | With 6 orders, page 1 returned `[6]` instead of `[1,2,3,4,5]` |
| Fix (`src/orders.js:27`) | `page * size` changed to `(page - 1) * size` |
| Full suite (`npm test`) | 6 passed, 0 failed; no existing tests edited |

**Root cause:** `listOrders` computed the offset as `page * size` although pages start at 1, so page 1 skipped the first 5 orders. Every page was shifted forward by one, which is why later pages came back empty while the first orders never appeared.

I noticed two other problems while reading the code, and left both unchanged:
- `src/server.js:36` sends the error stack trace to the client on any 500.
- `createOrder` in `src/orders.js` can oversell when two orders arrive at once, and can reduce stock for earlier items even if a later item fails.
