# When to use AI on the Concretio Academy codebase

For anyone changing the academy app (React and Vite, Express API, Neon Postgres, deployed on Fly). File names, commands and security facts come from the repository. Rules marked (proposed) are not written policy yet and need the lead's agreement.

## Decide in four questions

1. **Blast radius:** could a mistake touch sign in, personal data, certificates or production? If yes, do not delegate.
2. **Verify:** is there a command or screen that proves it works? If no, do not delegate until there is.
3. **Review:** can I explain the result to a teammate? If no, make the task smaller.
4. **Data:** does it need secrets or real people's data? If yes, stop and use demo data.

All clear, and easy to undo: use freely. Anything in between: close review.

## Task table

| Task | Blast radius | How to verify | Decision |
|---|---|---|---|
| Explain code, for example how a hand in gets reviewed | Low | Easy: open the files it cites | Use freely |
| Draft README text, comments, PR descriptions | Low | Easy: a teammate reads it | Use freely |
| Add cases to the check scripts (`scripts/check-*.ts`) | Low | Easy: break the code, the check must fail | Use freely |
| Change a page or styles in `src/` | Medium | Medium: `npm run typecheck`, `npm run test:contrast`, look at desktop and phone width | Close review |
| Fix a rule in `shared/` (progress, due dates, leaderboard) | Medium: used by browser and server | Easy: failing check first, then `npm run test:api` | Close review |
| Add or change an API route in `server/app.ts` | High: can expose learner data | Medium: `npm run test:api`, plus calls as the wrong role and signed out | Close review, second reviewer |
| Add or upgrade a dependency | Medium | Medium: confirm publisher and need, then build | Close review |
| Sign in, sessions, roles, password reset | High: account takeover | Hard: flaws pass normal tests | Do not delegate. AI may review |
| Database migration or bulk change on live data (`npm run db:migrate`) | High: hard to undo | Hard: needs a copy of the data | Do not delegate. AI may draft; a person tests on a copy and runs it |
| Merge to `main` or `production`, change Fly secrets | High: a push to either branch deploys automatically | Hard: seen only once live | Do not delegate |

## Data rules

- **Never share:** `.env` files, `JWT_SECRET`, `DATABASE_URL`, Google, Resend, AWS or Fly keys. If one leaks, rotate it first, then tell the lead.
- **Never share real learner data:** names, emails, quiz results, hand ins, database exports. Use `npm run seed:demo`, which creates `example.com` people.
- **Mask logs** before pasting: emails, tokens, cookies, reset links.
- **No AI session connected to the production database or Fly app.** (proposed)
- **Client code** goes only into tools the client contract allows. If unsure, ask the lead. (proposed)

## Review checklist for every AI generated change

1. I can explain every changed line, and the diff holds only what was asked.
2. `npm run typecheck`, `npm run build` and `npm run test:api` pass on my machine, and I ran them myself.
3. A check fails without the change, and no existing check was weakened.
4. Inputs are validated, the server checks the role and the owner, and errors leak no details.
5. No secrets or unexpected dependencies, and a teammate approved the pull request.

## Trial by a teammate

To complete before handing in. Suggested task, not in the table: "Add a CSV column to the manager export" (`server/exports.ts`).

| Teammate and date | Decision they reached | What was unclear | What I changed |
|---|---|---|---|
| | | | |
