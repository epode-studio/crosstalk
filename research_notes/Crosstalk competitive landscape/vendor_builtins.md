# Built-in multi-session / multi-agent coordination in coding-agent products (as of 2026-12-13)

Scope: features shipped *inside* the vendors' own products, compared against crosstalk (a Claude Code plugin: cross-machine, cross-person session messaging, end-to-end encrypted, inbox, task claims, handoffs, kept decisions, all in the terminal).

Local CLI versions checked on this Mac (help output only): Claude Code 2.1.346, codex-cli 0.169.0, cursor-agent (version not printed).

## Q1. Claude Code: which built-in features cross machines, which cross people, which need claude.ai or an app?

### Takeaway
Claude Code now has native session-to-session messaging (`SendMessage`/`ListAgents`, `/list-agents`) that crosses **machines**, but only between **your own** sessions (one claude.ai account), and cross-machine delivery goes through Anthropic servers and requires Remote Control with claude.ai subscription auth. Nothing in Claude Code lets one person's session message a *teammate's* session; the cross-person features are read-only share links (web), Claude Tag (Slack, shared org identity), and the experimental agent teams, which are single-lead, single-machine, session-scoped.

### Cited Findings

**Cross-session messaging (SendMessage / ListAgents / `/list-agents`, alias `/peers`)**
- What: "Let Claude list and message your other Claude Code sessions on this machine, and reach your sessions on other machines or in the cloud." On by default with nothing to enable; requires v2.1.224+ (macOS/Linux/WSL2), v2.1.234+ native Windows. — [Claude Code docs: cross-session messaging](https://code.claude.com/docs/en/cross-session-messaging)
- Claude sends on its own initiative or when prompted; targets can be named with `@session-name` typeahead (v2.1.232+); messages are plain text only, "never the sender's conversation history or files." — [same](https://code.claude.com/docs/en/cross-session-messaging)
- Transport: same machine = per-session Unix socket / named pipe, "never through Anthropic servers"; another of your machines = "Through Anthropic servers, arriving over that machine's Remote Control connection"; cloud = "Through Anthropic servers, straight to the cloud session." Cross-machine conversation start requires v2.1.225+. — [same](https://code.claude.com/docs/en/cross-session-messaging)
- Cross-machine reachability needs Remote Control on both sides and "a claude.ai sign-in as this session's active authentication"; not available with an API key or on Bedrock / Vertex / Foundry. — [same](https://code.claude.com/docs/en/cross-session-messaging)
- Reachable set listed by `/list-agents`: subagents, this session's own teammates, "Your other local sessions", "Your cloud sessions", "Your Remote Control sessions on other machines". All entries are *yours*; the doc never describes reaching another user's session. — [same](https://code.claude.com/docs/en/cross-session-messaging)
- Offline handling: a Remote Control session shown `offline` "The message goes through, but arrives only after that session's machine reconnects." (i.e., store-and-forward through Anthropic). — [same](https://code.claude.com/docs/en/cross-session-messaging)
- Limitations: cloud sessions "can't use SendMessage to answer a message from another machine"; a message to another machine carries no reply address unless the sender is also on Remote Control; containers and host can't reach each other; WSL2 and native Windows can't reach each other; "Plain text only"; per-session caps (≈1M chars, 50 queued, 100 held); long reply chains across machines "can be cut off". — [same](https://code.claude.com/docs/en/cross-session-messaging)
- Safety model: an incoming message "can't approve anything", slash commands in it don't run, receiver permissions still apply; inbound policy `crossSessionInbound` = accept / hold / refuse; `isolatePeerMachines: true` requires approval before a message leaves the machine; admins can deny `SendMessage`/`ListAgents` org-wide. — [same](https://code.claude.com/docs/en/cross-session-messaging)
- "Get a notice when another session goes idle" (`notify_when_idle`, v2.1.236+) — only to "your sessions on this machine". — [same](https://code.claude.com/docs/en/cross-session-messaging)
- No mention anywhere on the page of end-to-end encryption, task claims, handoffs, or persistent decisions. — [same](https://code.claude.com/docs/en/cross-session-messaging) (absence observed on the page)

**Remote Control (claude.ai/code, Claude mobile app)**
- Connects claude.ai/code or the iOS/Android Claude app to a session running on your machine; code stays local; conversation "stay[s] in sync across all connected devices". — [Remote Control docs](https://code.claude.com/docs/en/remote-control)
- Plans: "available on Pro, Max, Ultra, Team, and Enterprise plans. API keys are not supported. On Team and Enterprise, an Owner must first enable the Remote Control toggle". Off by default on Team/Enterprise. Optional "Trusted Devices" requirement. — [Remote Control docs](https://code.claude.com/docs/en/remote-control)
- Crosses machines (single user). Needs a claude.ai web / mobile / desktop surface to view/steer; the terminal session itself stays a terminal.

**Share links for cloud / Remote Control sessions (cross-person, read-only)**
- "You can share a cloud session or a Remote Control session with a link so that other people can read the conversation." Recipients see prompts, replies, tool calls, file contents, command output, and new messages until you stop sharing. — [Share sessions docs](https://code.claude.com/docs/en/share-sessions)
- Team/Enterprise: visibility Private or Team (org members); Pro/Max/Ultra: Private or Public (anyone signed in to claude.ai with the link). Org owners can disable sharing. — [same](https://code.claude.com/docs/en/share-sessions)
- It is a read view in claude.ai; the page describes no way for recipients to message or steer the session. — [same](https://code.claude.com/docs/en/share-sessions)

**Agent teams (experimental)**
- "Agent teams are experimental and disabled by default" (`CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1`). One lead + teammates, each a separate Claude Code instance; direct teammate messaging; shared task list with "pending, in progress, and completed", dependencies, and self-claim using "file locking to prevent race conditions". — [Agent teams docs](https://code.claude.com/docs/en/agent-teams)
- Storage is local files: mailbox `~/.claude/teams/{team-name}/inboxes/{agent-name}.json`, tasks `~/.claude/tasks/{team-name}/`. — [same](https://code.claude.com/docs/en/agent-teams)
- Limits: "One team per session ... You can't create additional named teams or share a team across sessions"; "No nested teams"; "Lead is fixed"; no resumption of in-process teammates. Runs in-terminal (in-process) or tmux/iTerm2 split panes; requires interactive mode. — [same](https://code.claude.com/docs/en/agent-teams)
- Hooks: `TeammateIdle`, `TaskCreated`, `TaskCompleted`. — [same](https://code.claude.com/docs/en/agent-teams)

**Agent view / background agents (`claude agents`, `--bg`)**
- "a terminal screen that lists your background Claude Code sessions"; "Agent view runs sessions on your machine"; state under local `~/.claude`; "Agent view is in research preview." Admin kill switch `disableAgentView`. — [Agent view docs](https://code.claude.com/docs/en/agent-view)
- Local CLI: `--bg, --background  Start the session in the background ... Prints the id that claude attach, logs, stop and rm take; claude agents lists them`; `claude agents --json` prints "active sessions (interactive and background)". — `claude --help`, `claude agents --help` (Claude Code 2.1.346, local)
- For cloud parallelism the doc points to a separate "Projects" feature ("start and track parallel sessions in the cloud from one conversation"). — [Agent view docs](https://code.claude.com/docs/en/agent-view)

**Subagents**: in-session helpers; named subagents can message each other via `SendMessage`. — [Agent teams docs (comparison table)](https://code.claude.com/docs/en/agent-teams)

**Cloud sessions**: `claude --cloud [description|session_id|url]` creates or attaches to a cloud session (claude.ai/code). — `claude --help` (local, 2.1.346); reachable by messaging only via Remote Control — [cross-session messaging](https://code.claude.com/docs/en/cross-session-messaging)

**Claude Tag (Slack)**
- @Claude in Slack channels acting as the organization's shared identity with admin-configured access; each thread runs a sandboxed working session; channel sessions reach what the channel was granted, DMs reach the user's own connections; Team and Enterprise only (Pro/Max keep the older per-user "Claude Code in Slack"). — [Claude Tag docs](https://code.claude.com/docs/en/claude-tag), [How it works](https://claude.com/docs/claude-tag/how-it-works)
- Status: launched as beta for Team/Enterprise (June 23, 2026), later announced generally available. — [Introducing Claude Tag](https://www.anthropic.com/news/introducing-claude-tag?hl=en-US); [GA blog](https://claude.com/blog/claude-tag-generally-available-in-slack). Docs still said "public beta" in one search snippet: conflict noted.

### Inferences
- Of all Claude Code features, cross-session messaging is the one that overlaps crosstalk's core verb (session A tells session B, across machines). Its boundary is the **account**: it is a single-user feature, routed through Anthropic, requiring claude.ai subscription auth and Remote Control. Crosstalk's differentiators against it are: cross-*person* messaging, E2E encryption (no Anthropic relay in the clear is documented as E2E), works with API-key / Bedrock users, works without Remote Control, and the persistent coordination layer (claims, handoffs, decisions).
- Agent teams already have an "inbox + task claim" model, but it is local files, one lead, session-scoped. If Anthropic ever lets a team span sessions/accounts (the doc explicitly lists this as a current limitation), it would become the most direct overlap.
- Cross-person in Claude Code today = read-only share links (web) and Claude Tag (Slack, org identity). Neither delivers a message from my terminal session into a teammate's terminal session.

### Gaps
- "Workflows" / "dynamic workflows" (mentioned on the Remote Control page) were not researched in depth; no evidence they cross people.
- Exact release dates for cross-session messaging (only the minimum version v2.1.224 is documented); I did not map version to date.
- Whether cross-machine messages are encrypted end-to-end or only in transit: not stated on the page.
- Whether Claude Tag lets a terminal session receive a Slack-thread message: not established.

## Q2. Other vendors: built-in agent-to-agent / session-to-session / shared team views

### Takeaway
Every major vendor now has a *dashboard* for many agents, and several have *cross-person steering of cloud agents* through Slack/web (Cursor, Warp, Amp, GitHub). None found ships terminal-native, cross-person, peer-to-peer messaging between independently running local sessions; their team features are centralized cloud runs viewed in a web app, desktop app, or chat tool.

### Cited Findings

**OpenAI Codex (CLI, app, cloud)**
- Local CLI 0.169.0 commands: `agents` ("Open the agent command center to browse and switch sessions"), `queue` ("Queue a message for an existing session", `--thread <uuid|name> --message`), `remote-control` ([experimental] app-server daemon with `start/stop/pair`), `--remote ws://…` to attach the TUI to a remote app server, `cloud` ([EXPERIMENTAL] browse Codex Cloud tasks). — `codex --help`, `codex agents --help`, `codex queue --help`, `codex remote-control --help` (local)
- Subagents: "ChatGPT or Codex handles orchestration across agents, including spawning new subagents, routing follow-up instructions, waiting for results"; local clients run subagents locally; `/subagents` switches threads in the CLI; "Current Codex releases enable subagent workflows by default." Page says nothing about cross-machine or cross-person. — [Codex subagents docs](https://learn.chatgpt.com/docs/agent-configuration/subagents)
- Codex app = desktop "command center" for many agents, each in its own thread with git worktrees. — [Introducing the Codex app](https://openai.com/index/introducing-the-codex-app/)
- Codex Remote (GA): start/continue work on a connected Mac/Windows host from the ChatGPT mobile app, QR pairing per device; mobile launched in preview May 14, 2026; SSH hosts supported. Single user. — [Codex changelog](https://learn.chatgpt.com/codex/changelog); [Work with Codex from anywhere](https://openai.com/blog/work-with-codex-from-anywhere)

**Cursor (now branded "Grok Build")**
- Dec 7, 2026: "Cloud Agents are now built for multiplayer teamwork and steering by default." Teammates can join a thread, add context, or redirect a running agent from Slack / Microsoft Teams (`@Build`), GitHub (`@cursor`), Linear, Jira; requires "Team Followups" enabled; teammates must be on the same Cursor team with repo access; runs under the steering person's auth/attribution/billing. Changelog page carries a banner "Cursor is now Grok Build". — [Cursor changelog: multiplayer](https://cursor.com/changelog/multiplayer-slack); date conflict: aiweekly reports Nov 27–28 — [aiweekly](https://aiweekly.co/alerts/cursor-makes-cloud-agents-multiplayer-across-slack-and-trackers)
- Forum report that cross-teammate Slack follow-ups failed despite the setting — [Cursor forum](https://forum.cursor.com/t/slack-follow-up-to-teammate-cloud-agent-fails-with-this-cloud-agent-doesn-t-belong-to-you-even-though-team-followups-on-all-team-member-agents/158608)
- `cursor-agent` CLI: `persist` (session survives terminal disconnects), `worker` ("Run a self-hosted Cloud Agent worker that connects to Cursor and executes agent tool calls on this machine"), `-w/--worktree`. No inter-session messaging command. — `cursor-agent --help` (local)

**GitHub Copilot (coding agent, Agent HQ / mission control)**
- Agent HQ announced at Universe (Oct 28, 2025); mission control = one view "to assign, steer, and track" agent tasks across GitHub, VS Code, Copilot CLI; third-party agents (OpenAI, Anthropic, Google, xAI). — [GitHub blog: Agent HQ](https://github.blog/news-insights/company-news/welcome-home-agents/); [Changelog 2025-10-28](https://github.blog/changelog/2025-10-28-a-mission-control-to-assign-steer-and-track-copilot-coding-agent-tasks/)
- Admin governance, audit logs, metrics across teams; repository Agents tab for sessions. Coding agent on Copilot Pro, Pro+, Business, Enterprise. — [GitHub docs: agent management](https://docs.github.com/en/copilot/concepts/agents/coding-agent/agent-management); [VentureBeat](https://venturebeat.com/ai/githubs-agent-hq-aims-to-solve-enterprises-biggest-ai-coding-problem-too)
- Third-party agents in Agent HQ for Pro+/Enterprise from Feb 2026. — [Help Net Security](https://helpnetsecurity.com/2026/02/05/github-enables-coding-agents/)

**Warp (Oz cloud agents)**
- Each running agent gets a shareable URL; teammates can follow or take over; cloud session sharing exposes prompt, plan, commands, logs, diffs; viewable in Warp app, web viewer, or forked locally; Agent Management Panel / Oz web "Runs" page shows team runs; viewers must sign in; admins can disable link sharing. Separate "Agent Session Sharing" for live local sessions. — [Warp: viewing cloud agent runs](https://docs.warp.dev/agent-platform/cloud-agents/viewing-cloud-agent-runs/); [Warp: agent session sharing](https://docs.warp.dev/agent-platform/cloud-agents/agent-session-sharing); [Warp: local session sharing](https://docs.warp.dev/agent-platform/local-agents/session-sharing/)

**Amp (Sourcegraph spin-out)**
- "Spaces" (Nov 6, 2026): a higher-level way to work with many agents and teammates; a live conversation area per thread (join, screen share, talk while the agent works). — [Amp news: Space to Talk](https://ampcode.com/news/space); [Amp chronicle](https://ampcode.com/chronicle)
- Team-owned service-account threads, co-edited artifacts; thread sharing; public threads converted to unlisted. — [Amp chronicle](https://ampcode.com/chronicle); [Thread sharing docs](https://ampcode.com/docs/collaborate/thread-sharing); [End of public threads](https://ampcode.com/news/end-of-public-threads)
- "From Agent to Agent" post exists (content not read). — [Amp news](https://ampcode.com/news/from-agent-to-agent)

**Google Antigravity**
- Manager surface "to spawn, orchestrate, and observe multiple agents working asynchronously across different workspaces"; agents report via Artifacts. — [Google Developers Blog](https://developers.googleblog.com/build-with-google-antigravity-our-new-agentic-development-platform/)
- Subagent docs: agents message each other by conversation ID and read each other's transcripts (inter-agent, same user). — [Antigravity subagents docs](https://antigravity.google/docs/subagents)
- Antigravity 2.0 standalone desktop app with parallel agents and background tasks (secondary source). — [Product Hunt](https://www.producthunt.com/posts/google-antigravity-2-0)

**Zed**: credited with live human co-editing alongside agents (secondary source only). — [aq.dev guide](https://aq.dev/guides/best-ai-coding-tools-for-team-collaboration/)

**Devin / Windsurf**: teams can run several Devin instances in parallel (secondary). — [Medium overview](https://medium.com/@dave-patten/the-state-of-ai-coding-agents-2026-from-pair-programming-to-autonomous-ai-teams-b11f2b39232a)

### Inferences
- Codex is the closest *architecturally* to Claude Code: `codex queue --thread` is a local primitive for injecting a message into another session, plus an agent command center and remote control. It is single-user and appears not to be an agent-to-agent tool (it's a CLI command a human/script runs). Inference from help text only.
- Cursor, Warp, Amp and GitHub solve "teammates and agents together" by centralizing runs in the vendor cloud and adding a shared view (web/desktop/Slack). That is a different shape from crosstalk (peer sessions on each person's own machine, E2E, terminal-only), but it competes for the same job ("my teammate and I coordinate our agents").

### Gaps
- Jules, Devin/Windsurf (current Cognition product), Factory (Droids), Zed's agent panel: no primary sources fetched; status as of Dec 2026 unverified.
- Pricing tiers for Cursor multiplayer, Warp Oz sharing, Amp Spaces: not found on fetched pages.
- Whether Codex `queue` messages can be sent by one agent to another automatically (tool) or only by a human: not documented in what I read.
- GitHub mission control state after early 2026 (e.g., whether Copilot CLI sessions can message each other): not found.

## Q3. Most direct threat to a cross-machine, cross-person, in-terminal session messaging plugin

### Takeaway
The most direct threat is Claude Code's own built-in cross-session messaging, because it ships to every crosstalk user, is on by default, uses the same `SendMessage` verb, and already crosses machines. Its current hard boundary is "your own sessions" (single account), and cross-machine delivery depends on Remote Control and claude.ai subscription auth through Anthropic servers. The second threat is Cursor's Dec 2026 "multiplayer" cloud agents (cross-person steering), but that lives in Slack/web, not the terminal.

### Cited Findings
- Claude Code messaging reaches "your other Claude Code sessions on this machine, and ... your sessions on other machines or in the cloud", on by default — [cross-session messaging](https://code.claude.com/docs/en/cross-session-messaging)
- Cross-machine requires Remote Control plus claude.ai sign-in; not with API key / Bedrock / Vertex / Foundry — [same](https://code.claude.com/docs/en/cross-session-messaging); Remote Control off by default on Team/Enterprise until an Owner enables it — [Remote Control](https://code.claude.com/docs/en/remote-control)
- Agent teams already have mailbox + shared task list + claiming, but "can't ... share a team across sessions" — [Agent teams](https://code.claude.com/docs/en/agent-teams)
- Cross-person in Claude Code = read-only share links (Team or Public) — [Share sessions](https://code.claude.com/docs/en/share-sessions) — and Claude Tag in Slack (Team/Enterprise) — [Claude Tag](https://code.claude.com/docs/en/claude-tag)
- Cursor: teammates steer the same cloud agent from Slack/Teams/GitHub/Linear/Jira (Dec 7, 2026) — [Cursor changelog](https://cursor.com/changelog/multiplayer-slack)
- Warp: shareable links to running agents, teammates can take over, team runs panel — [Warp docs](https://docs.warp.dev/agent-platform/cloud-agents/viewing-cloud-agent-runs/)

### Inferences
- Feature matrix (inference, from the findings above):

| Feature | Cross-machine | Cross-person | Needs app/web/chat UI | Gating / status |
|---|---|---|---|---|
| CC cross-session messaging | Yes (via Remote Control, Anthropic relay) | No (own sessions) | No for local; claude.ai auth for remote | Default on, v2.1.224+; remote needs paid claude.ai plan |
| CC agent teams | No (local files) | No | No (terminal / tmux) | Experimental, off by default |
| CC agent view / `--bg` | No | No | No (TUI) | Research preview |
| CC Remote Control | Yes | No | Yes (claude.ai/code, mobile, desktop) | Pro/Max/Ultra/Team/Ent; Owner toggle on Team/Ent |
| CC share links | n/a | Yes, read-only | Yes (claude.ai) | Team = org; Pro/Max/Ultra = public |
| Claude Tag | Cloud sandbox | Yes (shared org identity) | Yes (Slack) | Team/Enterprise; beta→GA 2026 |
| Codex agents/queue/remote-control | Remote control yes | No | Desktop app / ChatGPT mobile for remote | CLI: remote-control experimental |
| Cursor multiplayer cloud agents | Cloud | Yes (steer) | Yes (Slack/Teams/GitHub/web dashboard) | Team setting; Dec 2026 |
| GitHub mission control | Cloud | Team visibility via repo/org | Yes (GitHub web / VS Code) | Copilot paid plans |
| Warp Oz sharing | Cloud | Yes (view/take over) | Yes (Warp app / web) | Warp account required |
| Amp Spaces | Cloud | Yes | Yes (Amp web/app) | Nov 2026 |

- Crosstalk's defensible gap, as of this date: (1) **cross-person** session-to-session messaging (nobody else delivers teammate→teammate agent messages into a local terminal session), (2) **E2E encryption** (no vendor documents E2E for their relay), (3) works for **API-key / Bedrock / Vertex** users and without Remote Control, (4) **persistent coordination objects** (claims, handoffs, decisions) that span sessions and people; Claude Code's task list is per-team-per-session.
- Risk: if Anthropic extends cross-session messaging from "your account" to "your organization" (it already has org-scoped share links and org identity in Claude Tag), crosstalk's core verb would be built in. This is speculation; no announcement was found.

### Gaps
- No roadmap evidence found for org-wide/cross-account messaging in Claude Code.
- No evidence collected on whether Codex or Cursor plan terminal-native cross-person messaging.
