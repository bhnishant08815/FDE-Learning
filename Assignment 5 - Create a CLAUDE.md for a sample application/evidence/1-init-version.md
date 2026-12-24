# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

A tiny shop app (products, cart, orders, HTTP API) used for Concretio FDE Academy assignments. ES modules, Node 18+, no dependencies.

## Commands

No build or lint step is configured.

| Task | Command |
|---|---|
| All tests | `npm test` |
| One test file | `node --test test/cart.test.js` |
| One test by name | `node --test --test-name-pattern="promo code" test/cart.test.js` (Node 18.11+) |
| Start API on port 3000 | `npm start` |

Exercise the API (in PowerShell use `curl.exe`, and mind the JSON quoting):

```
curl -X POST localhost:3000/orders -d '{"items":[{"sku":"KB-01","quantity":2}]}'
curl localhost:3000/orders?page=1
curl localhost:3000/orders/today
```

## Architecture

- `src/server.js` (routing, JSON parsing, error to status mapping) calls `src/orders.js`, which calls `src/db.js`.
- `src/cart.js` is not exposed over HTTP. It only reads `products` from `db.js`, and only the tests use it.
- `src/db.js` is an in-memory store. `getStock` and `setStock` are async with a small delay to imitate a real database, so other requests can run between any two awaits.
- State lives in module scope and resets on restart. Tests in the same file share stock and orders; there is no reset helper.
- `server.js` exports `server` and only listens when run directly, so tests can import it and listen on their own port.

## Debugging assignment

- `BUG_REPORTS.md` holds user-reported bugs. Passing tests do not mean the reports are fixed, since the existing tests do not cover them.
- Work one report at a time, from the report only, with one commit per bug.
- Do not read `ANSWERS.md` unless the user asks for it.
