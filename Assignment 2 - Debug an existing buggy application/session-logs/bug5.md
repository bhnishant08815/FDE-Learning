Report 5 is fixed: "today" now means the current UTC day, and the full suite passes (11 of 11).

| Step | Result |
|---|---|
| Failing test | New `test/orders-today.test.js`, with the time zone pinned to `Asia/Kolkata`. It returned `[]` instead of the 10:00 UTC order. |
| Root cause | `ordersCreatedToday` compared dates with `getFullYear()`, `getMonth()` and `getDate()`, which use the server's local time zone. `createdAt` is stored in UTC, so days were split at local midnight instead of UTC midnight. |
| Fix | `src/orders.js`: compare the UTC date prefix of `createdAt` with that of `now`. |
| Full suite | 11 pass, 0 fail. No existing tests edited. |

```js
const today = now.toISOString().slice(0, 10); // UTC day
return orders.filter((o) => o.createdAt.startsWith(today));
```

Nothing is committed, and I did not read `BUG_REPORTS.md` or any answers file.
