// crosstalk's mod: its $.state contract. Everything here is display state,
// rebuilt from the daemon after a restart; what was answered, handed over or
// muted is kept by crosstalk itself (src/uistate.ts), never here.

/** An attachment on a message, drawn as a chip: a label and a size. */
export type Chip = { kind: string; label: string; bytes?: number }

/** One thing waiting on the person, as `crosstalk ui watch` reports it. */
export type Item = {
  id: string
  kind: 'restore' | 'message' | 'ask' | 'route' | 'gather' | 'team' | 'cleanup' | 'thread' | 'ship' | 'rule' | 'connect' | 'conflict' | 'invite' | 'doctor' | 'disk' | 'install' | 'attention' | 'steer' | 'session' | 'share' | 'env'
  sessionId: string
  state: 'pending' | 'answered' | 'handed' | 'muted' | 'later'
  createdAt: number
  updatedAt: number
  raisedAt?: number
  from?: string
  thread?: string
  text?: string
  chips?: Chip[]
  question?: string
  options?: string[]
  count?: number
  names?: string[]
  ts?: number
  /** A message about this session's own thread: handed to the agent without a picker. */
  auto?: boolean
}

/** A row the mod placed in the transcript for the person alone. */
export type Receipt = { id: string; text: string }

/** One feature in the pane: its risk, and where its flag stands. */
export type PaneFeature = { name: string; risk: string; flag?: string; stage?: string; state?: string }

/** A thread, as its pane draws it (src/ui-extra/pure.ts PaneModel). Never model context. */
export type Pane = {
  thread: string
  status: string
  /** Every agent, for "show me all my agents" and the main session's pane (src/ui-extra/agents.ts). */
  agents?: { name: string; thread?: string; state: 'working' | 'waiting' | 'idle'; forYou?: number; idleMin?: number; background?: boolean; here?: boolean; asks?: string; cost?: string; sessionId?: string }[]
  /** With the agents: every pull request, and what just happened. */
  prs?: Running[]
  events?: { text: string; at: number }[]
  /** The Tasks view's rows (src/ui-extra/pure.ts PaneTask). */
  tasks?: { key: string; status: 'progress' | 'todo' | 'idle' | 'done'; title: string; line?: string; who?: string; thread?: string; threadId?: string; taskId?: string; sessionId?: string; cost?: string; waiting?: boolean; at: number }[]
  /** The Log view's lines. */
  log?: { text: string; at: number; who?: string; thread?: string; kind: 'decision' | 'event' }[]
  /** What waits on the person, most pressing first. */
  inbox?: string[]
  idle?: number
  /** The plan's windows and today's spend; hot at 80%. */
  usage?: { text: string; hot: boolean }
  repo?: string
  recap?: string
  people: string[]
  sessions: number
  waiting: string[]
  /** Notes: the newest decisions, facts and rules, and open tasks. */
  notes?: { kind: 'decision' | 'fact' | 'task' | 'rule'; text: string; who?: string; at?: number; state?: string }[]
  recent: { from: string; text: string; ts?: number }[]
  features: PaneFeature[]
  /** Running (src/threads/running.ts): what the thread runs and where to look; in the main session every thread's. Screenshots are linked, never drawn. */
  running?: Running[]
  /** History: the latest things the thread had and no longer does. */
  history?: { kind: string; label: string; at: number; url?: string }[]
  /** A QR code for the phone (crosstalk_work action "qr"): half-block rows, drawn white on black. */
  qr?: { label: string; caption: string; rows: string[]; at: number; why?: string }
}

/** One thing in a thread's Running (src/ui-extra/pure.ts PaneRunning). */
export type Running = {
  kind: 'server' | 'preview' | 'pr' | 'share' | 'link' | 'screenshot'
  label: string
  url?: string
  raw?: string
  name?: string
  alive: boolean
  owner: string
  thread?: string
  ports?: number[]
  broken?: string
  /** A pull request's checks (src/urls/ci.ts), and how long they usually have left. */
  checks?: 'running' | 'passed' | 'failed' | 'none'
  failed?: string[]
  eta?: string
  draft?: boolean
  queued?: boolean
  state?: string
  title?: string
  with?: string[]
  until?: number
  path?: string
  before?: { file: string; at: number }
  after?: { file: string; at: number }
}

declare module 'claude-code' {
  interface PluginState {
    crosstalk: {
      items: Item[]
      receipts: Receipt[]
      /** The thread the pane shows, as `crosstalk ui pane` last printed it. */
      pane: Pane | null
      /** What the pane could not show, when it could not. */
      paneError: string
      /** The digest's one line at a pause; empty when there is none. */
      digest: string
      /** The inbox row the person opened in main's pane; empty: the first. */
      inboxOpen: string
      /** The thread pane shows everything ("more" pressed), not only what is open and running. */
      paneMore: boolean
      /** Main's panel: Inbox, Tasks or Log ('' follows what needs the person). */
      paneView: '' | 'inbox' | 'tasks' | 'log'
      /** The Tasks view's row opened in place. */
      taskOpen: string
    }
  }
}
