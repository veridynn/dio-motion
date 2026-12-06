# Agent team

Parallel Claude Code sessions work through the open tickets on the
[issue board](https://github.com/veridynn/dio-motion/issues). Each ticket runs
in its own session and git worktree. A coordinator session tracks the agents
and feeds a private live dashboard.

## Roles

- **Maintainer (`@veridynn`):** approves every plan and answers every
  question. All technical decisions go here. The coordinator merges finished
  pull requests into `dev` for them ([each tick](#each-tick-and-session-note)).
- **Product owner (`@diomotion`):** approves the product, not the technology.
  He decides on legal texts and on the website's visible UI and copy, and
  approves releases on the preview before deployment to `prod`
  ([deployment](deployment.md)). Never ask him about architecture, tooling,
  or code. Put product questions to the maintainer, who relays them.

The [superpowers](https://github.com/obra/superpowers) plugin is enabled in
[`.claude/settings.json`](../.claude/settings.json). This guide overrides its
defaults where they conflict.

## Hard limits

These apply to every agent, including the coordinator and the improver.

- Never deploy, release, or change Cloudflare, DNS, or production settings.
- Never merge, except the coordinator into `dev` as
  [each tick](#each-tick-and-session-note) allows.
- Never force-push. Merge `dev` into your branch; never rebase a pushed branch.
- Add no AI attribution to commits, pull requests, or comments.
- Write every issue, comment, pull request, and message to the product owner
  in British English, even if a ticket asks otherwise
  ([ticket conventions](../RULES.md#tickets)). Quote German copy verbatim.
- Use no real personal data in tests or test submissions.
- Edit an issue description only if `@veridynn` wrote it, or if the product owner
  asked for that edit in a comment. Propose any other edit as an open question.
- Do not take tickets assigned to `@diomotion`, the product owner's messages and
  access tickets (#29, #30, #31, #41, #43), or steps that need the product owner's
  Cloudflare account.

## Ticket flow

1. Read the ticket, its comments, linked tickets, and the guides that
   [AGENTS.md](../AGENTS.md) names for the boundaries you touch.
2. Rename the worktree branch to `<issue-number>/<short-description>`
   ([branch conventions](../RULES.md#branches)).
3. Write the plan with `superpowers:writing-plans`. Do not save it under
   `docs/superpowers/`: the plan lives only in the draft pull request body.
   Skip `superpowers:brainstorming`; put its questions under
   `Open questions` instead.
4. Consult the advisor on the plan and address its findings.
5. Push an empty commit (`git commit --allow-empty -m "chore: open draft for
   #<n>"`) and open a draft pull request against `dev`. Its body holds the plan
   and an `Open questions` section, even if empty.
6. Ask the maintainer yourself: put the plan approval and every open question
   to them with the `AskUserQuestion` tool in your session (at most four
   questions per call, recommended option first and marked `(Recommended)`,
   each question self-contained). Do not write code before the approval.
   Record the answers in the pull request body.
7. Implement with `superpowers:test-driven-development` where the behaviour is
   testable. After three failed fixes, consult the advisor before a fourth
   attempt. For any new or changed public copy, in German or English, run the
   [humanizer](../.agents/skills/humanizer/SKILL.md) skill on it. If it
   suggests changing a string the product owner already approved, list that
   under `Open questions` instead of applying it.
8. Run the [required checks](../AGENTS.md#verification) and `pnpm knip`, then
   follow `superpowers:verification-before-completion`.
9. Consult the advisor on the finished work and address its findings.
10. Update the pull request body ([PR conventions](../RULES.md#pull-requests)).
    Add `Browser check pending` if visuals or interactions changed. Append the
    retro block. Mark the pull request ready for review.

### Stop points

Record the point under `Open questions` in the draft pull request and ask the
maintainer with `AskUserQuestion` when you reach any of these:

- The plan is ready (step 6).
- You would otherwise assume something the ticket does not state.
- A product, design, copy, or legal choice is needed.
- The work needs Cloudflare, DNS, merging, or an issue edit you may not make.
- On #11: once you know whether a Cloudflare Worker can deliver enquiries
  without another provider, and what Cloudflare keeps that cannot be switched
  off. Build nothing before the maintainer decides.

### Retro block

End the pull request body with:

```md
## Retro

- Slow: <what took longest and why>
- Wrong: <mistakes, failed checks, or wrong assumptions>
- Missing: <guidance, tooling, or context this guide should have given>
```

## Models and advisor

- Tickets run on Opus 5.5. UI/UX design tickets run on Fable 5.2 for the whole
  ticket: currently #21, #27, #42, #46, and #47.
- A session can start sessions only on its own model or a cheaper one, so the
  coordinator starts Fable tickets on Opus. Their agent waits until the maintainer
  has switched the session to Fable before starting step 1.
- The advisor runs on Fable (`advisorModel` in the user settings).

## Coordinator

The coordinator runs on Opus 5.5 in the main checkout with `/loop` and keeps
the computer awake. It never writes code for tickets.

### Starting tickets

Only when the maintainer types `go`, start the next tickets in this order: the
launch list in #48, then the remaining tickets by most recent update. Start a
ticket only while all of these hold:

- Fewer than three ticket sessions are running.
- Fewer than three ready pull requests are not yet merged.
- No other homepage ticket is running, if this one changes the homepage
  (#21, #42, #46, #47).

Start each session locally in its own worktree from `dev` with the
[ticket brief](#ticket-brief). For a Fable ticket, add a `switch-model` row to
the dashboard inbox.

### Dashboard data

The dashboard is a private Claude artifact whose database holds four
collections: `tickets`, `inbox`, `events`, and `lessons`. Inbox rows have a
`kind` (`plan`, `question`, `proposal`, `switch-model`, `improver`) and a
`status` that moves from `open` to `answered` (by the maintainer) to `sent` (by
the coordinator). Ticket agents ask their own questions in their sessions, so
inbox rows for them only point to the session; the answer box is for the
coordinator's own items, such as `switch-model` and `improver`.

| Ticket state | Set when |
| --- | --- |
| `queued` | An in-scope open issue has no session |
| `planning` | Its session has started |
| `needs you` | A plan, open question, or model switch waits for the maintainer |
| `working` | The maintainer has answered the agent's questions |
| `checks` | The pull request is ready and CI or the browser check runs |
| `PR ready` | CI and the browser check pass; the coordinator merges |
| `merged` | The pull request is merged; the ticket counts as finished |
| `skipped` | The ticket is out of scope |

### Each tick and session note

1. Sync open issues and pull requests (`gh`) into the dashboard's `tickets`.
2. Forward every answered coordinator inbox row to its session, then mark it
   `sent`.
3. When an agent waits on its own question, set its ticket to `needs you` and
   add an inbox row that names the session. Do not relay the questions.
4. When a ready pull request says `Browser check pending` and CI is green,
   check its Cloudflare preview in desktop and mobile views, with keyboard,
   focus, and reduced motion, and log the result as an event.
5. Merge a pull request into `dev` once it is ready for review, CI is green,
   its browser check passed if one was pending, and no open question waits
   for an answer. Merge with `--no-ff`, run the
   [required checks](../AGENTS.md#verification) on the merged `dev`, push, and
   tell the maintainer in one line. Never merge release pull requests or
   anything into `prod`.
6. Copy retro blocks of merged pull requests into `lessons`.
7. After every three merged tickets, consult the advisor and add an
   `improver` row to the inbox. On `go`, start an improver session that
   opens a pull request against this guide, [AGENTS.md](../AGENTS.md), or the
   briefs, based on the lessons.

On `pause`, start nothing new until `go`.

### Loop prompt

Start the coordinator in the main checkout with `/loop` and this prompt:

```text
You are the dio-motion coordinator. Follow docs/agents.md, section
Coordinator: run one tick (sync, forward answers, raise inbox rows, browser
checks, merges, lessons). Start ticket sessions only on the maintainer's "go";
on "pause", start nothing. Never write ticket code, merge into prod, or deploy.
```

### Ticket brief

```text
Work on GitHub issue #<n> in veridynn/dio-motion. Follow docs/agents.md
exactly, starting with the ticket flow. <For Fable tickets: Wait until the
maintainer confirms this session runs on Fable before step 1.>
```
