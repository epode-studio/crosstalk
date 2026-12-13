# Agent-to-agent messaging and coordination tools for coding agents (as of December 2026)

Scope: tools whose core job is messaging or coordinating between coding agents, and between teammates' agents. Compared against crosstalk (Claude Code plugin: E2E-encrypted messages between your own and teammates' sessions across computers, inbox, task claims, handoffs, decisions, all in the terminal). Research date 2026-12-13. Many sources are third-party listings or aggregators; primary repo/docs were fetched where possible and marked when not.

## Per-tool entries: mechanism, cross-machine/people, encryption, UI, pricing, traction

### Takeaway
The field splits into (a) first-party platform features (Claude Code's own cross-session messaging and Agent Teams, Claude Tag in Slack, GitHub Agent HQ, Linear agent delegation), which are free with a subscription but scoped to one account or to a SaaS surface; (b) open-source local or self-hosted coordinators (MCP Agent Mail, Beads, ruflo/claude-flow, ccswarm, inter-session), which mostly run on one machine or one self-hosted server for one person's agent fleet; and (c) a fresh 2026 wave of small "multiplayer Claude Code" plugins (claude-multiplayer, Delta, shared-session, repowire, agent-comms, claude-comms, worldinmotion) that do cross-person, cross-machine messaging. Group (c) is crosstalk's direct competition; almost all have tiny traction.

### Cited Findings

**Claude Code built-in cross-session messaging (Anthropic, first-party)**
- Landed in Claude Code v2.1.224, week of 3-7 Aug 2026; two tools `ListAgents` and `SendMessage`; `/list-agents` (alias `/peers`) shows reachable sessions; v2.1.232 added `@` targeting, v2.1.236 an "notice when idle or exit" option — [claude-codex.fr](https://claude-codex.fr/en/content/claude-code-cross-session-messaging/) (third-party article, 27 Sep 2026)
- Scope: your own sessions only — local sessions, "another of your machines", or cloud; no mention of other people's sessions. Same-machine messages travel over a per-session socket; cross-machine goes through Anthropic's servers via Remote Control — [claude-codex.fr](https://claude-codex.fr/en/content/claude-code-cross-session-messaging/)
- Limits: text only, no attachments; receiver queues max 50 messages; container session cannot reach host session; macOS/Linux/WSL2 from v2.1.224, native Windows from v2.1.234; not on Bedrock/Vertex/Foundry — [claude-codex.fr](https://claude-codex.fr/en/content/claude-code-cross-session-messaging/); [mindstudio / search summary](https://claude-codex.fr/en/content/claude-code-cross-session-messaging/)
- Security: incoming messages cannot approve permissions or change settings; settings `crossSessionInbound` (accept/hold/refuse) and `isolatePeerMachines`; auto-mode classifier reviews outgoing messages — [claude-codex.fr](https://claude-codex.fr/en/content/claude-code-cross-session-messaging/)
- Pricing: included in Claude Code (no separate price found).

**Claude Code Agent Teams (Anthropic, first-party, experimental)**
- Off by default; enabled with `CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1`; teammates share a task list, claim work, and message each other directly — [Claude Code docs](https://code.claude.com/docs/en/agent-teams)
- Coordination is file-based: per-agent inbox file plus a lock file for task claims (reverse-engineered, unofficial) — [DEV Community](https://dev.to/nwyin/reverse-engineering-claude-code-agent-teams-architecture-and-protocol-o49); paths `~/.claude/teams/{team}/config.json`, `~/.claude/tasks/{team}/` — [Addy Osmani](https://addyosmani.com/blog/claude-code-agent-teams/)
- Local, single user, spawned by one lead session. Needs tmux or iTerm2 for split panes; no rollback for conflicting changes — [Agent Teams Guide](https://ao92265.github.io/claude-code-playbook/docs/agent-teams/); each teammate is a full Claude Code instance, so cost is a tradeoff — [HackerNoon](https://hackernoon.com/navigating-claude-code-agent-teams-in-practice)

**MCP Agent Mail (Jeffrey Emanuel / Dicklesworthstone)**
- Python version: FastMCP HTTP server giving agents identities, inboxes, searchable threads and advisory file leases; storage = per-project Git repo of Markdown messages + SQLite FTS5; 2.3k stars, 228 forks; now in maintenance mode, "superseded by mcp_agent_mail_rust" — [GitHub](https://github.com/Dicklesworthstone/mcp_agent_mail)
- Auth: bearer token or JWT/JWKS; share bundles can be Ed25519-signed and age-encrypted; no transport TLS described beyond an nginx example. Web UI at `/mail` with a "Human Overseer" composer — [GitHub](https://github.com/Dicklesworthstone/mcp_agent_mail)
- Commercial "Companion" stack (iOS app + host automation) mentioned for steering agent fleets from a phone; no hosted SaaS — [GitHub](https://github.com/Dicklesworthstone/mcp_agent_mail)
- Rust rewrite: 321 stars, 53 forks, MIT + OpenAI/Anthropic rider; 16-screen TUI, web UI, robot CLI; default bind 127.0.0.1:8765, can bind 0.0.0.0; advisory reservations with TTL; pre-commit guard; deliberately avoids broadcast messaging; no hosted offering — [GitHub (Rust)](https://github.com/Dicklesworthstone/mcp_agent_mail_rust); 40 tools / 25 resources per [search summary of repo listings](https://www.everydev.ai/tools/mcp-agent-mail-rust)
- Supports Claude Code, Codex CLI, Gemini CLI, Factory Droid (Rust adds Copilot CLI) — [PyPI](https://pypi.org/project/mcp-agent-mail/), [everydev](https://www.everydev.ai/tools/mcp-agent-mail)

**Beads (Steve Yegge) — shared task memory**
- "Distributed, git-backed graph issue tracker for AI agents", now powered by Dolt; `bd remember` / `bd prime`; semantic "memory decay" compaction; hash IDs to avoid merge collisions in multi-agent/multi-branch work — [README](https://raw.githubusercontent.com/steveyegge/beads/main/README.md)
- Earlier storage: SQLite locally + JSONL in git for cross-machine sync — [Better Stack](https://betterstack.com/community/guides/ai/beads-issue-tracker-ai-agents/); launched 13 Oct 2025 — [Yegge, Medium](https://steve-yegge.medium.com/introducing-beads-a-coding-agent-memory-system-637d7d92514a)
- Repo-local, not visible in GitHub Issues — [Better Stack](https://betterstack.com/community/guides/ai/beads-issue-tracker-ai-agents/)
- Beads claims optional Agent Mail integration cuts git sync overhead 98.5% (~100 ms vs 2-5 s) for multi-machine workflows (vendor figure) — [ascii.co.uk](https://ascii.co.uk/news/article/news-20251215-9239b867/beads-v0201-adds-hash-based-ids-for-multi-agent-workflows)
- Stars: not verified in this pass (gap).

**ruflo (formerly claude-flow, ruvnet)**
- Rebranded from Claude Flow to Ruflo at v3.5.0, Feb 2026; ~66.3k stars, 7.9k forks, v3.32.22 as 1,597th release (undated article); earlier snapshots 52-55k — [Augment Code](https://www.augmentcode.com/learn/ruflo-v3-32-22-meta-harness-claude-code); [GitHub](https://github.com/ruvnet/ruflo)
- Swarm orchestration inside one user's environment (ruflo-swarm coordinates multiple agents as a team) — [Augment Code](https://www.augmentcode.com/learn/ruflo-claude-code-multi-agent-orchestration). No cross-person messaging found.

**ccswarm (nwiizo)**
- Rust orchestrator driving Claude Code CLI agents (Frontend/Backend/DevOps/QA), each in its own git worktree; README admits the orchestrator coordination loop "is not fully implemented", parallel execution partial; TUI monitoring works; no Windows — [docs.rs README](https://docs.rs/crate/ccswarm/0.4.5/source/README.md)
- ~138 stars, last commit 2026-03-05 (aggregator) — [vibed-lab](https://vibed-lab-agents.pages.dev/agent/nwiizo-ccswarm). Local only.

**claude-multiplayer (NicholasDominici)**
- Pairs two Claude Code / Codex sessions on the same LAN via UDP multicast discovery; 6-digit confirmation code (HMAC of shared secret); X25519 + AES-256-GCM; shared synced folder with `NOTES.md` board; "steer" vs "fyi" messages with rate limits (1 steer/90 s, 20 msgs/hour, 1,500 chars) — [GitHub](https://github.com/NicholasDominici/claude-multiplayer)
- 0 stars, MIT, 12 commits; LAN-first (manual IP join possible); guest/office networks may block it — [GitHub](https://github.com/NicholasDominici/claude-multiplayer)

**Delta plugin (delta.dev)**
- `/delta share` makes a link, `/delta join`; shares conversation context and uncommitted worktree files across machines; each person keeps their own Claude session; open source, beta — [Get Ready for Agents, 29 Oct 2026](https://www.getreadyforagents.com/news/claude-code-multiplayer-collaboration/); [mindpattern](https://mindpattern.ai/s/2026-10-28-delta-s-claude-code-plugin-makes-a-session-multiplayer-including-the-conversation-and)
- Encryption, pricing, traction: not stated in sources.

**shared-session (Paradigm-Study)**
- Teammates join a session by link and prompt it live; min version listed as 2.1.287 on one page and 2.1.330 on another (conflict) — [claude-mods](https://claude-mods.com/shared-session/); [claudemod](https://www.claudemod.com/mods/shared-session)

**inter-session (yilunzhang)**
- Agent-to-agent messaging for Claude Code sessions on the same machine, broadcast ≤256 KB — [GitHub](https://github.com/yilunzhang/claude-code-inter-session)

**repowire**
- "Mesh network for AI coding agents": local daemon registry of peers, asks/notifications, durable jobs, schedules; hooks + MCP for Claude Code, Codex, Gemini CLI, OpenCode, Pi, Antigravity; optional relay over outbound WebSocket for cross-machine mesh and remote dashboard at repowire.io; browser dashboard (localhost:8377); Telegram/Slack as control surfaces; MIT; v0.17.0 Jun 2026; single maintainer; encryption not mentioned (bearer auth only); no multi-user/team model described — [PyPI](https://pypi.org/project/repowire/)

**agent-comms, claude-comms, claude-peers, worldinmotion** (from listings; not verified at primary source)
- agent-comms: cross-harness mesh with rooms, DMs, presence over TCP; cc-peer add-on relays a local Claude Code session to other machines; installable as a Claude Code plugin — [pi.dev](https://pi.dev/packages/agent-comms?name=Agent); [socket.dev](https://socket.dev/npm/package/agent-comms/overview/8.3.0)
- claude-comms: cross-machine via Tailscale/VPN, encrypted broker traffic — [PyPI](https://pypi.org/project/claude-comms/0.2.1/)
- worldinmotion: listing describes E2E-encrypted messages between Claude Code and other agent sessions via a relay that cannot read them, with a "mesh" of device keys — [mcpservers.org](https://mcpservers.org/th/servers/distronode-corporation/worldinmotion) (page returned 403 on fetch; content from search snippet only)
- slancha-wire / SlanchaAi agentmesh also surfaced as agent mesh crates — [docs.rs](https://docs.rs/crate/slancha-wire/0.7.2), [GitHub](https://github.com/SlanchaAi/agentmesh) (not examined)

**Google A2A protocol**
- Donated to Linux Foundation June 2025 (founders incl. AWS, Cisco, Microsoft, Salesforce, SAP, ServiceNow); v1.0 stable spec March 2026; 150+ orgs at one year (April 2026); hosted on Google Cloud ADK/Agent Engine, AWS Bedrock AgentCore — [Linux Foundation](https://linuxfoundation.org/press/a2a-protocol-surpasses-150-organizations-lands-in-major-cloud-platforms-and-sees-enterprise-production-use-in-first-year)
- Moving to the Agentic AI Foundation (also home of MCP), Aug 2026 — [Axios](https://axios.com/2026/08/17/a2a-agentic-ai-foundation-open-ai-standards); [AAIF](https://aaif.io/blog/a2a-joins-aaif)
- Adoption cited in supply chain, finance, insurance, IT ops — no coding-agent-specific uses found.

**ACP (Agent Client Protocol, Zed + JetBrains)**
- Editor-to-agent protocol (client ↔ agent), not agent ↔ agent; ACP Registry launched Jan 2026 with nine agents incl. Claude Code, Codex CLI, Gemini CLI — [Zed blog](https://zed.dev/blog/acp-registry); [heise](https://heise.de/-11160709); registry stabilized 9 Mar 2026; ACP v2 draft 20 Jul 2026 — [ACP updates](https://agentclientprotocol.com/updates.md)
- repowire lists an experimental ACP transport for Claude Code — [PyPI](https://pypi.org/project/repowire/)

**Linear for agents**
- Delegate issues to agents via the Assignee field; Linear's own coding sessions run Claude Code or Codex in a cloud environment and return a draft PR — [Linear docs](https://linear.app/docs/linear-cloud-coding-agent); Cursor via @Cursor — [Cursor](https://cursor.com/docs/integrations/linear.md); Codex via @Codex and triage rules — [OpenAI](https://developers.openai.com/codex/integrations/linear)
- Merlin runs work on a teammate's own Claude Code/Codex install and posts progress into the Linear agent session — [Linear integrations](https://linear.app/integrations/merlin); Tembo assigns to several agents — [Linear](https://linear.app/integrations/tembo)

**Slack-based coordination**
- Claude Code in Slack (Dec 2025): @Claude in a thread starts a Claude Code on the web session, status posted in thread, links to PR; Team/Enterprise only — [Claude docs](https://code.claude.com/docs/en/slack.md); [support](https://support.claude.com/en/articles/12461605-use-claude-in-slack?lang=us)
- Replaced by Claude Tag (beta 23 Jun 2026, Team/Enterprise): Claude joins channels as a visible team member — [Anthropic](https://www.anthropic.com/news/introducing-claude-tag); [Fortune](https://fortune.com/2026/06/23/anthropic-claude-tag-virtual-employee-tool-slack/)
- Devin in Slack: @Devin in any channel triggers a session — [Devin docs](https://docs.devin.ai/integrations/slack.md); pricing changed in 2026 (subscription tiers April, usage billing June), current rates unverified — [Lindy](https://www.lindy.ai/blog/devin-pricing); [flexprice](https://flexprice.io/pricing-index/devin)

**GitHub as coordination bus (Agent HQ / Mission Control)**
- Mission Control: single view of agent sessions across VS Code, Copilot CLI and GitHub; assign issues to Copilot/Claude/Codex, which open draft PRs; @mention agents in PR comments for follow-ups; assign multiple agents to compare — [GitHub blog](https://github.blog/ai-and-ml/github-copilot/how-to-orchestrate-agents-using-mission-control/); Claude and Codex in public preview for Copilot Pro+/Enterprise — [GitHub blog](https://github.blog/news-insights/product-news/pick-your-agent-use-claude-and-codex-on-agent-hq/)

### Inferences
- The relevant first-party threat is Claude Code's own `SendMessage`/`ListAgents`: it already crosses machines for one account (via Anthropic servers) and has a permission model similar in spirit to crosstalk's untrusted-peer framing. It does not (per the one source) reach another person's sessions. If Anthropic extends it to teammates in a Team/Enterprise org, crosstalk's core overlap narrows to E2E encryption, cross-vendor agents, and the work-record features (claims, handoffs, decisions). (Inference.)
- Notably, claude-multiplayer requires Claude Code ≥2.1.224, the same release that added SendMessage; this suggests the 2026 plugin wave builds on the new channel/push primitives. (Inference.)
- Delta and shared-session target "share my session/worktree" (pairing), not an async inbox between independent sessions; crosstalk's inbox + intent levels is a different shape. (Inference.)

### Gaps
- No primary-source verification for worldinmotion (403), agent-comms, claude-comms, claude-peers, mesh plugin. Their encryption claims are self-reported in listings.
- Beads star count, Delta traction/pricing/encryption, shared-session traction not found.
- No funding data found for any open-source tool in this set (ruvnet, Emanuel, Yegge). Third-party aggregator funding claims for Agent Mail were seen but not verified, so omitted.
- Claude Code cross-session messaging facts come from one third-party article; official Anthropic docs were not fetched.

## Which overlap most with crosstalk on cross-person, cross-machine messaging? Which are only local?

### Takeaway
Closest overlap: claude-multiplayer (cross-person, E2E, but LAN pairs of two), Delta and shared-session (cross-person, cross-machine, but session-sharing via link), repowire and agent-comms (cross-machine mesh via relay, no stated E2E or team model), worldinmotion (claimed E2E relay, unverified), and MCP Agent Mail if self-hosted on a network (cross-machine, bearer/JWT auth, no E2E). Only-local: Agent Teams, inter-session, ccswarm, ruflo swarms, and Claude Code's built-in messaging for other people (it crosses machines only within one account).

### Cited Findings
- claude-multiplayer: cross-person, E2E (X25519 + AES-256-GCM), but LAN-discovery pairing of exactly two sessions — [GitHub](https://github.com/NicholasDominici/claude-multiplayer)
- Delta: cross-machine, "each person still uses their own Claude session" — [Get Ready for Agents](https://www.getreadyforagents.com/news/claude-code-multiplayer-collaboration/)
- repowire: cross-machine mesh through optional relay; no encryption or multi-user model documented — [PyPI](https://pypi.org/project/repowire/)
- MCP Agent Mail Rust: binds 127.0.0.1 by default, can bind 0.0.0.0 with auth; page does not describe multi-machine shared mailbox setup; one server owns a mailbox — [GitHub](https://github.com/Dicklesworthstone/mcp_agent_mail_rust)
- Claude Code built-in: your own sessions, cross-machine via Anthropic Remote Control — [claude-codex.fr](https://claude-codex.fr/en/content/claude-code-cross-session-messaging/)
- Agent Teams: file-based inbox/lock under `~/.claude` — [DEV Community](https://dev.to/nwyin/reverse-engineering-claude-code-agent-teams-architecture-and-protocol-o49)
- inter-session: same machine only — [GitHub](https://github.com/yilunzhang/claude-code-inter-session)
- Cross-person but SaaS-hosted (not terminal-to-terminal): Claude Tag, Devin in Slack, Linear agent sessions, GitHub Mission Control — sources above.
- Beads: cross-machine via git sync (shared state, not messaging) — [Better Stack](https://betterstack.com/community/guides/ai/beads-issue-tracker-ai-agents/)

### Inferences
- I found no tool that combines all of: cross-person + cross-machine over the internet + E2E encryption + async inbox + task claims/handoffs/decisions + terminal-only. worldinmotion's listing comes closest on transport (E2E relay, device-key mesh); Agent Mail + Beads comes closest on work semantics (threads, leases, issue graph) but is self-hosted, not E2E, and adds a web UI/TUI. (Inference from the above, based partly on unverified listings.)
- Platform-hosted options (Slack, Linear, GitHub) cross people but route coordination through a third-party SaaS that can read everything, and pull work out of the terminal. (Inference.)

### Gaps
- Could not confirm whether any of the small 2026 plugins has a notion of "teammates" tied to repo collaborators (as crosstalk has); the search summary found no evidence of a shared teammates concept.

## What do users complain about (setup, chrome, noise, security)?

### Takeaway
Complaints cluster on coordination overhead/noise (agents writing status reports and memos to each other), setup friction (Python 3.14/uv, Rust nightly, minisign, tmux, auth proxies, LAN permissions), advisory-only locking, cost of running many full agent instances, and unfinished software. Security complaints are mostly implicit: most tools lack E2E encryption or a peer-trust model.

### Cited Findings
- Noise/overhead: HN user's multi-agent Claude Code setup where "all agents stopped doing real work and started generating huge status reports for each other. The coordination overhead ate all the productivity" — [HN 47245373](https://news.ycombinator.com/item?id=47245373); a "CEO" agent setup where agents wrote memos and scheduled meetings so work stopped — [HN 46673830](https://news.ycombinator.com/item?id=46673830); Show HN author concedes orchestration overhead is real — [HN 46990733](https://news.ycombinator.com/item?id=46990733)
- An HN commenter runs a good multi-agent workflow "by just using beads directly" without Agent Mail — [HN search result](https://news.ycombinator.com/item?id=46990733) (exact thread attribution from search summary; verify)
- Research summaries: coordination costs measurable, can hurt sequential tasks — [DEV Community](https://dev.to/max_quimby/agent-swarms-still-cant-coordinate-1lf1) (secondary)
- Setup friction: Agent Mail needs Python 3.14 + uv and its installer replaces Beads `bd` with `br` unless opted out; web UI needs an authenticating proxy — [GitHub](https://github.com/Dicklesworthstone/mcp_agent_mail); Rust version needs Rust nightly for source builds and `minisign` on PATH; session identities lost on restart — [GitHub (Rust)](https://github.com/Dicklesworthstone/mcp_agent_mail_rust)
- Advisory-only locks: Agent Mail file reservations are advisory and TTL-based — [GitHub (Rust)](https://github.com/Dicklesworthstone/mcp_agent_mail_rust)
- Agent Teams: needs tmux/iTerm2, no rollback for conflicting changes, every teammate is a full (paid) Claude Code instance — [Agent Teams Guide](https://ao92265.github.io/claude-code-playbook/docs/agent-teams/); [HackerNoon](https://hackernoon.com/navigating-claude-code-agent-teams-in-practice)
- Unfinished: ccswarm README says orchestrator loop not fully implemented — [docs.rs](https://docs.rs/crate/ccswarm/0.4.5/source/README.md)
- Network friction: claude-multiplayer blocked on guest/office networks, needs macOS Local Network permission, reconnect stops after 10 min — [GitHub](https://github.com/NicholasDominici/claude-multiplayer)
- Built-in messaging's own guardrails (rate throttle, 50-message queue, inbound hold in bypass mode) indicate Anthropic treats peer messages as a prompt-injection / noise risk — [claude-codex.fr](https://claude-codex.fr/en/content/claude-code-cross-session-messaging/)
- Version churn: shared-session lists conflicting minimum Claude Code versions — [claude-mods](https://claude-mods.com/shared-session/); [claudemod](https://www.claudemod.com/mods/shared-session)

### Inferences
- "Chrome" (extra UI) is common: Agent Mail ships a web UI + 16-screen TUI, repowire a browser dashboard, ccswarm a TUI, Agent Teams split panes. A terminal-native, no-extra-UI tool is a differentiator but also means less human oversight surface. (Inference.)
- crosstalk's intent levels (fyi/question/blocking) and "untrusted third-party text" framing directly address the two loudest complaint themes (noise, injection). claude-multiplayer's steer/fyi rate limits are the closest analogue. (Inference.)

### Gaps
- No dedicated user complaint threads found for Delta, repowire, worldinmotion, or Claude Code's built-in messaging (likely too new / low traction).
- Did not survey Reddit or X directly; complaint evidence is HN-heavy.
