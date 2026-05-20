# IDEL RPG - Game Design Document

**Version:** 0.1  
**Date:** May 20, 2026  
**Working Title:** IDEL RPG  
**Format:** IDE-native software-development game, powered by MCP and repo/CI validation  
**Primary Player:** Software developer using AI coding agents  
**Initial Platform:** VS Code-compatible IDEs + local CLI + MCP server  
**Initial Mode:** Single-player local progression  
**Expansion Modes:** Private team seasons, opt-in leagues, repo-health campaigns

---

## 1. Executive Summary

IDEL RPG is a game layer for agent-assisted software development. The player levels up a developer hero and a party of AI-agent companions by shipping validated improvements to a real codebase.

The game is not about rewarding raw activity. It is about making modern software development feel visible, satisfying, and skill-building. Players earn progress when they plan clearly, delegate well, review agent output, run validation, improve tests, reduce defects, and ship pull requests that pass real checks.

The core fantasy:

> You are the commander of an engineering guild. Your agents are specialists. Your codebase is the kingdom. Bugs, flaky tests, tech debt, and failing builds are monsters. Validated shipping is how you level up.

The product starts as a local-first solo game inside the IDE. The MCP server gives coding agents a standard way to interact with the game: create quests, record plans, submit validation, claim rewards, and render dashboards. The local CLI and IDE extension collect trusted development events. GitHub/GitLab and CI integrations verify external outcomes.

Long term, IDEL RPG can become a private team productivity game for engineering organizations, with seasons focused on repo health, testing, security, documentation, refactoring, and agent-adoption discipline.

---

## 2. Design Thesis

Modern developers are becoming orchestrators. They no longer only type code. They define goals, give agents context, constrain behavior, review plans, inspect diffs, run tests, validate outputs, and decide when work is ready to ship.

IDEL RPG should turn that new workflow into a satisfying progression system.

The product should reward:

- Clear task definition
- Good decomposition
- Smart agent delegation
- Human judgment
- Validation discipline
- Test quality
- Small, reviewable changes
- Durable improvements
- Shipping with confidence

The product should not reward:

- Lines of code
- Number of commits
- Number of prompts
- Number of agent calls
- Hours active
- Giant diffs
- Meaningless PR churn
- Surveillance-style productivity ranking

The central rule:

> No meaningful validation, no meaningful reward.

---

## 3. Current Technical Context

This design assumes a tool ecosystem where agents, IDEs, and external services can be connected through standardized interfaces.

- MCP servers expose capabilities to AI applications through standardized interfaces. MCP server features include tools, resources, and prompts. Tools are schema-defined interfaces that models can invoke; resources provide contextual data; prompts provide reusable workflow templates. Source: https://modelcontextprotocol.io/docs/learn/server-concepts
- Codex can be used in the IDE side by side, and the Codex IDE extension can delegate tasks to Codex Cloud. Source: https://developers.openai.com/codex/ide
- Codex Cloud can work on tasks in its own cloud environment and can operate on tasks in parallel. Source: https://developers.openai.com/codex/cloud
- Codex best practices emphasize giving the agent a goal, context, constraints, and a clear definition of done. IDEL RPG should treat these as first-class quest fields. Source: https://developers.openai.com/codex/learn/best-practices

These assumptions support a product where the game layer can interact with agents through MCP while separately verifying real engineering outcomes through local commands, Git metadata, CI, and pull request events.

---

## 4. Product Vision

IDEL RPG is a private, optional, craft-oriented game that helps developers build better habits while using coding agents.

### 4.1 One-Sentence Pitch

An MCP-powered engineering RPG where your AI agents become a party of specialists, and you level them up by shipping validated improvements to real software.

### 4.2 Longer Pitch

IDEL RPG turns software work into quests. Bugs become monsters. Failing tests become boss fights. Pull requests become expeditions. Tests, reviews, CI, and merged changes become proof of victory. Developers level up by writing clearer goals, directing agents well, validating changes, and shipping work that survives review.

### 4.3 Player Promise

IDEL RPG will make everyday engineering work feel more satisfying without corrupting the work itself.

### 4.4 Product Promise

A developer can install IDEL RPG, connect a local repo, start a quest from an issue or failing test, use their coding agent to work on it, validate locally, open or merge a PR, and receive meaningful progression.

---

## 5. Target Audience

### 5.1 Primary Audience: Agent-Forward Individual Developers

Developers who already use or want to use coding agents inside their IDE or terminal.

Motivations:

- They want a more fun coding workflow.
- They want feedback on whether they are using agents well.
- They like progression systems and achievements.
- They want structure for messy coding tasks.
- They want proof that agent-assisted work is real, validated work.

### 5.2 Secondary Audience: Engineering Teams

Teams adopting agentic software development who need a lightweight, positive ritual around validation and shipping.

Motivations:

- Improve adoption of AI coding tools.
- Encourage review discipline.
- Encourage tests and CI validation.
- Run internal challenges for repo health.
- Avoid surveillance-heavy productivity tooling.

### 5.3 Tertiary Audience: Developer Experience / Platform Engineering

Internal teams responsible for improving engineering workflows.

Motivations:

- Measure workflow improvement at an aggregate level.
- Support agent adoption safely.
- Encourage quality gates.
- Run seasonal engineering-quality campaigns.

---

## 6. Product Principles

### 6.1 Quality Over Activity

Activity is not the same as progress. The scoring model must favor validated outcomes.

### 6.2 Human Judgment Matters

The player should be rewarded for orchestration, review, correction, and validation, not for blindly accepting agent output.

### 6.3 Local-First Trust

The free core should run locally and avoid uploading source code. Trust is a product feature.

### 6.4 Optional, Not Coercive

The game should feel like a companion, not a corporate tracking system.

### 6.5 Good Taste

The tone should be playful but not childish. Think "Linear meets roguelike engineering guild," not mobile-game casino.

### 6.6 Anti-Gaming by Design

Every reward system will be gamed. Reward only behaviors you can defend.

### 6.7 Game Teaches Real Skill

Progression should nudge the player toward better engineering habits: smaller PRs, stronger tests, clearer specs, cleaner validation.

---

## 7. Non-Goals

IDEL RPG should not be:

- A replacement for GitHub, GitLab, Jira, Linear, or CI
- A code generation agent
- A surveillance dashboard
- A manager ranking tool
- A commits-per-day tracker
- A generic habit tracker
- A mobile-style addiction product
- A game that grants rewards for unvalidated work
- A pay-to-win leaderboard

---

## 8. Core Fantasy and Theme

### 8.1 Theme

Fantasy engineering guild, with optional skins for sci-fi, cyberpunk, dungeon crawler, cozy factory, and spaceship themes.

### 8.2 Base Metaphor

The player's repo is a living realm. Its health determines the world state.

- Passing tests: stable walls
- Flaky tests: unstable bridges
- Bugs: monsters
- Tech debt: corrupted ruins
- Missing docs: fog of war
- Security issues: cursed gates
- CI failures: siege events
- Merged PRs: completed expeditions

### 8.3 Agent Party

Agents are companion specialists who can gain XP based on verified contributions.

Example party members:

| Agent Companion | Real-World Role | Progression Trigger |
|---|---|---|
| Patchling | Implements small code changes | Merged code changes that pass validation |
| Spec Mage | Writes and improves tests | New or improved tests that pass and cover meaningful behavior |
| Review Rogue | Finds issues in diffs | Human-confirmed review findings or prevented regressions |
| Lint Knight | Fixes lint/type errors | Lint/type checks move from failing to passing |
| Doc Bard | Updates docs | Documentation updated alongside related code changes |
| Refactor Monk | Reduces complexity | Dead code deletion, smaller modules, reduced duplication |
| Security Ranger | Finds risky patterns | Security checks pass or vulnerabilities fixed |
| Merge Paladin | Prepares PRs | PRs pass CI, resolve review comments, and merge cleanly |

---

## 9. Player Experience

### 9.1 First 10 Minutes

1. Player installs IDEL RPG extension and local MCP server.
2. Game detects current Git repo.
3. Player creates a local profile.
4. Game asks for validation commands: test, lint, typecheck.
5. Player creates first quest manually or from a failing test.
6. Player delegates work to an agent or performs work manually.
7. Player runs validation.
8. Game awards first XP when a validation command passes.
9. Player sees hero level up and an agent companion unlock.

### 9.2 First Hour

The player completes 2-4 small quests:

- Fix one lint issue
- Add one regression test
- Fix one failing test
- Update docs for one behavior change

The player unlocks:

- Quest board
- Agent party panel
- First achievement
- Local profile history
- Basic repo health panel

### 9.3 First Week

The player sees a weekly recap:

- Validated quests completed
- Tests added or improved
- CI pass streak
- PRs merged
- Tech debt reduced
- Agent companions leveled
- Habits improved

---

## 10. Core Gameplay Loop

### 10.1 Moment-to-Moment Loop

1. Choose a quest.
2. Define goal, context, constraints, and done criteria.
3. Delegate to an agent or work manually.
4. Inspect plan.
5. Accept, edit, or reject the plan.
6. Apply changes.
7. Run validation.
8. Fix failures.
9. Claim reward.

### 10.2 Session Loop

1. Open IDE.
2. View active quests and repo health.
3. Pick one small or medium quest.
4. Complete validated work.
5. Level hero or companion.
6. Unlock the next useful quest.

### 10.3 Weekly Loop

1. Complete a weekly challenge.
2. Improve one repo-health metric.
3. Earn a seasonal badge.
4. Get a recap that celebrates durable work.

### 10.4 Team Season Loop

1. Team starts a private season.
2. Season theme appears: Bug Hunt, Flaky Test Exorcism, Refactor Sprint, Docs Revival.
3. Team completes validated quests.
4. Aggregate team progress improves.
5. Season ends with badges and a team recap.

---

## 11. Quest System

Quests are the primary unit of game progress.

### 11.1 Quest Sources

A quest can be created from:

- Manual developer prompt
- GitHub issue
- GitLab issue
- Jira/Linear ticket
- Failing test
- CI failure
- Lint/typecheck failure
- TODO comment
- Stale PR
- Security alert
- Documentation gap
- Refactor opportunity
- Agent-suggested improvement

### 11.2 Quest Required Fields

Every quest should have:

- Title
- Source
- Goal
- Context
- Constraints
- Done criteria
- Validation commands
- Difficulty
- Reward estimate
- Risk level
- Active branch or worktree

These fields intentionally mirror strong coding-agent prompting patterns.

### 11.3 Quest Types

| Quest Type | Description | Validation Example |
|---|---|---|
| Bug Hunt | Reproduce and fix a defect | Regression test fails before fix and passes after fix |
| Feature Expedition | Add a scoped feature | Acceptance tests and relevant CI pass |
| Test Forge | Add or improve tests | New tests pass and cover changed behavior |
| Refactor Ruins | Improve structure without behavior change | Tests pass, diff is reviewable, no public API break |
| Lint Cleanup | Resolve lint/type issues | Lint/type command passes |
| Docs Revival | Update docs for code behavior | Docs changed with related code or issue link |
| Security Hunt | Fix risky code or dependency issue | Security check passes or advisory resolved |
| Performance Trial | Improve measured performance | Benchmark or metric improves |
| Flaky Test Exorcism | Stabilize intermittent failures | Historical or repeated run signal improves |
| PR Rescue | Finish or clean up a stale PR | PR passes CI and merges |

### 11.4 Quest Difficulty

| Difficulty | Typical Scope | XP Range | Notes |
|---|---:|---:|---|
| Trivial | One file, obvious fix | 10-30 | Good onboarding |
| Small | One behavior, limited diff | 40-100 | Ideal default |
| Medium | Multiple files or moderate reasoning | 120-300 | Requires plan |
| Large | Multi-step change | 350-700 | Should split into subquests |
| Epic | Cross-cutting initiative | 800+ | Season-level, not MVP default |

### 11.5 Quest Lifecycle

```text
created -> planned -> active -> validating -> completed -> claimed
                 \-> abandoned
                 \-> blocked
                 \-> split
```

### 11.6 Quest Completion Rules

A quest can only be completed when:

- Done criteria are satisfied.
- Required validation commands pass.
- The diff is attached to a branch/commit, or the local change is acknowledged.
- The player explicitly claims completion.

A quest can receive enhanced rewards when:

- PR is opened.
- CI passes.
- PR is merged.
- A regression test is included.
- Human review is completed.
- No revert occurs during the cooldown window.

---

## 12. Validation System

Validation is the backbone of the game.

### 12.1 Validation Tokens

IDEL RPG should represent validation as collectible proof tokens.

Examples:

| Token | Earned When |
|---|---|
| Local Green | Configured local validation command passes |
| CI Green | Remote CI passes |
| Regression Seal | Bug fix includes a relevant regression test |
| Review Seal | Human review completed or comments resolved |
| Merge Seal | PR merged |
| Stability Seal | No revert or critical failure after cooldown |
| Docs Seal | Docs updated for behavior or API change |
| Security Seal | Security scan passes or alert is fixed |

### 12.2 Validation Levels

| Level | Name | Description | Reward Weight |
|---|---|---|---:|
| 0 | Claimed | Player says it is done | 0.1x |
| 1 | Local | Local command passes | 1.0x |
| 2 | CI | Remote CI passes | 1.5x |
| 3 | Reviewed | Human review or review workflow completed | 1.8x |
| 4 | Merged | PR merged | 2.0x |
| 5 | Durable | Not reverted after cooldown | 2.3x |

### 12.3 Why Claimed Work Still Gets Tiny Credit

Sometimes a developer makes useful local progress that is not ready to ship. The game can acknowledge it, but it must not make claimed work the main path to progression.

---

## 13. Scoring and Rewards

### 13.1 Scoring Philosophy

Scores should be:

- Understandable
- Defensible
- Hard to exploit
- Based on outcomes
- Tunable per repo/team

### 13.2 Base Formula

```text
Quest XP = Base Difficulty XP
         * Validation Multiplier
         * Review Multiplier
         * Impact Multiplier
         * Quality Modifier
         * Anti-Spam Modifier
```

### 13.3 Multipliers

#### Validation Multiplier

| Condition | Multiplier |
|---|---:|
| Claimed only | 0.1 |
| Local validation passes | 1.0 |
| CI passes | 1.5 |
| CI + regression test | 1.8 |
| Merged + reviewed | 2.0 |
| Durable after cooldown | 2.3 |

#### Review Multiplier

| Condition | Multiplier |
|---|---:|
| No review | 0.9 |
| Self-review checklist completed | 1.0 |
| Human review completed | 1.2 |
| Review comments resolved | 1.3 |
| Reviewer found and fixed issue | 1.4 |

#### Impact Multiplier

| Condition | Multiplier |
|---|---:|
| Cosmetic or low-risk cleanup | 0.8 |
| Docs improvement | 0.9 |
| Test improvement | 1.2 |
| Bug fix | 1.4 |
| Security fix | 1.8 |
| Major reliability improvement | 2.0 |

#### Quality Modifier

| Condition | Modifier |
|---|---:|
| Small, focused diff | +10% |
| Clear acceptance criteria | +10% |
| Includes relevant tests | +20% |
| Removes dead code | +15% |
| Large unrelated diff | -30% |
| Failing validation | Completion blocked |
| Reverted after merge | Reward clawback |

### 13.4 Reward Types

- Hero XP
- Agent companion XP
- Gold or crafting material
- Badges
- Cosmetics
- Base upgrades
- Seasonal points
- Repo-health progress
- Skill-tree unlocks

### 13.5 Companion XP Split

The player's hero should always receive XP for orchestration. Companions receive XP based on contribution type.

Example:

```text
Bug fix quest completed with regression test:
- Hero: 100 XP
- Patchling: 60 XP
- Spec Mage: 40 XP
- Review Rogue: 20 XP if review finding was resolved
```

---

## 14. Progression System

### 14.1 Player Hero

The player has a persistent hero profile.

Hero attributes:

| Stat | Meaning | Increased By |
|---|---|---|
| Clarity | Ability to define tasks well | Complete quests with explicit goal/context/constraints/done criteria |
| Judgment | Ability to review and correct agent output | Reject bad plans, resolve review issues, catch regressions |
| Reliability | Validation discipline | Pass tests/CI, keep streaks, avoid reverts |
| Velocity | Shipping validated changes | Complete quests and merge PRs |
| Craft | Code quality and refactoring | Focused diffs, dead code removal, clean refactors |
| Wisdom | Documentation and architecture | Docs, ADRs, issue decomposition, context building |
| Leadership | Agent orchestration | Delegate, split tasks, improve plans, coordinate companions |

### 14.2 Classes

Players can choose a class for flavor and light mechanical emphasis.

| Class | Theme | Bonus |
|---|---|---|
| Agent Wrangler | Orchestrates AI companions | Bonus to plan/review quests |
| Test Paladin | Protects behavior with tests | Bonus to regression and CI rewards |
| Bug Hunter | Tracks and fixes defects | Bonus to bug-fix quests |
| Refactor Monk | Reduces complexity | Bonus to dead-code and refactor quests |
| Ship Captain | Focused on merge-ready work | Bonus to PR and CI completion |
| Security Sentinel | Hunts risky code | Bonus to security quests |
| Docs Bard | Makes knowledge durable | Bonus to docs and context quests |

Class bonuses must stay modest so the system does not punish developers for doing broad work.

### 14.3 Leveling

- Levels 1-5: onboarding and habit formation
- Levels 6-15: deeper validation and companion unlocks
- Levels 16-30: skill trees and season participation
- Levels 31+: prestige, cosmetics, mastery achievements

### 14.4 Skill Trees

Skill trees should represent real engineering habits.

Example: Testing Tree

```text
Regression Hunter I -> Regression Hunter II -> Flaky Test Exorcist
Coverage Scout -> Behavior Guardian -> Test Suite Architect
```

Example: Agent Orchestration Tree

```text
Clear Brief -> Plan Reviewer -> Context Curator -> Multi-Agent Commander
```

Example: Shipping Tree

```text
Small PR Initiate -> CI Sprinter -> Merge Paladin -> Release Captain
```

---

## 15. Companion Agent System

### 15.1 Purpose

Companions make agentic work emotionally legible. Instead of anonymous agent calls, the player sees a party of specialists improving over time.

### 15.2 Unlock Flow

Initial unlocks:

1. Patchling: unlocked after first code-change quest
2. Spec Mage: unlocked after first test quest
3. Lint Knight: unlocked after first lint/typecheck quest
4. Review Rogue: unlocked after first reviewed diff
5. Doc Bard: unlocked after first docs quest

### 15.3 Companion Progression

Companions have:

- Level
- Specialty
- Badges
- Recent contributions
- Favorite quest type
- Trust rating

Trust rating should reflect verified success, not user preference.

### 15.4 Companion Abilities

Abilities are mostly flavor and workflow shortcuts, not unfair scoring boosts.

Examples:

| Companion | Ability | Practical Effect |
|---|---|---|
| Spec Mage | Summon Test Plan | Generates a test-oriented quest checklist |
| Review Rogue | Edge Case Sweep | Prompts agent to review diff for common failure modes |
| Lint Knight | Clean Strike | Runs lint/typecheck validation commands |
| Doc Bard | Chronicle | Generates docs checklist for changed behavior |
| Patchling | Tiny Patch | Encourages sub-300-line scoped implementation plan |

---

## 16. Resources and Economy

### 16.1 Currencies

| Currency | Earned By | Used For |
|---|---|---|
| XP | Completing validated quests | Leveling hero and companions |
| Gold | Completing quests | Cosmetics and base upgrades |
| Stability | Passing tests/CI, fixing bugs | Base health and weekly challenges |
| Clarity | Creating well-scoped quests | Unlocking planning tools |
| Trust | Reviewed/merged/durable changes | Companion trust and team modes |
| Debt Ash | Deleting dead code or resolving debt | Refactor upgrades |

### 16.2 Economy Constraints

- XP should not be purchasable.
- Leaderboard rank should not be purchasable.
- Cosmetics can be paid.
- Team season access can be paid.
- Advanced validation and history can be paid.

### 16.3 Base Building

Players can upgrade a base that represents engineering habits.

| Building | Unlocked By | Effect |
|---|---|---|
| Test Lab | Complete test quests | Shows testing achievements and bonuses |
| Review Hall | Complete review quests | Unlocks review-focused badges |
| CI Forge | Pass CI validations | Shows CI streaks and failure recovery |
| Docs Library | Complete docs quests | Tracks context and docs work |
| Refactor Workshop | Delete dead code | Tracks debt reduction |
| Agent Barracks | Use companions | Shows party progression |
| Observability Tower | Add monitoring/logging | Tracks reliability quests |

---

## 17. Achievements

Achievements should celebrate real habits.

### 17.1 Starter Achievements

| Achievement | Requirement |
|---|---|
| First Green | Complete first locally validated quest |
| Tiny but Mighty | Complete a quest with a focused diff under threshold |
| Regression Hunter | Fix a bug with a regression test |
| No Blind Merge | Complete self-review checklist before claiming PR reward |
| Debt Burner | Delete more code than added in a refactor quest |
| Green Ten | Complete ten validations in a row |
| Plan Surgeon | Edit an agent plan before implementation and complete the quest |
| Flake Slayer | Stabilize a flaky test |
| Docs Bard | Update docs alongside a code change |
| Boss Down | Turn failing CI into passing CI |

### 17.2 Advanced Achievements

| Achievement | Requirement |
|---|---|
| Small PR Saint | Merge five focused PRs under team threshold |
| Guardian of Behavior | Add five meaningful regression tests |
| Review Rogue's Respect | Resolve five valid review findings |
| Quiet Release | Merge five PRs with no revert after cooldown |
| Context Curator | Complete ten quests with linked context and constraints |
| Legacy Liberator | Complete a refactor series in a legacy module |
| Security Sentinel | Resolve a security issue with passing validation |
| Agent Commander | Complete quests using three different companion specialties |

---

## 18. Leaderboards and Social Design

### 18.1 Position

Leaderboards are an expansion feature, not the MVP. They should be opt-in, private by default, and normalized around quality.

### 18.2 Bad Metrics

Do not rank by:

- Lines of code
- Commits
- Number of prompts
- Number of agent calls
- Time spent in IDE
- Raw PR count

### 18.3 Better Metrics

Rank by:

- Validated quests completed
- CI pass streak
- Bug fixes with regression tests
- Refactor quests with passing tests
- Small PR completion rate
- Docs-with-code-change rate
- Flaky tests fixed
- Security issues resolved
- Durable merged changes

### 18.4 Leaderboard Types

| Type | Description |
|---|---|
| Solo Weekly Ladder | Personal progress against previous self |
| Friend League | Small private group |
| Team Season | Private workplace team challenge |
| Repo Health Board | Aggregate repo improvement progress |
| Open Source League | Public repos only, opt-in |
| Class-Specific Board | Bug Hunter, Test Paladin, Refactor Monk, etc. |

### 18.5 Team-Safe Leaderboard Rules

- Individual rankings are opt-in.
- Managers should see aggregate trends by default.
- No individual "low performer" reporting.
- Users can hide personal profile from team ranking.
- Team mode should celebrate group wins.

---

## 19. Team Seasons

Team seasons are the likely paid product.

### 19.1 Season Examples

| Season | Theme | Primary Metric |
|---|---|---|
| Bug Hunt Week | Fix real defects | Bug fixes with regression tests |
| Flaky Test Exorcism | Stabilize CI | Flaky tests reduced |
| Refactor February | Reduce debt | Refactor quests and dead code removed |
| Docs Revival | Improve documentation | Docs updated with related code |
| Small PR League | Improve reviewability | Merged focused PRs |
| Security Hardening | Reduce risk | Security issues fixed |
| Onboarding Questline | Improve new-developer paths | Docs, setup scripts, examples |

### 19.2 Season Flow

1. Admin creates private season.
2. Selects repo(s), theme, dates, and validation rules.
3. Players join voluntarily.
4. Quest board suggests relevant work.
5. Team completes quests.
6. Season dashboard shows aggregate progress.
7. End-of-season recap celebrates wins.

### 19.3 Team Rewards

- Shared trophies
- Base upgrades
- Season banners
- Team recap cards
- Internal brag page
- Cosmetic unlocks

---

## 20. User Interface

### 20.1 Main Surfaces

1. IDE sidebar panel
2. MCP app/dashboard response inside agent chat where supported
3. CLI commands
4. Optional web dashboard for paid sync/team plans
5. GitHub App checks/comments for PR scoring

### 20.2 IDE Sidebar

Sections:

- Current Quest
- Quest Board
- Hero Profile
- Agent Party
- Validation Status
- Recent Rewards
- Repo Health
- Settings

### 20.3 Current Quest Panel

Displays:

- Quest title
- Goal
- Context
- Constraints
- Done criteria
- Validation commands
- Current status
- Active branch
- Agent plan
- Required next action

### 20.4 Reward Moment

Reward should feel good but not obnoxious.

Elements:

- Small animation
- XP summary
- Validation tokens earned
- Companion XP
- Achievement unlock if applicable
- Button: View details
- Button: Create next quest

### 20.5 CLI Commands

```bash
idelrpg init
idelrpg status
idelrpg quest create
idelrpg quest start <id>
idelrpg validate
idelrpg claim
idelrpg profile
idelrpg party
idelrpg achievements
idelrpg season status
```

### 20.6 Tone

Use tasteful, playful language.

Good:

- "Quest complete: Auth Redirect Regression"
- "Spec Mage gained 40 XP"
- "CI Green token earned"
- "Debt Ash collected: 320 lines removed"

Avoid:

- "You crushed productivity KPI!"
- "Your manager will love this!"
- "You are behind your peers"
- "Buy a boost to save your streak"

---

## 21. MCP Design

### 21.1 Purpose of MCP Server

The MCP server lets coding agents interact with IDEL RPG using standard tool calls and resources.

The MCP server is not the only telemetry source. It should not be trusted alone for scoring. It coordinates the game experience, while validation comes from local commands, Git, CI, and PR events.

### 21.2 MCP Tools

Initial tools:

```text
create_quest
list_quests
start_quest
record_agent_plan
record_human_decision
submit_validation_result
get_current_quest
claim_reward
show_profile
show_party
show_dashboard
suggest_next_quest
```

### 21.3 Tool: create_quest

```json
{
  "name": "create_quest",
  "description": "Create an IDEL RPG quest from a prompt, issue, failing test, or PR.",
  "inputSchema": {
    "type": "object",
    "properties": {
      "source": { "type": "string" },
      "title": { "type": "string" },
      "goal": { "type": "string" },
      "context": { "type": "array", "items": { "type": "string" } },
      "constraints": { "type": "array", "items": { "type": "string" } },
      "doneCriteria": { "type": "array", "items": { "type": "string" } },
      "validationCommands": { "type": "array", "items": { "type": "string" } },
      "difficulty": { "type": "string", "enum": ["trivial", "small", "medium", "large", "epic"] },
      "riskLevel": { "type": "string", "enum": ["low", "medium", "high"] }
    },
    "required": ["title", "goal", "doneCriteria"]
  }
}
```

### 21.4 Tool: submit_validation_result

```json
{
  "name": "submit_validation_result",
  "description": "Submit local validation results for the active quest.",
  "inputSchema": {
    "type": "object",
    "properties": {
      "questId": { "type": "string" },
      "command": { "type": "string" },
      "status": { "type": "string", "enum": ["passed", "failed", "skipped"] },
      "durationMs": { "type": "number" },
      "summary": { "type": "string" },
      "artifacts": { "type": "array", "items": { "type": "string" } }
    },
    "required": ["questId", "command", "status"]
  }
}
```

### 21.5 MCP Resources

```text
idelrpg://profile
idelrpg://party
idelrpg://quests/active
idelrpg://quests/available
idelrpg://repo/health
idelrpg://achievements
idelrpg://season/current
idelrpg://leaderboard/private
```

### 21.6 MCP Prompts

```text
/idelrpg-create-quest
/idelrpg-plan-quest
/idelrpg-review-agent-plan
/idelrpg-debug-failing-test
/idelrpg-create-regression-test
/idelrpg-claim-reward
/idelrpg-summarize-pr
```

### 21.7 MCP Prompt: Plan Quest

Template:

```text
You are helping the player complete an IDEL RPG quest.

Quest:
{{quest}}

Create a concise implementation plan. Include:
1. Files or areas to inspect
2. Risks and assumptions
3. Smallest safe implementation path
4. Validation commands to run
5. Definition of done

Do not implement until the player approves or edits the plan.
```

---

## 22. Data Model

### 22.1 Core Entities

```text
PlayerProfile
Hero
CompanionAgent
Quest
ValidationRun
RewardEvent
Achievement
Repo
Season
Team
LeaderboardEntry
```

### 22.2 Quest Entity

```json
{
  "id": "quest_123",
  "title": "Fix auth redirect regression",
  "type": "bug_hunt",
  "source": {
    "kind": "failing_test",
    "ref": "auth-redirect.spec.ts"
  },
  "goal": "Fix redirect behavior after login.",
  "context": ["src/auth", "tests/auth-redirect.spec.ts"],
  "constraints": ["Do not change public API", "Keep diff focused"],
  "doneCriteria": ["Failing test passes", "Regression test included", "No unrelated changes"],
  "validationCommands": ["npm test auth-redirect.spec.ts"],
  "difficulty": "small",
  "status": "active",
  "branch": "fix/auth-redirect",
  "createdAt": "2026-05-20T00:00:00Z",
  "updatedAt": "2026-05-20T00:00:00Z"
}
```

### 22.3 Reward Event Entity

```json
{
  "id": "reward_456",
  "questId": "quest_123",
  "playerId": "player_1",
  "baseXp": 80,
  "multipliers": {
    "validation": 1.8,
    "review": 1.0,
    "impact": 1.4,
    "quality": 1.1,
    "antiSpam": 1.0
  },
  "finalXp": 221,
  "tokens": ["local_green", "regression_seal"],
  "companionXp": {
    "patchling": 80,
    "spec_mage": 60
  }
}
```

---

## 23. Event Collection

### 23.1 Event Sources

| Source | Events |
|---|---|
| IDE Extension | Active quest, plan decisions, validation commands, user actions |
| CLI | Init, status, validation, reward claims |
| Git | Branch, commits, diff stats, file changes |
| Local Test Runner | Command results |
| GitHub/GitLab App | PR opened, CI result, review result, merge status |
| MCP Server | Agent plan, tool calls, quest updates |
| CI Webhook | Build/test/lint status |

### 23.2 Event Types

```text
quest.created
quest.started
quest.planned
quest.split
agent.plan_submitted
human.plan_accepted
human.plan_edited
human.plan_rejected
validation.started
validation.completed
git.commit_detected
git.diff_analyzed
pr.opened
pr.reviewed
pr.ci_passed
pr.merged
pr.reverted
reward.claimed
achievement.unlocked
```

### 23.3 Trust Levels

| Trust Level | Example | Scoring Use |
|---|---|---|
| Self-Reported | Player says task is done | Tiny credit only |
| Local Verified | Local command passes | Normal solo credit |
| Repo Verified | Commit/diff detected | Supports scoring |
| CI Verified | Remote CI passes | Strong credit |
| Review Verified | Review completed | Strong credit |
| Merge Verified | PR merged | Strong credit |
| Durability Verified | No revert after cooldown | Strongest credit |

---

## 24. Privacy and Trust

### 24.1 Privacy Position

IDEL RPG should be local-first and source-code-minimizing.

Default behavior:

- Store local game state locally.
- Do not upload source code.
- Do not upload full diffs by default.
- Use hashes, event types, command outcomes, and metadata where possible.
- Let users opt into cloud sync.
- Let organizations self-host.

### 24.2 Sensitive Data Controls

Settings:

- Disable file path collection
- Disable commit message collection
- Disable branch name collection
- Disable PR title collection
- Disable cloud sync
- Redact usernames
- Team aggregate-only mode
- Local-only mode

### 24.3 Enterprise Trust Requirements

Enterprise features:

- SSO/SAML
- SCIM
- Role-based access
- Audit logs
- Data retention controls
- Self-hosting
- Private extension distribution
- No source-code upload guarantee
- Configurable event retention
- Admin-managed scoring rules

---

## 25. Anti-Gaming and Safety

### 25.1 Likely Abuse Patterns

| Abuse | Mitigation |
|---|---|
| Tiny meaningless commits | Reward quests, not commits |
| Huge unrelated diffs | Diff-focus penalty |
| Prompt spamming | Do not reward prompt count |
| Agent-call spamming | Do not reward agent-call count |
| Fake validation | Require configured commands and logs; higher rewards require CI |
| Test inflation | Reward meaningful tests tied to changed behavior |
| Churn PRs | Revert clawback and durability token |
| Low-quality docs spam | Link docs rewards to code changes or accepted docs quests |
| Manager misuse | Aggregate-only default for teams |

### 25.2 Revert Clawback

If a merged PR is reverted within a configurable cooldown window, some reward should be clawed back or marked unstable.

Suggested default:

```text
Cooldown: 14 days
Clawback: remove durability bonus, mark quest as unstable
Do not remove all XP, because attempting hard work still matters
```

### 25.3 No Shame UX

The game should never say:

- You are underperforming.
- You are worse than your team.
- Your manager has been notified.
- Your productivity is low.

It can say:

- Your validation streak paused.
- You completed fewer quests this week than last week.
- Try a small quest to rebuild momentum.

---

## 26. Monetization Design

### 26.1 Monetization Principle

Charge for workflow value, persistence, team rituals, integrations, and enterprise controls. Do not charge for unfair scoring advantage.

### 26.2 Pricing Tiers

| Tier | Price Idea | Includes |
|---|---:|---|
| Free | $0 | Local solo game, local profile, basic quests, basic validation |
| Pro | $8-$15/mo | Cloud sync, advanced personal history, cosmetics, quest packs |
| Team | $12-$25/user/mo | Private seasons, GitHub/GitLab integration, team quests, aggregate dashboards |
| Enterprise | Custom | SSO, self-hosting, data controls, custom rules, private deployment |

### 26.3 Paid Features That Feel Tasteful

- Cloud save
- Cosmetic skins
- Season themes
- Advanced validation
- Team seasons
- GitHub/GitLab/Jira/Linear integrations
- Aggregate repo-health dashboard
- Custom scoring rules
- Enterprise privacy controls
- Self-hosted mode

### 26.4 Paid Features to Avoid

- XP boosts
- Paid leaderboard advantage
- Paid streak repair
- Pay-to-win companion upgrades
- Manager surveillance views
- Individual productivity rankings sold to employers

---

## 27. Product Roadmap

### 27.1 Prototype Milestone

Goal: prove the loop feels good.

Features:

- Local CLI
- Local JSON/SQLite state
- Manual quest creation
- Validation command execution
- XP and basic level-up
- One companion: Patchling
- Reward claim flow

Success criteria:

- User can complete a real local coding quest and feel the reward is earned.

### 27.2 MVP Milestone

Features:

- VS Code extension sidebar
- MCP server with core tools
- Local validation
- Git metadata integration
- Hero profile
- 5 companion agents
- Achievements
- Quest templates
- Local dashboard
- No cloud required

Success criteria:

- 20+ solo developers use it for a week and complete at least 3 validated quests each.

### 27.3 Beta Milestone

Features:

- GitHub App integration
- PR and CI verification
- Cloud sync optional
- Pro plan cosmetics/history
- Private friend leagues
- Season prototype

Success criteria:

- 5 teams run a private season.
- At least 50% of active users complete a second-week quest.

### 27.4 Team Product Milestone

Features:

- Team seasons
- Aggregate dashboard
- Configurable scoring
- GitHub/GitLab integrations
- Jira/Linear issue import
- CI provider support
- Team achievements

Success criteria:

- Teams report that the product encourages testing/review/validation rather than noise.

### 27.5 Enterprise Milestone

Features:

- SSO/SAML
- Self-hosting
- Enterprise admin controls
- Data retention
- Audit logs
- Private marketplace/distribution support

Success criteria:

- Enterprise pilots pass security review without requiring source-code upload.

---

## 28. Follow-On Products If IDEL RPG Takes Off

### 28.1 IDEL RPG Team Seasons

The first major expansion. Private, opt-in team competitions around validated repo-health outcomes.

### 28.2 IDEL RPG for Open Source

Public seasonal challenges for maintainers and contributors.

Examples:

- First Good Quest
- Dependency Cleanup Month
- Docs Rescue
- Bug Bounty RPG

### 28.3 Agent Performance Coach

A higher-value analytics layer showing which agent workflows produce validated outcomes.

Questions answered:

- Which prompts produce successful PRs?
- Which agents struggle with which quest types?
- Which tasks should be split before delegation?
- Which validations catch the most issues?

### 28.4 Engineering Habit Coach

A personal feedback product for developers.

Examples:

- You tend to skip done criteria on refactor quests.
- Your best results happen when you add explicit constraints.
- Your PRs pass CI more often when you run local validation first.

### 28.5 Internal DevRel / Enablement Campaigns

Sell challenge packs to organizations adopting agents.

Examples:

- Agent Onboarding Campaign
- Testing Discipline Campaign
- Secure Coding Campaign
- Migration Campaign
- Code Review Upgrade Campaign

### 28.6 Marketplace for Quest Packs

Allow trusted creators or internal teams to create quest packs.

Examples:

- React Accessibility Pack
- Rails Upgrade Pack
- Python Testing Pack
- Security Basics Pack
- Open Source Maintainer Pack

### 28.7 IDEL RPG Academy

Learning mode for students, bootcamps, and junior developers, where quests teach real workflows.

---

## 29. MVP Implementation Plan

### 29.1 Suggested Tech Stack

Local CLI:

- TypeScript/Node.js or Rust
- SQLite or local JSON for state
- Git command integration
- Shell command runner for validation

MCP Server:

- TypeScript MCP SDK
- Local process transport first
- Tools for quest, validation, reward, dashboard

VS Code Extension:

- TypeScript
- Sidebar webview
- Commands for quest lifecycle
- Reads local game state
- Invokes CLI or shared library

Backend Later:

- Node/TypeScript or Go
- Postgres
- GitHub App webhooks
- CI webhooks
- Auth provider

### 29.2 Repository Structure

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

### 29.3 MVP Core Modules

| Module | Responsibility |
|---|---|
| core | Entities, state, quest lifecycle |
| scoring | XP, multipliers, achievements |
| validation | Runs local commands and records outcomes |
| git-adapter | Reads branch, commits, diff stats |
| mcp-server | Exposes tools/resources/prompts |
| cli | User commands |
| vscode-extension | UI and IDE commands |

### 29.4 MVP Storage

Start with SQLite.

Tables:

```text
players
heroes
companions
quests
validation_runs
reward_events
achievements
events
settings
```

### 29.5 MVP Commands

```bash
idelrpg init
idelrpg quest create --title "Fix failing auth test" --type bug_hunt
idelrpg quest list
idelrpg quest start <id>
idelrpg validate
idelrpg claim
idelrpg profile
idelrpg party
```

### 29.6 MVP MCP Tools

```text
create_quest
list_quests
start_quest
get_current_quest
record_agent_plan
record_human_decision
submit_validation_result
claim_reward
show_profile
show_dashboard
```

### 29.7 MVP VS Code UI

Minimum panels:

- Current Quest
- Validate button
- Claim Reward button
- Hero level
- Companion list
- Recent achievements

---

## 30. Codex Handoff Prompt

Use this prompt to start building in Codex:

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

---

## 31. MVP Backlog

### 31.1 Sprint 1: Core Loop

- [ ] Create monorepo
- [ ] Define TypeScript entities
- [ ] Implement local state store
- [ ] Implement quest lifecycle
- [ ] Implement scoring formula
- [ ] Implement CLI commands
- [ ] Implement validation runner
- [ ] Add unit tests

### 31.2 Sprint 2: MCP Server

- [ ] Add MCP server package
- [ ] Expose create_quest
- [ ] Expose list_quests
- [ ] Expose start_quest
- [ ] Expose get_current_quest
- [ ] Expose submit_validation_result
- [ ] Expose claim_reward
- [ ] Expose profile resource
- [ ] Test with an MCP client

### 31.3 Sprint 3: IDE UI

- [ ] Create VS Code extension package
- [ ] Add sidebar webview
- [ ] Display current quest
- [ ] Display profile and XP
- [ ] Add create quest command
- [ ] Add validate command
- [ ] Add claim reward command
- [ ] Add recent achievements list

### 31.4 Sprint 4: Git Awareness

- [ ] Detect repo root
- [ ] Store current branch
- [ ] Capture diff stats
- [ ] Penalize large unrelated diffs lightly
- [ ] Show files changed for active quest

### 31.5 Sprint 5: Polish and Playtest

- [ ] Add first 10 achievements
- [ ] Add 5 companion agents
- [ ] Improve reward messaging
- [ ] Add settings file
- [ ] Run with 3 real repos
- [ ] Collect feedback

---

## 32. Open Design Questions

1. Should the first theme be fantasy guild, cyberpunk ops room, or neutral craft mode?
2. Should companion agents map to actual agent tools or remain game abstractions?
3. How much reward should manual work receive compared with agent-assisted work?
4. How should the system detect meaningful tests without reading source code?
5. What should the default diff-size threshold be?
6. Should local-only players be able to create fake CI tokens manually?
7. How strong should revert clawback be?
8. Should individual leaderboards exist in workplaces at all?
9. What is the minimum delightful reward moment?
10. What is the first paid feature worth charging for?

---

## 33. Key Risks

### 33.1 Risk: It Feels Like a Gimmick

Mitigation:

- Make rewards depend on real validation.
- Keep UI tasteful.
- Avoid excessive confetti.
- Make the product genuinely useful as a quest tracker.

### 33.2 Risk: Developers Distrust Tracking

Mitigation:

- Local-first default.
- No source-code upload.
- Transparent event collection.
- Enterprise self-hosting.
- Team aggregate-only mode.

### 33.3 Risk: Metrics Get Gamed

Mitigation:

- Do not reward raw activity.
- Use CI/review/merge/durability signals.
- Apply anti-spam modifiers.
- Make leaderboards opt-in.

### 33.4 Risk: Integration Scope Explodes

Mitigation:

- Prototype CLI first.
- Add MCP second.
- Add VS Code third.
- Add GitHub/CI later.

### 33.5 Risk: Agent Ecosystem Changes Quickly

Mitigation:

- Make game agent-agnostic.
- Use MCP where possible.
- Validate through repo and CI outcomes, not a single agent vendor.

---

## 34. Success Metrics

### 34.1 Prototype Metrics

- Time to first quest completion
- Number of validated quests per user
- Number of repeat sessions
- User sentiment after first reward
- Whether users ask to keep using it

### 34.2 MVP Metrics

- Weekly active users
- Quests completed per active user
- Validation pass rate
- Number of rewards claimed
- Achievement unlock rate
- 7-day retention
- Repos initialized

### 34.3 Team Metrics

- Team seasons created
- Season completion rate
- Aggregate validation rate
- PRs with tests
- CI pass improvement
- Flaky test reduction
- User trust/safety sentiment

---

## 35. Design Verdict

IDEL RPG is strongest when it is a useful developer companion first and a game second.

The MVP should not try to simulate a full RPG. It should make one real workflow delightful:

```text
Pick quest -> define done -> delegate/work -> validate -> claim reward -> level up
```

If that loop feels good, the product can expand into companions, seasons, team challenges, analytics, and enterprise workflows. If that loop does not feel good, no amount of cosmetics or leaderboards will save it.

The disciplined version of this product has a real shot because agentic development creates a new behavior gap: developers need to become better at directing, reviewing, and validating agents. IDEL RPG can make those habits visible and rewarding.

---

## 36. Immediate Next Step

Build the local CLI prototype before the VS Code extension.

Reason:

- It proves the core loop.
- It avoids UI complexity.
- It creates reusable core modules.
- It gives the MCP server something real to call.
- It gives Codex a clean first implementation target.

Target first demo:

```text
$ idelrpg init
$ idelrpg quest create --title "Fix failing auth test" --type bug_hunt --validation "npm test auth-redirect.spec.ts"
$ idelrpg quest start
$ idelrpg validate
$ idelrpg claim
$ idelrpg profile

Quest complete: Fix failing auth test
Earned: 120 XP, Local Green token
Patchling gained 40 XP
Spec Mage unlocked
Hero reached Level 2
```

That demo is enough to know whether IDEL RPG has a soul.
