# Shop app

Small order API with in-memory data. Node 18+, ES modules, no dependencies, nothing to install or build.

## Commands

- All tests: `npm test`
- One file: `node --test test/cart.test.js`
- One test: `node --test --test-name-pattern="valid promo code" test/cart.test.js`
- Run the API on port 3000: `npm start`

## Architecture

- `src/server.js`: HTTP only. Reads the request, calls `orders.js`, sends JSON. No business rules.
- `src/orders.js`: order rules. The only file that writes orders or stock.
- `src/db.js`: stands in for a database. Stock calls are async with a short delay, like a real network call.
- `src/cart.js`: promo codes and totals. Not connected to the API: `createOrder` works out its own total.

## Conventions

- Round money only when returning it: `Math.round(x * 100) / 100`.
- Test names are lower case sentences that state the rule: `'an unknown product is rejected'`.
- Test each new route over HTTP, on port 0, not 3000. If the route reads an id, query or body, also test one bad value and check the status and message. If it reads no input, test success only.
- When you add a route or a parameter, add a `curl` example under "Try the API" in `README.md`.

## Gotchas

- Passing tests do not mean the app is correct. `BUG_REPORTS.md` lists known bugs that no test covers.
- Tests in one file share stock and orders. Compare with a value read before the action, not a fixed number.
- An `await` between reading and writing stock lets two orders take the same unit.
- `createdAt` is stored in UTC.

## Do not

- Add dependencies. Use Node built-ins.
- Edit or delete an existing test to make it pass.
- Let an expected error, such as an unknown product, reach the shared `catch` in `server.js`. It returns a 500 with `err.stack` (a known bug). Return a 4xx from the route instead.
- Fix a bug from `BUG_REPORTS.md` as part of another task. Mention it instead.
