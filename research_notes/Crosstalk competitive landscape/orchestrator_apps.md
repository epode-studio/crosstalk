# Orchestrator apps: third-party tools that run or manage many coding-agent sessions (as of 2026-12-13)

Method note: GitHub star counts and last-push dates were read live from the GitHub API (`gh api repos/<owner>/<repo>`) on 2026-12-13 and are cited to the repo URL. Much of the funding, pricing and dating comes from third-party aggregators and is marked as such. Local-machine findings come from read-only commands run on this Mac on 2026-12-13.

## What each tool is: function, multi-machine/team scope, UI weight, agents, pricing, traction

### Takeaway
The field splits into (a) single-person, single-Mac worktree runners with a desktop UI (Conductor, Paradev/Superset, emdash, Agentastic, Crystal/Nimbalyst, Sculptor, opcode), (b) terminal-native single-machine managers (Claude Squad, ccmanager, uzi, cmux, Claude Code's own `claude agents`), (c) phone/remote-control apps (Happy, Omnara's original form), and (d) cloud or "multiplayer" platforms that came up in the second half of 2026 (Conductor Cloud, now shut, plus Superconductor, Cursor Projects, Nimbalyst Teams, cmux Team, Omnara's managed-agent platform, elvex Collab). There was heavy churn in 2026: Conductor was acquired by Meta, Terragon shut down, Vibe Kanban is sunsetting, Superset was renamed Paradev, Crystal was renamed Nimbalyst, and Omnara pivoted.

### Cited Findings

**Conductor (Melty Labs): Mac app; acquired by Meta**
- A Mac app that runs several coding agents in parallel, each in its own git worktree. Agents: Claude Code, Codex, Cursor, OpenCode, Muse Code, Antigravity — [dev.to (elvex) comparison, checked 2026-12-10](https://dev.to/koansak/best-shared-workspaces-for-claude-code-and-codex-teams-2026-16cg)
- $22M Series A led by Spark and Matrix (seed from Matrix and YC) — [Conductor blog](https://www.conductor.build/blog/series-a). Dated March 30, 2026 per search summary; date not independently verified.
- Conductor Cloud (cloud workspaces that teammates join together) launched July 30, 2026 — [baeseokjae blog](https://baeseokjae.github.io/posts/multiplayer-agents-2026/) (secondary source)
- Meta acquired Conductor, reported 2026-11-04. The team joins Meta Superintelligence Labs. Conductor Cloud went read-only Nov 13 and shut down Nov 20, 2026. Local Conductor gets models and critical fixes until early 2027 — [TechCrunch](https://techcrunch.com/2026/11/04/meta-acquires-ai-coding-startup-conductor/); [shattered.io](https://shattered.io/meta-acquires-conductor-ai-coding-agents-cloud-shutdown-nov-20-2026/)
- Pricing: most sources say the app is free and you bring your own provider plan. One directory lists Pro $50/mo and Teams $60/user, which I could not verify — [ToolDirectory](https://tooldirectory.ai/tools/conductor); [morphllm](https://www.morphllm.com/conductor-ai-coding)
- Status: local app in wind-down mode. Its team/cloud layer is dead.

**Chorus (Melty Labs)**
- An AI chat app for Mac from the same company as Conductor. It is not an agent orchestrator. ★772, last push 2026-11-24 — [github.com/meltylabs/chorus](https://github.com/meltylabs/chorus)

**Superset, renamed Paradev (Superset Inc., YC P26)**
- An open-source desktop app (macOS, experimental Linux, no Windows) that runs Claude Code, Codex, OpenCode and any CLI agent in parallel, each in its own worktree and branch. It has a diff viewer, in-app browser, CLI and MCP server — [superset.sh](https://www.superset.sh/); [README](https://raw.githubusercontent.com/superset-sh/superset/main/README.md)
- Renamed Paradev on 2026-10-26 with an $11.5M seed led by USV. Code went from ELv2 to MIT on 2026-11-04. The CLI is still `superset` — [thebridge.jp](https://thebridge.jp/2026/10/paradev-superset-yc-parallel-coding-agents-seed-funding); [gappsy](https://www.gappsy.com/tools/paradev-formerly-superset/) (secondary)
- `superset-sh/superset` now redirects to `ParadevAI/Paradev`: ★17,393, pushed 2026-12-13. Its description reads "open-source Codex App and Conductor alternative" — [github.com/ParadevAI/Paradev](https://github.com/ParadevAI/Paradev)
- Launch HN "Superset (YC P26) – IDE for the agents era" — [HN](https://hn.svelte.dev/item/48236770). Earlier Show HN "Terminal to run 10 parallel coding agents" — [HN](https://hn.svelte.dev/item/46368739)
- Mobile app announced on the site ("Superset Mobile is here") — [superset.sh](https://www.superset.sh/)
- Scope: single person, local. Mobile and remote are a viewer onto your own machine (inference from the site copy).

**Crystal, now Nimbalyst (Stravu)**
- The Crystal repo now reads "(Crystal is now Nimbalyst)", ★3,133, last push 2026-02-26 (effectively frozen) — [github.com/stravu/crystal](https://github.com/stravu/crystal)
- Nimbalyst: ★2,180, pushed 2026-12-13, MIT. A "visual workspace" for Claude Code, Codex and OpenCode, with desktop apps for macOS, Windows and Linux plus iOS. It runs parallel sessions in worktrees on a kanban board, has visual editors (markdown, mockups, Excalidraw, spreadsheets) and diff review — [github.com/nimbalyst/nimbalyst](https://github.com/nimbalyst/nimbalyst); [nimbalyst.com](https://nimbalyst.com)
- **Team feature**: teammates and their local agents co-edit shared docs, trackers and diagrams in real time, with team chat in the workspace. Agents stay on each person's machine. Individuals pay $0. Teams (beta) is listed at $20/user/mo, "free during Beta" — [nimbalyst.com](https://nimbalyst.com); [dev.to comparison](https://dev.to/koansak/best-shared-workspaces-for-claude-code-and-codex-teams-2026-16cg)
- **This is the closest conceptual competitor to crosstalk** (local agents per person plus a shared team layer), but it is a heavy desktop GUI, not in-terminal.

**Sculptor (Imbue)**
- Runs parallel Claude Code agents in containers. ★290, pushed 2026-12-13 ("Build product with grounded, parallel coding agents") — [github.com/imbue-ai/sculptor](https://github.com/imbue-ai/sculptor)
- Free during beta, bring your own Anthropic key, no public rate card. The latest dated changelog entries found were from Oct 2025 — [docs.imbue.com changelog](https://docs.imbue.com/additional-resources/changelog); [devtune pricing](https://devtune.ai/verticals/coding-agent-orchestration/sculptor/pricing) (aggregator)
- Small traction. Single person, desktop app.

**Vibe Kanban (Bloop AI): sunsetting**
- A kanban board plus per-task workspaces (branch, terminal, dev server), diff review and a preview browser. Supports 10+ agents (Claude Code, Codex, Gemini CLI, Copilot, Amp, Cursor, OpenCode, Droid, CCR, Qwen). The README opens "Vibe Kanban is sunsetting". A self-hostable "Vibe Kanban Cloud" and relay/tunnel mode exist. ★28,990, pushed 2026-12-05 — [github.com/BloopAI/vibe-kanban](https://github.com/BloopAI/vibe-kanban)
- One source says the company shut down in April 2026, the project is "open source and community maintained", and team features were removed — [dev.to comparison](https://dev.to/koansak/best-shared-workspaces-for-claude-code-and-codex-teams-2026-16cg) (date unverified against a primary source)

**Terragon (Terragon Labs): dead**
- A cloud background-agent orchestrator (Claude Code, Codex, Amp, Gemini in the cloud). The repo is "an open-source snapshot of Terragon at the time of shutdown" (notice dated 2026-01-16). ★266, last push 2026-02-10 — [github.com/terragon-labs/terragon-oss](https://github.com/terragon-labs/terragon-oss); [README](https://raw.githubusercontent.com/terragon-labs/terragon-oss/main/README.md)

**emdash (General Action, YC W26)**
- An open-source "Agentic Development Environment" desktop app for running many coding agents in parallel. The repo is now titled "Emdash Classic" (a successor product is implied but unconfirmed). ★6,371, pushed 2026-12-13 — [github.com/generalaction/emdash](https://github.com/generalaction/emdash); [YC](https://www.ycombinator.com/companies/emdash)
- Funding is the standard YC amount: $125K per [PitchBook](https://pitchbook.com/profiles/company/1257774-13), $500K per [everydev](https://www.everydev.ai/developers/general-action) (conflicting). The team is 2 people — [YC](https://www.ycombinator.com/companies/emdash)

**cmux (Manaflow, YC)**
- An open-source Ghostty-based macOS terminal with vertical tabs, notifications, an in-app browser and a socket API for agents. ★29,170, pushed 2026-12-13 — [github.com/manaflow-ai/cmux](https://github.com/manaflow-ai/cmux); [YC launch](https://www.ycombinator.com/launches/PbB-cmux-the-open-source-terminal-built-for-coding-agents)
- Pricing: Free (local terminal), Plus $15, Pro $50 (cloud VMs, iOS app), Max $200, **Team $60/user/mo** (pooled cloud VMs, central billing), Enterprise (self-hosted, SSO, audit logs). The iOS app pairs with your Mac over the cmux network or Tailscale — [cmux.com/pricing](https://cmux.com/pricing)
- "Team" here means shared billing and VM pools, not agents coordinating across people (inference from the pricing page).

**Claude Squad (smtg-ai)**
- A TUI over tmux plus worktrees for Claude Code, Codex, OpenCode and Amp. ★8,971, pushed 2026-11-13. Free and open source. Single machine — [github.com/smtg-ai/claude-squad](https://github.com/smtg-ai/claude-squad)

**uzi (devflowinc): abandoned**
- A CLI that runs many agents in parallel worktrees. ★582, **last push 2025-06-04** (18 months idle) — [github.com/devflowinc/uzi](https://github.com/devflowinc/uzi)

**ccmanager (kbwo)**
- A TUI session manager for Claude Code, Gemini CLI, Codex CLI, Cursor Agent, Copilot CLI and Cline CLI. ★1,287, pushed 2026-12-03. Single machine — [github.com/kbwo/ccmanager](https://github.com/kbwo/ccmanager)

**Omnara: pivoted**
- Now "The open-source managed agent platform", a self-hostable alternative to Claude Managed Agents and the OpenAI Agents API. It has orgs, roles and shared secrets. One agent can use several machines through outbound daemons. Sandboxes from 13 providers. Apache-2.0. No platform fee on Omnara Cloud, pay-as-you-go for models and sandboxes. ★3,492, pushed 2026-12-13 — [github.com/omnara-ai/omnara](https://github.com/omnara-ai/omnara)
- It no longer positions itself as a Claude Code session dashboard (inference: the README lists models, not CLI agents).

**Happy (happy.engineering, slopus)**
- MIT. "Orchestrate Claude, Codex and Grok in one app": phone, web and desktop clients over your existing CLI sessions, end-to-end encrypted, reusing your existing subscriptions. Now "natively multiplayer": you can invite a colleague into a session and either person can steer it. ★25,068, pushed 2026-12-13 — [github.com/slopus/happy](https://github.com/slopus/happy)
- **Multi-machine and (session-level) multi-person**: the most direct overlap with crosstalk's "teammates" angle, but it works by sharing one session, not by coordinating separate people's sessions, and it requires its own app.

**Claudia, now opcode (winfunc / Asterisk)**
- A GUI desktop app for Claude Code: custom agents, interactive session management, usage tracking. `getAsterisk/claudia` resolves to `winfunc/opcode`. ★22,498, last push 2026-11-06 — [github.com/winfunc/opcode](https://github.com/winfunc/opcode). Single machine, Claude Code only.

**Agentastic.dev**
- A native macOS "terminal-first IDE" with Ghostty integration that runs 30+ agents in worktrees or Docker. Supports Claude Code, Codex, Gemini, Droid, Amp, OpenCode and **Hermes Agent**. Free, no sign-up. Launched about 2026-01-31 — [rywalker research](https://rywalker.com/research/agentastic); [peerpush](https://peerpush.com/p/agentasticdev); [HN reader of agentastic.dev](https://hn.jakechampion.name/reader/https://www.agentastic.dev/index). Single machine. I found no GitHub repo or traction numbers.

**Hermes / hermes-agent (Nous Research)**
- Not a coding-agent orchestrator. It is a general "self-improving" personal agent ("The agent that grows with you"), MIT, released Feb 2026. ★271,544, pushed 2026-12-13 (one of the fastest-growing repos of 2026) — [github.com/NousResearch/hermes-agent](https://github.com/NousResearch/hermes-agent); [hashnode: 105K stars in 7 weeks](https://hashnode.com/posts/hermes-agent-v0110-deep-dive-the-open-source-ai-agent-that-hit-105k-stars-in-7-weeks/69eeafeca924ccdc3652c5d6)
- Hermes Desktop (Electron/React plus a Python backend, macOS/Windows/Linux) launched as a public preview in June 2026. It shares `~/.hermes` with the CLI — [Decrypt](https://decrypt.co/369952/hermes-ai-agent-official-app-terminal); [Hermes Desktop](https://hermes-agent.nousresearch.com/desktop); [Ollama docs](https://docs.ollama.com/integrations/hermes-desktop)
- It has a messaging "gateway" (channels) and, per the local install, a kanban store (see the local-Mac section). Agentastic lists it as one of the agents it can run — [HN reader of agentastic.dev](https://hn.jakechampion.name/reader/https://www.agentastic.dev/index)

**"Tower"-like tools (menu-bar, notch and dashboards)**
- Crew Tower: a native macOS app that puts running agents (Claude Code, Codex, Cursor, Gemini CLI, Qwen, opencode) in the MacBook notch to approve, deny or answer prompts. Local only — [alternativeto](https://alternativeto.net/software/crew-tower/about/)
- Agent Tower (agent-tower/core): about 90 stars, a single interface for Claude Code, Codex and Gemini CLI tasks and terminals — [vibed-lab listing](https://vibed-lab-agents.pages.dev/agent/agent-tower-core)
- Codeman: runs CLIs in persistent tmux and streams them to a browser dashboard — [github.com/Ark0N/Codeman](https://github.com/Ark0N/Codeman). Agent Cockpit: a local-first MIT dashboard — [Product Hunt](https://www.producthunt.com/products/agent-cockpit)

**First-party moves that compress the category**
- **Claude Code agent view** (`claude agents`, launched 2026-05-11, v2.1.139+): one terminal screen that dispatches, monitors, peeks into and replies to background sessions. **Local machine only.** For cloud, Anthropic points to Claude "Projects" — [code.claude.com/docs/en/agent-view](https://code.claude.com/docs/en/agent-view); [claude.com blog](https://claude.com/blog/agent-view-in-claude-code)
- Claude Code agent teams: built-in multi-instance coordination with shared tasks and messaging, inside one person's session, experimental and off by default — [dev.to comparison](https://dev.to/koansak/best-shared-workspaces-for-claude-code-and-codex-teams-2026-16cg)
- Cursor Projects (multiplayer beta, 2026-11-10): a shared task board, handoffs to a teammate's agent and coordination between teammates' agents. Cursor agents only, paid plans — [baeseokjae blog](https://baeseokjae.github.io/posts/multiplayer-agents-2026/); [orgsignals](https://orgsignals.com/blog/best-multiplayer-ai-workspaces-software-teams) (secondary)
- GitHub Agent HQ: assign issues to Claude or Codex agents in Actions. Cloud agent sessions are shared with repo-access users by default — [dev.to comparison](https://dev.to/koansak/best-shared-workspaces-for-claude-code-and-codex-teams-2026-16cg); [baeseokjae](https://baeseokjae.github.io/posts/multiplayer-agents-2026/)
- OpenAI shipped a macOS Codex app for agentic development (parallel threads) — [Techzine](https://www.techzine.eu/news/devops/138474/openai-launches-macos-app-for-agentic-software-development)

**Newer 2026 team and multiplayer entrants (mostly secondary sources)**
- **elvex Collab**: a remote MCP server (`api.elvex.ai/mcp`) that connects each person's own agents (Claude Code, Codex, Cursor, ChatGPT) into one shared thread for plans, to-dos, handoffs and questions. Nothing to install. **Functionally the nearest analogue to crosstalk** (cross-person, agent-native, no separate app), but it is hosted SaaS, not E2E encrypted per anything found — [dev.to article by elvex](https://dev.to/koansak/best-shared-workspaces-for-claude-code-and-codex-teams-2026-16cg) (vendor-authored)
- **Superconductor**: a "multiplayer AI workspace for teams and coding agents" with cloud sandboxes, Mac/Linux/iOS apps and Slack/Linear/GitHub. Free up to 4 members, Pro from $100/mo — same source
- **Orchestrator.inc** (formerly Agent Orchestrator): Apache-2.0 desktop app plus cloud, 38 agents. Free, $20, $40 and Enterprise. Cloud and multiplayer reportedly available 2026-12-10 — same source; [baeseokjae](https://baeseokjae.github.io/posts/multiplayer-agents-2026/)
- **LobeHub**: a task board over Claude Code and Codex, with agents on a desktop, another connected computer, or a cloud sandbox — [dev.to comparison](https://dev.to/koansak/best-shared-workspaces-for-claude-code-and-codex-teams-2026-16cg)
- **Spaces**: MIT, free, runs agents across *your own* machines (single person, multi-machine) — same source
- **Replicas**: cloud VMs per agent that return PRs. $50/$200+/mo — same source
- Coshell (several people prompt one agent, attributed by name), Zed "Delta" (private beta, Aug 2026), Open Session (self-hosted multiplayer control room), Amp Spaces, Carta Evergreen — [baeseokjae](https://baeseokjae.github.io/posts/multiplayer-agents-2026/); [everydev Open Session](https://www.everydev.ai/tools/open-session) (secondary, unverified)
- Other single-machine desktop runners in the listings: Orca, 1Code (Mac and web), Vibespace, Maestri — [feedbagel](https://feedbagel.com/post/orca-open-source-desktop-app-for-parallel-ai-agent-development); [alternativeto parallel-agents tag](https://alternativeto.net/browse/all/?tag=parallel-agents)

### Inferences
- The "parallel worktrees in a desktop app" niche is commoditized: about 10 free or open-source clones, plus first-party equivalents from Anthropic (agent view), OpenAI (Codex app) and Cursor. Money and exits went to the few that added a cloud or team layer (Conductor to Meta; Paradev $11.5M), and several pure-local players died or froze (Terragon, Vibe Kanban, uzi, Crystal renamed).
- The cross-person layer is where 2026 entrants are heading (Nimbalyst Teams, Happy multiplayer, Cursor Projects, Superconductor, elvex Collab, cmux Team). Almost all of them demand a GUI, a cloud sandbox or a hosted SaaS. I found none that coordinates *separate people's existing local terminal sessions* end-to-end encrypted with no added app, which is crosstalk's stated position. elvex Collab (MCP, no install) is the closest and should be studied directly.
- Meta's acquisition of Conductor, followed by the shutdown of its cloud, is a cautionary data point for users: team layers that live in a vendor's cloud can vanish within 2 weeks.

### Gaps
- No primary page fetched for Agentastic, Superconductor, elvex pricing, Coshell or Zed Delta. Claims about them rest on aggregators or a vendor-authored comparison (elvex).
- Vibe Kanban's shutdown date (April 2026) comes from one secondary source. The README confirms only "sunsetting".
- No user counts found for any tool. Stars are the only traction proxy apart from funding.
- Conductor's Series A date and paid tiers are not verified against a primary source. The acquisition price is undisclosed.
- Could not identify a single canonical product named "Tower". Listed the near matches.
- emdash "Classic" implies a successor product. I did not find what it is.

## Which are single-person-single-machine vs team or multi-machine?

### Takeaway
Most tools are one person on one Mac. Multi-machine usually means "my phone or cloud VM views my own sessions" (Happy, cmux, Paradev mobile, Nimbalyst iOS, Spaces). Genuine multi-person coordination exists only in Nimbalyst Teams (shared docs plus chat), Happy (shared sessions), cloud-hosted products (Superconductor, Cursor Projects, Orchestrator.inc cloud, Omnara orgs, cmux Team billing; Conductor Cloud, now dead) and elvex Collab (MCP thread).

### Cited Findings
- Single person, single machine: Claude Squad, ccmanager, uzi (dead), opcode, Sculptor, emdash, Agentastic, Crew Tower, Claude Code agent view ("runs sessions on your local machine only") — sources above; [agent view docs](https://code.claude.com/docs/en/agent-view)
- Single person, multi-machine/device: Happy (phone/web/desktop, E2E), cmux (iOS pairs with your Mac; cloud VMs), Paradev (mobile app), Nimbalyst (iOS), Spaces (your own machines), Vibe Kanban (self-host and tunnel) — [Happy](https://github.com/slopus/happy); [cmux pricing](https://cmux.com/pricing); [superset.sh](https://www.superset.sh/); [nimbalyst.com](https://nimbalyst.com); [dev.to comparison](https://dev.to/koansak/best-shared-workspaces-for-claude-code-and-codex-teams-2026-16cg); [vibe-kanban](https://github.com/BloopAI/vibe-kanban)
- Team / multi-person: Nimbalyst Teams (beta), Happy multiplayer sessions, Omnara orgs and roles, cmux Team (billing and VM pool), Superconductor, Cursor Projects, Orchestrator.inc cloud, LobeHub, elvex Collab, GitHub Agent HQ; Conductor Cloud (dead 2026-11-20) — sources above

### Inferences
- "Team" in most of these products means shared cloud infrastructure or shared documents, not one person's agent asking another person's agent a question. Happy and elvex come closest to agent-to-agent or agent-to-person messaging.

### Gaps
- Did not verify whether Happy's multiplayer session sharing stays E2E encrypted for the invited party.

## Which of these are installed on this Mac (read-only check, 2026-12-13)

### Takeaway
Two of the researched tools are present: **Hermes (Nous Research)**, installed and **actively running** (gateway process up since Dec 11), and **Superset (now Paradev)**, installed earlier and dormant since late September 2026. No other orchestrator from the list is installed. Adjacent agent tools present: Cursor, Devin, Factory, the Codex CLI and the Claude desktop app.

### Cited Findings (local observations; commands: `ls /Applications`, `ls ~/Library/Application Support`, `ls -a ~`, `brew list`, `npm ls -g`, `ps`)
- `/Applications/Hermes.app`: bundle id `com.nousresearch.hermes.setup`, version 0.0.1 (the installer/setup shell), dated 2026-06-06. `~/.local/bin/hermes` and `~/.local/bin/hermes-agent` were created 2026-09-08. `~/.hermes/` was last modified 2026-12-13 and contains config.yaml, a gateway socket and pid, cron, memories, `kanban.db` (created 2026-09-08 and not modified since, so effectively unused), and a bundled `hermes-agent` venv and node.
- Running processes: `hermes_cli.main gateway run --external-supervisor` (PID 82947, started 2026-12-11 12:32). Separately, a node process started 2026-12-11 18:05 uses Hermes' bundled node (`~/.hermes/node/bin/node`) to run tsx inside `~/Documents/GitHub/palpable-cm`.
- Superset: `~/Library/Application Support/Superset` (Electron profile, last modified 2026-09-23) and `~/.superset/` (bin, hooks, host, `daemon.log` last written 2026-09-29, `auth-token.enc`). There is **no app bundle in /Applications**, so the app was probably removed while its daemon, hooks and data stayed behind (inference). Superset installs agent hooks, so stale hooks may still be wired into agent configs; worth checking (inference).
- Other agent tooling (not orchestrators): `~/.codex` and global npm `@openai/codex@0.162.1`; `~/.cursor` plus Cursor app support; `~/.devin` and `~/.devin-shared` (last modified 2026-08-14); `~/.factory` (2026-03-31). Also `~/.claude-sneakpeek`.
- Not found anywhere: Conductor, Crystal/Nimbalyst, Sculptor, Vibe Kanban, Terragon, emdash, cmux, Claude Squad, uzi, ccmanager, Omnara, Happy, opcode/Claudia, Agentastic, Chorus. `brew list` matched none of them.

### Inferences
- Hermes is a general personal agent with messaging gateways, not a coding orchestrator, but its gateway, channels and kanban make it an adjacent "agent that talks to you through channels" product. It is live on this Mac, so it should be checked for overlap or interference with crosstalk notices.

### Gaps
- Did not inspect Hermes config contents (to avoid secrets), so which channels the gateway serves is unknown.
- Did not check `~/.claude/settings.json` for leftover Superset hooks.
