# Build a skill and one hook for a real repo

**Repository:** the academy app, `concretios/Concretio-Fde-Academy`. Claude Code wrote the files, ran the tests and drafted this note.

| File | What it does |
|---|---|
| [pr-self-review/SKILL.md](.claude/skills/pr-self-review/SKILL.md) | `/pr-self-review [focus]` reviews your diff, runs the team checks and drafts the PR description |
| [settings.json](.claude/settings.json) | Runs the guard before every Edit or Write |
| [protect-files.mjs](.claude/hooks/protect-files.mjs) | Blocks `.env` files, `package-lock.json` and `.git` with exit 2 ([tests](.claude/hooks/protect-files.test.mjs)) |

## Note

1. **Skill by name:** I planted an admin route with no role check that returned password hashes. `/pr-self-review auth` found both problems, and said the passing checks do not cover that route.
2. **Skill by request:** "Can you review my diff before I push?" made Claude pick the skill from its description alone. The first headless run was refused because nobody could answer the permission prompt. It worked once `Skill(pr-self-review)` was allowed.
3. **Hook:** Claude tried to write `.env` and edit `package-lock.json`. Both were blocked, no `.env` was created, and Claude followed the message: it offered a placeholder and told me to update the lockfile with npm.
4. **Failure paths:** input the guard cannot read is blocked, not allowed. In a clone without `origin/main` the skill stops with git's error instead of reviewing nothing.
5. **`--bare`:** it stopped at "Not logged in", because it ignores the saved login and needs an API key. Its help text says it also skips settings hooks, so the guard would not run there. I did not test that part.
6. **Known gap:** the guard sees only Edit and Write. A shell command can still change these files, so it prevents accidents and is not a security boundary.
7. **Next:** accept a base branch, since the diff always compares with `main` and hotfix work may not start there.

## Evidence

Tested with Claude Code on Windows, using Sonnet. Paths are shortened.

```
PreToolUse:Write hook error: Blocked: ...\.env holds secrets. Put a placeholder in .env.example and ask the user to set the real value.
PreToolUse:Edit hook error: Blocked: package-lock.json is generated. Change package.json, then ask the user to run npm install.
```

| Run | Result | Time |
|---|---|---|
| `/pr-self-review auth` | Not ready, 2 critical findings, both checks passed | 189 s |
| Natural request, skill allowed | Skill loaded, same 2 critical findings | 133 s |
| Guard script alone | Allowed an ordinary file | 0.3 s |
| Guard tests | 3 of 3 pass | |
