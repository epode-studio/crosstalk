# Crosstalk positioning vs. coding-agent coordination tools (December 2026)

Research date: 2026-12-13. The crosstalk repo was read at commit `0495ead` (v0.2.26, 339 commits, first commit 2026-09-08). Local paths are relative to `/Users/paulnylund/Documents/GitHub/crosstalk/`. Competitor pages were fetched on 2026-12-13. A summarising fetch model returned the page text, so the quotes are as it rendered them. Prior notes in `research_notes/Terminal as agent workspace/competitors.md` (2026-11-01) cover UI and status detection and are not repeated here.

## Q1. What exact headline and subhead does each competitor use, and what visuals do they show?

### Takeaway
No competitor leads with "people". Nearly every hero promises *parallel agents for one developer*: Conductor, Claude Squad and Codex. Happy and Vibe Kanban add a team layer, built around an app with a sidebar or a board. Cursor (now "Grok Build") and Codex put team work in the cloud. Omnara has pivoted away from the category. Anthropic's own first-party features (agent teams, cross-session messaging) now cover one user's sessions, including across that user's machines, but not other people.

### Cited Findings

**crosstalk's own copy (for comparison)**
- README hero: "**The CLI you know and love, now with superpowers for agentic team collaboration.**" Subhead: "Same way of working. Same terminal, same `claude`, same sessions. Except now your agents talk to your team's, the right one hears about the right change, and nothing waits on you that does not need you." — `README.md` lines 9–15
- README visuals: two paired Claude Code screenshots, light and dark. First "You, mid-refactor" asks the agent to tell marie about a rename. Then "Marie, seconds later… does not touch her keyboard" shows her agent receiving it and updating two call sites. — `README.md` lines 25–52, `assets/1-you-*.png`, `assets/2-marie-*.png`
- Website hero: "Every agent, coordinated in Claude Code." Lede: "Your sessions and your team's, on one computer or many, pass messages, hand off work and know who is doing what. All in the terminal you already use." — `website/src/App.jsx` lines 203–205
- Website meta description: "a coordination layer for Claude Code: your sessions and your team's, on any computer, pass messages, hand off work and know who is doing what, without another app beside it." — `website/index.html` line 8
- `package.json` still describes it as "Messaging between two people's Claude Code sessions". That is the original framing, from the first commit on 2026-09-08. — `package.json`; `git log`

**Conductor**
- Hero: "Conductor" / "Run parallel coding agents on your Mac." Supporting copy: "Create parallel Claude Code, Codex, and Cursor agents in isolated workspaces. See at a glance what they're working on, then review and merge their changes." The fetch found no CTA, testimonials, team features or pricing in the page text. Visuals were not captured, possibly because they render with JS. — [conductor.build](https://www.conductor.build/)

**Vibe Kanban**
- Hero: "Your Engineering Bottleneck Has Shifted". Subhead: "Accelerate the human planning and review your coding agents are waiting on." CTA: "Get started" / `$ npx vibe-kanban`. — [vibekanban.com](https://www.vibekanban.com/)
- Proof: "Join over 30,000 active users", "100,000 Pr's created", and quotes from Luke Harries (ElevenLabs): "the biggest increase I've had in productivity since cursor", and Hamel Husain. — [vibekanban.com](https://www.vibekanban.com/)
- Visuals: three hand-linked panels labelled Plan → Prompt → Review (a board, an agent chat, a diff), a row of agent logos, and screenshots of parallel sessions, review and a built-in browser. — [vibekanban.com](https://www.vibekanban.com/)
- Team: a collaborative issue tracker whose statuses update when agents start work and when PRs open or merge, and a worktree launched from any team PR. Status: "sunsetting", continuing as community-maintained open source. — [vibekanban.com](https://www.vibekanban.com/); shutdown announced 2026-04-10 per [vibekanban.com/shutdown](https://vibekanban.com/shutdown) (cited in prior notes)

**Claude Squad**
- README tagline: "Manage multiple AI terminal agents like Claude Code, Codex, OpenCode, and Amp." It describes itself as "a terminal app that manages multiple Claude Code, Codex, Gemini (and other local agents including Aider)". Highlights: background tasks with auto-accept, one terminal window, review before applying, and an isolated git workspace per task. About 9.0k stars. Visuals: a screenshot plus `demo.mp4`. No team or cross-machine features. — [github.com/smtg-ai/claude-squad](https://github.com/smtg-ai/claude-squad)

**MCP Agent Mail**
- Tagline: "It's like gmail for your coding agents!" It describes itself as "A mail-like coordination layer for coding agents, exposed as an HTTP-only FastMCP server." Agents get memorable identities, an inbox and outbox, searchable history (SQLite FTS5) and advisory file-reservation "leases". — [github.com/Dicklesworthstone/mcp_agent_mail](https://github.com/Dicklesworthstone/mcp_agent_mail)
- Proof: about 2.3k stars, a showcase GIF, a screenshots directory, and an unbenchmarked claim of "10–20 'human hours'" per agent hour. — same
- Limits: the Python version is in maintenance mode, superseded by a Rust rewrite. Leases are advisory, with an optional pre-commit guard. Cross-project messaging needs explicit "AgentLink" approval. Age encryption covers exported bundles only, not live data. There is no documented multi-person or multi-machine deployment guide. Fleet automation is in a separate commercial "Companion" app. — same

**Omnara**
- Omnara has pivoted out of the coding-agent-companion space. The hero now reads "The open-source alternative to Claude Managed Agents". Subhead: "Build agents, not infrastructure. One API to deploy and run production-ready agents on any model and any machine." CTAs: "Start building" and "Talk to a founder". — [omnara.com](https://www.omnara.com/)
- Proof: YC backing, a logo row (Capto, 1Digital, KittenML, Modelence, Shor, …) and customer quotes, e.g. Capto: "Omnara saves us from having to build the plumbing to keep agents running in the background". Visuals: an `npx omnara agents launch` terminal snippet, an agent console with channels (Slack, GitHub, schedules, CLI), a crash-and-resume timeline, a dashboard of 60 agents, and a comparison table. Pricing: no platform fee, pay-as-you-go plus a 5% service fee. — [omnara.com](https://www.omnara.com/)

**Happy**
- Hero: "Happy — All-in-one workspace for you, your agents, and your team". The team clause appears in brackets in the page source, so it may be conditional copy. — [happy.engineering](https://happy.engineering/)
- Proof: "Free and open source", 24k GitHub stars, "★★★★★ 4.9, 1,000+ ratings" (App Store), "5.0, 3.2k+ reviews" (Google Play), and the section heading "Use the subscriptions you already pay for". — [happy.engineering](https://happy.engineering/)
- Visuals: a looping desktop and phone video with an iPhone 16 Pro mockup, and usage panels for Claude, Codex and Antigravity accounts. A collaboration sidebar shows teammate avatars, tasks and line counts. There are permission lists by role (Admin only / Developers / Marketing), a phone "Verified" card for a fix, and a "distracted boyfriend" meme at the close. — [happy.engineering](https://happy.engineering/)
- Team: "Teammates' tasks appear in your sidebar when they start", and you can follow or step in from desktop or phone. Programmable permissions by role cover deploys, App Store Connect and production secrets. The landing page states no encryption claim. — [happy.engineering](https://happy.engineering/)

**Claude Code agent teams (first party)**
- Docs title: "Orchestrate teams of Claude Code sessions". Summary: "Coordinate multiple Claude Code instances working together as a team, with shared tasks, inter-agent messaging, and centralized management." Visual: a diagram contrasting subagents with agent teams. — [code.claude.com/docs/en/agent-teams](https://code.claude.com/docs/en/agent-teams)
- Mechanics: a lead plus teammates. The mailbox is JSON files at `~/.claude/teams/{team}/inboxes/{agent}.json`, and the shared task list (pending / in progress / completed, with dependencies) lives under `~/.claude/tasks/`. "Task claiming uses file locking to prevent race conditions." — same
- Limits: it is "experimental and disabled by default" (`CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1`). Other limits: no session resumption for in-process teammates, "one team per session… You can't… share a team across sessions", no nested teams, and a fixed lead. Everything is local files on one machine for one user. — same

**Claude Code cross-session messaging (first party; the closest overlap with crosstalk's messaging)**
- Docs: "Let Claude list and message your other Claude Code sessions on this machine, and reach your sessions on other machines or in the cloud." "When a change in one session breaks what another is building on, Claude can warn that session before you notice." Needs v2.1.224+ and is on by default. — [code.claude.com/docs/en/cross-session-messaging](https://code.claude.com/docs/en/cross-session-messaging)
- Scope is the user's **own** sessions. On the same machine it runs over a per-session Unix socket. To the user's other machines or the cloud, it goes "Through Anthropic servers" via Remote Control, which needs a claude.ai sign-in and does not work with an API key or Bedrock/Vertex/Foundry. The socket is "restricted to your operating-system user… another user's sessions can't deliver to it." — same
- Trust handling: an incoming message "can't approve anything", slash commands don't run, and permission prompts still fire. Inbound can be set to `accept` / `hold` / `refuse`. — same
- Limits: "Plain text only", loop throttling, and long reply chains can be cut off. A cloud session can't reply to a cross-machine message. — same

**Cursor cloud agents (now branded "Grok Build")**
- `cursor.com/docs/cloud-agent` now 308-redirects to `docs.grok.com`. The product is called "Grok Build", while config paths still use `.cursor/`. The page does not explain the brand relationship. — [docs.grok.com/build/agents-window/cloud-agent](https://docs.grok.com/build/agents-window/cloud-agent)
- Cloud agents "run in isolated VMs in the cloud with full development environments". They launch from iOS/web, Desktop, Slack `@Build`, GitHub/Bitbucket comments, Linear, and the API. "Cloud Agents are built to be multiplayer": teammates steer the same agent from Slack, Teams, Jira, Linear and GitHub under a team-owned service account. They are not available on Free or Plus plans. — same
- A search snippet mentions Cursor "multiplayer Projects" letting agents working for different colleagues coordinate. The source (The New Stack) returned 403, so this is **unverified**. — [WebSearch result, thenewstack.io/?p=22843498](https://thenewstack.io/?p=22843498)
- The `cursor.com/agents` landing page needs a login, so no hero copy was captured. — [cursor.com/agents](https://cursor.com/agents)

**Codex (OpenAI)**
- Hero: "Build anything with Codex". Subhead: "Move faster, go further, and bring your biggest ideas to life." CTAs: "Get started", "Get Plus", "Get Pro", "Try ChatGPT Business", "Try on web". — [openai.com/codex](https://openai.com/codex/)
- Claims: it "keeps working after you close your laptop", has a reusable cloud environment per repo, "runs many agents at once", and auto-reviews PRs. Business offers a shared workspace with admin controls. Proof is a "Trusted by top teams" section with quotes from Harvey ("cutting early iteration time by 30–50%"), Sierra ("we ship in a weekend what previously took a quarter"), Ramp, Duolingo and Cisco Meraki. Visuals: gradient feature cards, a parallel-agents desktop, mobile cloud tasks, PR review, and a grid of integration logos. — [openai.com/codex](https://openai.com/codex/)

**New direct entrants (same "people's agents talk to each other" thesis)**
- **Comity**: "coordination for your team's AI coding agents", "A vendor-neutral coordination layer for teams' AI coding agents". The maker's pitch: "AI coding agents got really good, but only alone… Comity is for the other case: different people, different machines, different tools, one team of agents." It uses hooks + MCP with three-command setup. The free plan covers up to 5 devs and 3 repos. It has 1 upvote on Product Hunt and no encryption claim. — [producthunt.com/products/comity-2](https://www.producthunt.com/products/comity-2)
- **Shepherd**: "Stop your coding agents from stepping on each other". A self-hostable layer where agents claim files before editing. — [Product Hunt](https://www.producthunt.com/p/shepherd-9/shepherd-cd73e79b-36fc-4dbb-9c1c-07a63e746a8f) (search snippet only)
- **AgentMash**: agents see what others are changing. A vendor benchmark claims 98.6% of overlapping work was caught vs. 55% without it. — [Product Hunt](https://www.producthunt.com/posts/agentmash) (search snippet only; vendor numbers)
- **CoAgent**: a cross-developer bridge with an 8-character join code, described as "end-to-end encrypted (X25519 key exchange + AES-256-GCM)". This is the same primitives crosstalk uses. — [dev.to](https://dev.to/coagent70846/i-built-a-real-time-bridge-that-lets-two-claude-code-sessions-collaborate-with-each-other-26c8) (search snippet only)
- **claude-relay** (Show HN): same-host only, "no auth and no network calls", built on Claude Code channels. — [HN 48019986](https://news.ycombinator.com/item?id=48019986)
- Others: coflow, a group chat for sessions in one project, and ccshare, a shared live session via a 6-char code. — search results ([dev.to claude-peers](https://dev.to/raxxostudios/claude-peers-making-multiple-claude-code-sessions-work-as-a-team-3279), [ccshare](https://www.producthunt.com/posts/ccshare))

### Inferences
- The category's dominant visual is an app: a sidebar of agents plus a diff/review pane (Conductor, Vibe Kanban, Happy, Codex). crosstalk's visual is two ordinary Claude Code terminals belonging to two different people. That is distinctive and on-message.
- Proof norms split two ways. Big players show customer quotes with a metric (Codex: Harvey 30–50%). Open-source tools show stars and user counts (Happy 24k, Vibe Kanban 30k users, Claude Squad 9k, Agent Mail 2.3k). crosstalk has neither on its landing copy. Its README does offer "Numbers you can check" that it computes locally (`README.md` "Small things that add up").
- Anthropic's cross-session messaging hero sentence ("warn that session before you notice") is almost crosstalk's own "You stop being the messenger" story, but bounded to one person. crosstalk's headline must therefore lead with *other people*, not with *agents talking*.

### Gaps
- Cursor/Grok Build landing hero not captured (login wall); Conductor visuals not captured (text-only fetch).
- "Cursor multiplayer Projects" and the "Anthropic Fellows study" (multi-user agents sharing a resource did worse than one agent serving everyone) appear only in a search snippet; the source article returned 403. Unverified.
- Comity, Shepherd, AgentMash, and CoAgent were seen through Product Hunt or search snippets. Their actual mechanisms and encryption were not verified.

## Q2. What do developers on HN/Reddit/X say they want from multi-agent and team coordination that nobody delivers?

### Takeaway
The public signal is thin, but it is consistent. People want sessions to stop needing a human relay ("half my day was alt-tabbing"). They want warnings about collisions *before* code is written, including semantic collisions that file-locking misses. And they keep asking Anthropic for session-to-session communication. Cross-person demand is mostly voiced by tool makers rather than by users. The Comity launch drew 1 upvote and no comments.

### Cited Findings
- claude-relay author: "Half my day was alt-tabbing between them" and called himself "the slow part of the loop". A commenter replied that consolidating repos via submodules let Claude Code handle it "very well without external tools". — [HN: Show HN Claude Relay](https://news.ycombinator.com/item?id=48019986)
- Open feature requests on Anthropic's repo say each session is "fully isolated with no ability to share context, findings, or coordinate work". — [anthropics/claude-code#24798](https://github.com/anthropics/claude-code/issues/24798), [#21277](https://github.com/anthropics/claude-code/issues/21277) (via search snippet)
- File-claim tools miss semantic conflicts. A Product Hunt maker conceded that if two agents "implement the same contract differently without touching a shared definition, or the contract isn't a name in code at all, the tool doesn't flag it". — search summary of [Product Hunt threads](https://www.producthunt.com/posts/agentmash)
- A commenter quoted in search results: "Sessions agree on intentions, not on files. They still share one working tree. Git branches and worktrees are what keep two sets of edits from colliding." — search summary (source thread not isolated)
- Comity's maker asked the open market "what's the most annoying coordination problem you hit today?" and "Would your team or manager pay for this, and what would they need to see first?" No replies yet. — [Product Hunt Comity](https://www.producthunt.com/products/comity-2)
- From the prior research (Launch HN Superset): users praise 40–50 parallel sessions, native TUIs and remote dev boxes. They complain about Electron weight, login walls, Mac-only builds, $20/month and port juggling. A vocal minority says "iTerm2 tabs / tmux is plenty". — [Launch HN: Superset](https://news.ycombinator.com/item?id=48236770), via `research_notes/Terminal as agent workspace/competitors.md` Q4
- From prior research: cmux exists partly because Claude's notification body is always "Claude is waiting for your input" with no context. — `research_notes/Terminal as agent workspace/competitors.md`

### Inferences
- Unmet needs that line up with crosstalk:
  - (a) Messages that land in the *right* session of the *other person*, not just in "a session".
  - (b) Decisions that persist beyond chat.
  - (c) Pre-merge collision warnings.
  - (d) No new app.
- Demand for team coordination is still mostly latent or maker-voiced. Positioning should show the pain concretely (the rename/rebase story) rather than assume people know they want it.

### Gaps
- No Reddit or X threads were retrieved within the tool budget. Only one HN thread had readable comments, and it had very few. Treat "what developers want" as weakly evidenced.

## Q3. What crosstalk features are verifiably real in the repo versus only planned, and which claims can crosstalk make that no competitor can (and vice versa)?

### Takeaway
The core messaging and trust layer is real and tested. That covers E2E-encrypted messages between different people's agents over a ciphertext-only relay, GitHub-SSH-key trust, four-word CPace joining, thread-scoped routing, task claims, handoffs and notes. Much of the wider surface (shipping with flags, multi-terminal tabs, Mac terminals, real flag providers, real reviewer runs) is implemented but explicitly "not yet checked in real use". The unique, defensible claim is **cross-person, cross-machine, end-to-end-encrypted agent-to-agent messaging that lands in the right session, inside the existing CLI, across 8 agent harnesses, free**. No first-party or app competitor makes that claim.

### Cited Findings: what crosstalk does today (repo evidence)
- **Cross-person messaging:** the `crosstalk_people` tool has actions `tell` (intent `fyi|question|blocking`), `ask` (waits up to timeout), `reply`, `handoff` ("goal, state, what remains", with attached slices such as a diff or file) and `read`. — `src/tools/four.ts` (peopleTool); `src/tools/say.ts` lines 7–54
- **Encryption is real:** each identity has an Ed25519 signing key and an X25519 encryption key (node:crypto). The channel key is X25519 ECDH → HKDF-SHA256 ("crosstalk/channel/v1"), and messages are sealed with AES-256-GCM. — `src/crypto.ts` lines 1–30, 61–82
- **The relay holds no key.** It is a Cloudflare Worker that "routes ciphertext… keeps what it could not deliver, still sealed, until the recipient comes back or a day passes". It sees "sealed frames between two fingerprints, their sizes and timing". — `README.md` (Install → "nothing to pay for"); `docs/security.md` line 356; `worker/`
- **Trust without setup:** collaborators are trusted through the SSH keys they publish on GitHub, and a changed key becomes a question to the user. — `README.md` § People; `src/repotrust/`
- **Four-word join (CPace PAKE)** over ristretto255 (@noble/curves) with an scrypt-stretched generator, so "the words never leave your machine in any form, not even a hash". — `src/pake.ts` lines 1–40; `README.md` § Security
- **Prompt-injection handling:** with the mod, a peer's message "never reaches your model at all until you hand it over". Without the mod it injects only a notice, and the content comes back through a tool call as data. "Permission relay across people is not implemented and never will be." — `README.md` § Security
- **Inbox:** `crosstalk_inbox` has actions route, key, attention, focus/away/back (do-not-disturb), report, stats, open_items and auto_merge. The README describes a Linear-style inbox in the main session's pane with keys 1–4, s (snooze 2h) and e (done). — `src/tools/four.ts`; `README.md` § Things to say; commits `87de9bc`, `7f42886`
- **Task claims:** "a task has to be claimed before it is worked, claiming is announced, and claiming something already claimed" fails, and the call returns false when "someone else got there first". States are open/claimed/done. — `src/tasks.ts` lines 6–27, 65–89
- **Decisions and notes:** `crosstalk_work` `note` has kinds decision|fact|task|rule|recap|question|conflict and ops add|list|confirm|correct|claim|done|accept|decline|remove. — `src/tools/four.ts` (workTool); `src/decisions.ts`, `src/notes.ts`
- **Threads** are stored on `refs/crosstalk/threads` with a Lamport clock and last-writer-wins per item. They are sealed per section to their members and pushed with the user's own git credentials. When someone leaves, the key is rotated. — `README.md` § How it works / § Threads
- **Supported agents:** Claude Code, Codex, Cursor, Antigravity, Qwen Code, Kimi Code, Hermes and Goose. Hook dialects are asserted in `test/e2e.sh` (103 assertions). Each client was "watched by hand, once each" at the time support was added. Other MCP clients get the tools but are "Untested, all of them." — `README.md` § Supported; § Contributing table
- **Cross-machine:** the README says "Two Macs is daily use here, real hardware over real wifi". `test/docker/nat.sh` covers two peers behind separate NATs. Your own machines link through your GitHub account. — `README.md` § Contributing; § Your terminal is the workspace ("Across your machines")
- **Setup:** paste "Install crosstalk from github.com/epode-studio/crosstalk" into an agent (`INSTALL.md` is written for agents to execute), or run `/plugin marketplace add epode-studio/crosstalk` + `/plugin install crosstalk@epode`. "Teammates install nothing": a one-time question writes the plugin into `.claude/settings.json`. "No account, no tier." — `README.md` § Install

### Cited Findings: limits marked "early" or unverified
- "**Early.** It works, and it rests on an undocumented Claude Code socket format that could change in any release… this stops delivering." — `README.md` line 558
- "What is here today" marks threads, Running/History, tidy-up, and the main session/rules/warnings as "first version". — `README.md` § What is here today
- Not checked in real use:
  - per-terminal behaviour on a Mac (except restore in Terminal.app)
  - the session manager on a Mac (tested only in tmux on Linux with a stub claude)
  - "Between two people on two machines: threads, repo trust, rules, warnings and shipping questions… were tested with two identities on one machine"
  - real Unleash/LaunchDarkly/PostHog/GrowthBook/Statsig (mocks only)
  - real reviewer runs (stubs)
  - real dev-server HMR through the proxy
  - QR scanning on a real phone
  - sharing between two machines via the hosted relay

  — `docs/design/next-generation.md` lines 765–800; `docs/shipping.md` lines 575–585
- Known network limits: a firewall can block a self-hosted relay. A sleeping laptop takes about 90 s to be noticed and reconnected. "No MCP client is tested." — `README.md` § Contributing
- **Doc drift:**
  - README § How it works says "Eight MCP tools… `thread`, `say`, `work`, `look`, `ship`, `people`, `answer`, `doctor`". `docs/tools.md` (generated) and `src/tools/four.ts` say there are now **4 tools / 75 actions** (sessions, work, inbox, people), with the old eight still resolved by name.
  - The palpable monorepo's CLAUDE.md still names `crosstalk_handoff` / `crosstalk_task_claim`. These are now `crosstalk_people action:handoff` and `crosstalk_work note op:claim`.

  — `README.md`; `docs/tools.md` line 12; `src/tools/four.ts` lines 1–5, 73–75

### Cited Findings: competitor capabilities crosstalk cannot match
- Hosted cloud VMs that run while the laptop is closed and are steerable from Slack, Linear, GitHub or a phone. — [Grok Build/Cursor docs](https://docs.grok.com/build/agents-window/cloud-agent); [Codex](https://openai.com/codex/)
- Native mobile apps with large public ratings (Happy: 4.9 on iOS with 1,000+ ratings, 5.0 on Android with 3.2k+). crosstalk only pushes "a line saying a question is waiting" to the phone, and its own QR feature is unscanned. — [happy.engineering](https://happy.engineering/); `README.md` § Your terminal is the workspace; `docs/design/next-generation.md` line 788
- Role-based permissions and admin controls for teams (Happy's programmable permissions, Codex Business, Cursor team service accounts). crosstalk has one trust level ("verified, the only level there is"). — [happy.engineering](https://happy.engineering/); `README.md` § People
- GUI diff review and kanban boards (Conductor, Vibe Kanban). crosstalk's board is a browser page ("Show me the board"), and its philosophy is "You stop reading code". — [conductor.build](https://www.conductor.build/); [vibekanban.com](https://www.vibekanban.com/); `README.md`
- Social proof: Codex customer quotes with metrics, Happy 24k stars, Vibe Kanban 30k users. — sources above
- First-party zero-install, on by default (Anthropic cross-session messaging, v2.1.224+), including across the user's own machines via Remote Control. — [Claude Code docs](https://code.claude.com/docs/en/cross-session-messaging)

### Inferences: claims only crosstalk can make (as of these sources)
1. **"Your agent talks to your teammate's agent, and it lands in the session working on the same thing."** Anthropic's messaging is limited to one OS user's own sessions ([docs](https://code.claude.com/docs/en/cross-session-messaging)). Agent teams are one session on one machine ([docs](https://code.claude.com/docs/en/agent-teams)). Happy and Vibe Kanban share *task visibility*, not agent-to-agent messages. Comity claims the same thesis but shows no encryption or thread routing and has no traction.
2. **"End to end encrypted; the relay holds no key."** Anthropic routes cross-machine messages "through Anthropic servers" in its own format. Agent Mail encrypts exports only. Happy's landing page states no encryption. CoAgent claims the same primitives, so this is not exclusive among hobby tools.
3. **"No new app, no account, nothing to pay for, teammates install nothing."** Conductor is a Mac app, Happy an app with stores, Vibe Kanban a board, Codex and Cursor paid tiers. Claude Squad is terminal-native but single-user.
4. **"Trust comes from the GitHub keys you already use for git"**, plus a PAKE four-word join for outsiders. No competitor page mentions identity at this level.
5. **"Works in 8 agent harnesses"** (Claude Code, Codex, Cursor CLI, Antigravity, Qwen, Kimi, Hermes, Goose) between *different people*. Cross-vendor reach exists elsewhere only for running agents (Conductor, Squad), not for messaging across people.
6. **"Peer messages never reach your model until you hand them over"** (with the mod). Anthropic's messaging delivers to Claude by default with `accept`/`hold` controls. Its framing still treats the peer as you, which is crosstalk's stated reason for the mod.
7. **Decisions persist with the code** (a sealed git ref) and are readable by a fresh agent or another person's agent. Agent teams' task lists are local files deleted with the team config.

Claims crosstalk should not make yet:
- "Tested between two people on two machines" for threads, rules and shipping (only single-machine simulation).
- Any team-scale numbers or customer proof.
- "Works with any MCP client" beyond "untested".
- Reliability against Claude Code updates (the "Early" caveat on the undocumented socket format).

### Gaps
- Competitor encryption and identity claims beyond the landing pages (e.g. Happy's app-level encryption, which is known historically but not on the current page) were not verified.
- Adoption numbers for crosstalk itself (stars, users) were not checked; the repo shows none in the README.
- Whether Anthropic plans cross-*person* messaging is unknown. Nothing in the fetched docs suggests it, and the socket is explicitly OS-user scoped.
