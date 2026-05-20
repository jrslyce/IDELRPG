# IDEL RPG - Codex Handoff

Use this as the first prompt in Codex after creating a new repo or opening an empty project.

```text
We are building IDEL RPG, a local-first game layer for agent-assisted software development.

Goal:
Create the first prototype: a TypeScript monorepo with a local CLI, core game engine, scoring module, validation runner, and MCP server skeleton.

Context:
- Product is described in docs/gdd.md.
- MVP should be local-first and should not upload source code.
- Initial state can be SQLite or JSON; prefer SQLite if setup is simple.
- The first working loop is: init profile -> create quest -> start quest -> run validation command -> claim reward -> show profile.

Constraints:
- Keep implementation small and testable.
- Do not build cloud sync yet.
- Do not build GitHub integration yet.
- Do not build the VS Code extension yet unless core CLI is working.
- Use clear TypeScript types.
- Include basic unit tests for scoring and quest lifecycle.

Done when:
- `idelrpg init` creates local game state.
- `idelrpg quest create` creates a quest with goal, done criteria, and validation command.
- `idelrpg quest start` marks it active.
- `idelrpg validate` runs the validation command and records pass/fail.
- `idelrpg claim` awards XP only if validation passed.
- `idelrpg profile` shows hero level, XP, and completed quest count.
- Tests pass.
```

## Suggested first implementation order

1. Create monorepo structure.
2. Implement `packages/core` with entities and quest lifecycle.
3. Implement `packages/scoring` with XP formula.
4. Implement `packages/validation` with shell command runner.
5. Implement `packages/cli` with the first six commands.
6. Add tests for quest lifecycle and scoring.
7. Add `packages/mcp-server` skeleton after CLI works.

## Suggested repo structure

```text
idelrpg/
  apps/
    vscode-extension/
    web-dashboard/
  packages/
    cli/
    mcp-server/
    core/
    scoring/
    validation/
    git-adapter/
    shared-types/
  docs/
    gdd.md
    architecture.md
    api.md
    mvp-backlog.md
  examples/
    sample-repo/
```

## First demo target

```bash
idelrpg init
idelrpg quest create --title "Fix failing auth test" --type bug_hunt --validation "npm test auth-redirect.spec.ts"
idelrpg quest start
idelrpg validate
idelrpg claim
idelrpg profile
```

Expected reward copy:

```text
Quest complete: Fix failing auth test
Earned: 120 XP, Local Green token
Patchling gained 40 XP
Spec Mage unlocked
Hero reached Level 2
```
