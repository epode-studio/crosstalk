// crosstalk's mod: everything crosstalk shows a person, as Claude Code's own UI,
// kept out of the model until the person hands something over.
//
//   a message      a card in the band above the prompt, then the picker:
//                  Hand to agent / Reply / Open thread / More…, and More… opens
//                  a second picker, Mute / Later ($.ui.ask takes four options)
//   a question     a peer's crosstalk ask: Answer / Hand to agent / Open thread / More…
//   the pane       a thread beside the chat: status, people, what is waiting,
//                  then its Notes, Features, Running (servers, previews, PRs,
//                  what is shown to people, links, screenshots) and History,
//                  and recent messages. By itself in the main session (drawn
//                  from 144 columns), and when asked: Open thread, or the
//                  agent's crosstalk_work action "pane". Live. Drawn by draw.tsx.
//   invite         the words for someone joining with words, or for linking a
//                  machine, from crosstalk_people action "room" / "link": shown here, never to the model
//   doctor         something broken, noticed at SessionStart, with the fix
//   digest         at a pause (a turn ends, nothing runs; at most every two
//                  hours), one line in the band of what happened in the threads
//   @ shortcuts    optional, never needed: `@<thread> <text>` answers what that
//                  thread is waiting on, `@<person> <text>` replies, `@main`,
//                  `@main off`, `@restore [no|windows]`; taken before they are a prompt
//   a route        "which session gets ben's message?": the sessions, and Hold it
//   restore        "Restore 6 sessions?": Restore / Not now
//   gather         "4 Claude sessions started before crosstalk. Bring them in?":
//                  Bring them in / Not now, and a toast once they are in
//   cleanup        "2 agent worktrees are done with. Remove them?":
//                  Remove them / Not now
//   thread         "which thread is api part of?": the threads, New thread, No thread
//   thread note    "auth and auth-ui combined…": a toast
//   rule           "You answered … twice. Always do this?": Always do this / Not now
//   connect        "Connect with your team in <repo>?": Connect / Not in this repo
//   conflict       "auth and billing cannot agree who changes parse()": the threads
//   attention      "api's context is 91% spent. Start fresh from auth?", "auth has
//                  been stuck for 2 hours. Add a second agent?", "bg-1 (in the
//                  background) wants to use Bash: …": its options (src/attention)
//   push           away from the keyboard: Claude Code's own PushNotification, a
//                  sealed line with no question text in it
//   context        after each turn, how much of the window is spent, to
//                  `crosstalk attn context` (a fresh session instead of compacting)
//   main           the status line of a main session counts every session
//   own thread     a message about this session's own thread is handed to the
//                  agent by itself (as data), when the prompt is empty and idle
//   status line    ◢ <threads or repo> · auth.localhost:1355 · <n> for you: where
//                  the thread's one server is, or how many things run
//                  (src/threads/running.ts), from the watch; pure.ts statusLine
//   running        the pane's Running by kind, clickable, alive or dead
//                  (docs/urls.md); in the main session every thread's.
//                  Screenshots are before / after file links (OSC 8): a mod
//                  cannot draw an image; a server that broke is marked
//   tab status     working / waiting on you / done on this session's own tab,
//                  through `crosstalk term status` (src/terminal/status.ts)
//
// The mod keeps nothing that matters. What is waiting, and what became of it,
// is crosstalk's (src/uistate.ts, through `crosstalk ui …`), so after a
// restart or --resume nothing comes back twice. The rules it keeps come from
// spike/mod/README.md:
//
// - answers never go through a slash command (its line lands in prompt history)
// - $.ui.log never carries message or question text (it lands in the transcript)
// - a picker comes up only with the prompt empty and no turn running, once by
//   itself; raised before or put off, it waits for a turn of the person's to end
// - a picker's header is 12 characters at most
// - the status line and toasts are plain text
// - cards carry no keys: the band's keys need ctrl+x tab first, so the picker acts
//
// Without the mod (claude -p, the SDK, an older Claude Code, mods turned off)
// nothing here runs, the daemon hears no poll, and every one of these falls back
// to what the classic hooks always did: the restore question as a
// systemMessage, a notice in the transcript, "restore them" and crosstalk_people action "read".

import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

import type { Item, Pane } from './types'
import { HANDED_PROMPT, LATER, MORE, MORE_OPTIONS, MUTE, OPEN_THREAD, cardOptions, dotFor, inboxItems, inboxOrder, inboxUrgent, parseAt, parseCapture, statusLine, takesAt } from '../src/ui-extra/pure.ts'
import { bandTree, inboxTree, paneTree } from './draw.tsx'

const items = atom({ plugin: 'crosstalk', key: 'items' } as const, [])
const receipts = atom({ plugin: 'crosstalk', key: 'receipts' } as const, [])
const paneAtom = atom({ plugin: 'crosstalk', key: 'pane' } as const, null as Pane | null)
const paneError = atom({ plugin: 'crosstalk', key: 'paneError' } as const, '')
const digestAtom = atom({ plugin: 'crosstalk', key: 'digest' } as const, '')
const inboxOpen = atom({ plugin: 'crosstalk', key: 'inboxOpen' } as const, '')
const paneMore = atom({ plugin: 'crosstalk', key: 'paneMore' } as const, false)
/** Main's panel: which view (Inbox, Tasks, Log), chosen by the person; '' follows what needs them. */
const paneView = atom({ plugin: 'crosstalk', key: 'paneView' } as const, '' as '' | 'inbox' | 'tasks' | 'log')
/** The Tasks view's row opened in place. */
const taskOpen = atom({ plugin: 'crosstalk', key: 'taskOpen' } as const, '')
/** Main's pane is up with its inbox: what can wait sits there instead of taking the keyboard. */
let inboxShown = false

const PANE_ID = 'thread'

let session = ''
let bin = ''
let label = ''
let repo = ''
/** Where the thread runs, `auth.localhost:1355`, or how many things do, from the watch. */
let where = ''
/** This session's threads, from the daemon: what the status line leads with. */
let threadNames: string[] = []
/** Set while this is the main session: totals across every session. */
let mainTotals: { sessions: number; threads: number; waiting: number } | null = null
let interactive = false
let busy = false
let asking = false
let lastTurnEnd = 0
const turns = new Set<string>()
let lastLineAt = 0
let lastStatus: string | undefined = '\u0000'
/** The card a Reply was chosen on: the next `@<from> …` typed goes to them. */
let armed: { id: string; from: string } | null = null
/** The thread the pane follows, and which of its watches is the live one. */
let paneThread: string | undefined
let paneGen = 0
/** The main session's pane is opened by itself once per process. */
let paneAuto = false
/** When the digest was last looked for at a pause. */
let digestAt = 0

const FINAL = new Set(['answered', 'handed', 'muted'])

/** One `crosstalk ui …` call; its JSON answer, or `{ ok: false }`. */
async function cli($: EngineInterface, args: string[]): Promise<any> {
  try {
    const r = await $.process.run([bin, 'ui', ...args, '--session', session], { timeoutMs: 120_000 })
    const line = r.stdout.trim().split('\n').pop() ?? ''
    return line ? JSON.parse(line) : { ok: false, error: r.stderr.trim().slice(0, 200) }
  } catch (err) {
    return { ok: false, error: String(err).slice(0, 200) }
  }
}

/**
 * The same rule as src/uistate.ts raisable(): once by itself. Asked and not answered (put off, Esc, or the
 * person just typed on): what blocks an agent comes back after their next turn, anything else not for two
 * hours, so the same question never follows them from turn to turn.
 */
function raisable(it: Item): boolean {
  if (FINAL.has(it.state)) return false
  if (it.raisedAt === undefined) return it.state === 'pending'
  return lastTurnEnd > it.raisedAt + (inboxUrgent(it) ? 0 : ASK_AGAIN_MS)
}

/** How long a question that was asked and not answered waits before it is asked again. */
const ASK_AGAIN_MS = 2 * 3_600_000

const isCard = (it: Item) => it.kind === 'message' || it.kind === 'ask'
const cut = (s: string, n: number) => (s.length > n ? s.slice(0, n - 1) + '…' : s)
const oneLine = (s: string) => s.replace(/\s+/g, ' ').trim()

/**
 * A question with what is needed to answer it where it is shown: in the main
 * session, which thread it is about; and crosstalk's own context lines (never
 * a peer's words: those are cards, drawn above).
 */
function withContext(it: Item, q: string): string {
  // How many wait after this one: last, and in brackets, so it never reads as the question.
  const more = inboxLeft > 0 ? `(${inboxLeft} more waiting after this one)` : ''
  // Who is asking: the thread, else the agent's own name, so a question is never anonymous.
  const away = (it.sessionId && it.sessionId !== session) || it.id.startsWith('relay:')
  const elsewhere = away ? (it.thread ? `${dotFor(it.thread)} ${it.thread}` : it.from ? `◢ ${it.from}` : '') : ''
  const ctx = typeof it.text === 'string' ? it.text.replace(/[\u0000-\u0008\u000b-\u001f\u007f-\u009f]/g, '').trim().slice(0, 700) : ''
  return [elsewhere, q, ctx, more].filter(Boolean).join('\n')
}

function header(it: Item): string {
  if (it.id.startsWith('open:')) return 'Open items'
  if (it.id.startsWith('you:')) return 'For you'
  if (it.id.startsWith('attn:circle:')) return 'In circles'
  if (it.id.startsWith('attn:merge:')) return 'Merge'
  if (it.id.startsWith('relay:')) return 'Question'
  if (it.kind === 'restore') return 'Restore'
  if (it.kind === 'route') return 'Route'
  if (it.kind === 'gather') return 'Gather'
  if (it.kind === 'team') return 'Team'
  if (it.kind === 'cleanup') return 'Clean up'
  if (it.kind === 'thread') return 'Work'
  if (it.kind === 'ship') return 'Ship'
  if (it.kind === 'rule') return 'Rule'
  if (it.kind === 'connect') return 'Connect'
  if (it.kind === 'conflict') return 'Conflict'
  if (it.kind === 'invite') return 'Invite'
  if (it.kind === 'doctor') return 'crosstalk'
  if (it.kind === 'disk') return 'Disk'
  if (it.kind === 'install') return 'Team'
  if (it.kind === 'steer') return 'Steer'
  if (it.kind === 'session') return 'Session'
  if (it.kind === 'share') return 'Shared'
  if (it.kind === 'env') return 'Local files'
  if (it.kind === 'attention')
    return it.id.startsWith('attn:perm:') ? 'Permission' : it.id.startsWith('attn:staff:') ? 'Another agent' : it.id.startsWith('attn:close:') ? 'Finished' : it.id.startsWith('attn:update:') ? 'Update' : it.id.startsWith('attn:dispose:') ? 'Fresh start' : 'Question'
  return cut(it.thread ? `${it.from} · ${it.thread}` : it.from ?? 'crosstalk', 12)
}

async function showStatus($: EngineInterface, open: Item[]) {
  // `◢ auth · tokens · auth.localhost:1355 · 1 for you`: the session's own threads first, else what the cards are about.
  const cards = [...new Set(open.filter(isCard).map(i => i.thread).filter((t): t is string => !!t))]
  // Main counts what its inbox shows, so the two never disagree.
  const waiting = mainTotals ? inboxItems(open, await $.clock.now()).length : open.length
  const text = statusLine({ threads: threadNames, cards, repo, where, waiting, label, ...(mainTotals ? { main: mainTotals } : {}) })
  if (text !== lastStatus) $.ui.status(text)
  lastStatus = text
}

let lastOpen = -1

/**
 * This session's state on its own tab. Never awaited: the CLI writes what is
 * wanted and leaves the terminal to a detached applier, and a slow terminal
 * must never hold a turn up.
 */
function tabStatus($: EngineInterface, event: string) {
  if (!interactive || !bin || !session) return
  void $.process.run([bin, 'term', 'status', '--session', session, '--event', event], { timeoutMs: 10_000 }).catch(() => undefined)
}

async function received($: EngineInterface, line: string) {
  let w: {
    items?: Item[]
    label?: string
    where?: string
    note?: { id: string; text: string }
    threads?: string[]
    threadNotes?: { id: string; text: string }[]
    main?: { sessions: number; threads: number; waiting: number }
    push?: { id: string; text: string }
  }
  try {
    w = JSON.parse(line)
  } catch {
    return
  }
  lastLineAt = await $.clock.now()
  label = w.label ?? ''
  where = typeof w.where === 'string' ? w.where.replace(/[^a-z0-9.:\- …]/gi, '').slice(0, 80) : ''
  threadNames = Array.isArray(w.threads) ? w.threads.filter((t): t is string => typeof t === 'string') : []
  mainTotals = w.main && typeof w.main.sessions === 'number' ? w.main : null
  for (const n of w.threadNotes ?? [])
    if (!toasted.has(n.id)) {
      toasted.add(n.id)
      $.ui.toast(oneLine(n.text.replace(/^◢ crosstalk: /, '')))
    }
  const open = (w.items ?? []).filter(i => !FINAL.has(i.state) && !settled.has(i.id))
  await update($, items, () => open)
  await showStatus($, open)
  // Something came in, or was settled, while no turn runs: the tab says so.
  if (open.length !== lastOpen) {
    if (lastOpen !== -1 && !busy) tabStatus($, 'refresh')
    lastOpen = open.length
  }
  if (w.push && !toasted.has(w.push.id)) {
    toasted.add(w.push.id)
    void phone($, w.push.text)
  }
  if (w.note && !toasted.has(w.note.id)) {
    toasted.add(w.note.id)
    void tookNote($, w.note)
  }
  // The main session gets the pane by itself: drawn as a sidebar from 144
  // columns, and below that it waits until the person opens it.
  if (mainTotals && !paneAuto && interactive) {
    paneAuto = true
    void openPane($, undefined)
  }
  // Not awaited: a picker can stay up for minutes, and the watch must keep reading.
  void maybeRaise($)
}

/**
 * Show a thread in the pane, and keep it current: `crosstalk ui pane --watch`
 * prints it again whenever it changes. Opening another thread retires the
 * watch before it; so does the pane being closed.
 */
async function openPane($: EngineInterface, thread: string | undefined, focus = false): Promise<boolean> {
  if (thread !== paneThread) {
    await update($, paneAtom, () => null)
    await update($, paneMore, () => false)
  }
  paneThread = thread
  const gen = ++paneGen
  await update($, paneError, () => '')
  void followPane($, gen, thread)
  const r = await $.ui.open({ id: PANE_ID, title: thread ? `${dotFor(thread)} ${thread}` : '◢ inbox', ...(focus ? { focus: true } : {}) }).catch(() => ({ isPlaced: false }))
  inboxShown = !thread && !!mainTotals && r.isPlaced
  return r.isPlaced
}

async function followPane($: EngineInterface, gen: number, thread: string | undefined) {
  let rest = ''
  try {
    const argv = [bin, 'ui', 'pane', '--watch', '--session', session, ...(thread ? ['--thread', thread] : [])]
    for await (const chunk of $.process.spawn({ argv })) {
      if (gen !== paneGen) break
      if (chunk.stream !== 'stdout') continue
      rest += chunk.text
      let i: number
      while ((i = rest.indexOf('\n')) !== -1) {
        const line = rest.slice(0, i)
        rest = rest.slice(i + 1)
        if (!line.trim()) continue
        let p: { ok: boolean; pane?: Pane; error?: string; threads?: string[] }
        try {
          p = JSON.parse(line)
        } catch {
          continue
        }
        if (p.ok && p.pane) {
          await update($, paneAtom, () => p.pane!)
          await update($, paneError, () => '')
        } else await update($, paneError, () => `${p.error ?? 'nothing to show'}${p.threads?.length ? ` · threads: ${p.threads.join(', ')}` : ''}`)
      }
    }
  } catch {}
}

/**
 * Claude Code's own push to the phone (its PushNotification tool, there when
 * Remote Control push is set up). The line is crosstalk's sealed one: a count
 * and a thread name, never the question.
 */
async function phone($: EngineInterface, text: string) {
  try {
    const tools = await $.tool.list()
    if (!tools.some(t => t.name === 'PushNotification')) return
    await $.tool.call({ tool: 'PushNotification', message: text.slice(0, 180), status: 'proactive' } as never)
  } catch {}
}

/** How much of the window is spent, for a fresh session instead of a compaction. Never awaited. */
function reportContext($: EngineInterface) {
  if (!bin || !session) return
  void (async () => {
    try {
      const u = await $.session.usage()
      // What this session has cost and the plan's windows, for the main session's pane.
      const limits = (u.rateLimits ?? []).map(l => ({ kind: l.kind, percentUsed: l.percentUsed, ...(l.resetsAt ? { resetsAt: l.resetsAt } : {}) }))
      if (u.cost || limits.length)
        void $.process.run([bin, 'ui', 'usage', '--session', session, '--limits', JSON.stringify(limits), ...(u.cost ? ['--usd', String(u.cost.usd)] : [])], { timeoutMs: 10_000 }).catch(() => {})
      const pct = u.context.percent
      if (pct === undefined) return
      await $.process.run([bin, 'attn', 'context', '--session', session, '--percent', String(pct), '--tokens', String(u.context.tokens ?? 0), '--window', String(u.context.window)], { timeoutMs: 10_000 })
    } catch {}
  })()
}

/** Receipts already toasted in this process. */
const toasted = new Set<string>()

/** The receipt for sessions brought in: taken once, so no other session or the hook shows it too. */
async function tookNote($: EngineInterface, note: { id: string; text: string }) {
  const r = await cli($, ['act', '--id', note.id, '--action', 'answer'])
  if (r.ok) $.ui.toast(note.text.replace(/^◢ crosstalk: /, ''))
}

/** Settled in this process, so a line the watch printed before it knew cannot bring it back. */
const settled = new Set<string>()

async function forget($: EngineInterface, id: string) {
  settled.add(id)
  await update($, items, list => list.filter(i => i.id !== id))
  await showStatus($, await read($, items))
}

async function markRaised($: EngineInterface, id: string, at: number) {
  await update($, items, list => list.map(i => (i.id === id ? { ...i, raisedAt: at } : i)))
}

/** `crosstalk ui watch` for the session's life; started again if it ever stops. */
async function watch($: EngineInterface) {
  for (;;) {
    let rest = ''
    try {
      for await (const chunk of $.process.spawn({ argv: [bin, 'ui', 'watch', '--session', session] })) {
        if (chunk.stream !== 'stdout') continue
        rest += chunk.text
        let i: number
        while ((i = rest.indexOf('\n')) !== -1) {
          const line = rest.slice(0, i)
          rest = rest.slice(i + 1)
          if (line.trim()) await received($, line)
        }
      }
    } catch {}
    await new Promise(r => $.clock.after(5000, () => r(undefined)))
  }
}

/** Raise the first picker that may come up by itself now, if the person is not busy. */
async function maybeRaise($: EngineInterface) {
  if (asking || busy || !interactive) return
  // Taken before the first await: the 2s timer, a watch line and a turn ending
  // all call this, and one passing the check while another awaits would raise
  // the same picker twice, or hand the same message over twice.
  asking = true
  try {
    const all = await read($, items)
    // Carrying on with its open items (chosen Always, or away): sent once the turn is over and the
    // prompt is empty, so it is never late.
    const tackle = all.find(i => i.id.startsWith('tackle:') && i.sessionId === session && i.state === 'pending')
    // Not the moment a turn ends: the person is reading the reply, or about to answer it. Only after a quiet
    // minute and a half with nothing typed does crosstalk carry on for them.
    if (tackle && (await $.clock.now()) - lastTurnEnd >= TACKLE_AFTER_MS) {
      const box = await $.prompt.read()
      if (box.text.trim()) return
      const r = await cli($, ['act', '--id', tackle.id, '--action', 'answer'])
      await forget($, tackle.id)
      if (r?.ok && typeof r.prompt === 'string' && r.prompt) await asCrosstalk($, r.prompt)
      return
    }
    // About this session's own thread: it goes to the agent without asking, once.
    const own = all.find(i => i.auto && isCard(i) && i.state === 'pending' && i.raisedAt === undefined)
    // The inbox, one at a time: the most pressing first (pure.ts inboxOrder).
    const now0 = await $.clock.now()
    // Open lists never take the keyboard any more (a quiet line instead); any left from before are not raised.
    // A teammate's plain message never interrupts a working session mid-flow: it waits in the band above the
    // prompt, and is offered only after two quiet minutes. A question for the person (kind ask) and what blocks an
    // agent still ask at once.
    const quietNow = (await $.clock.now()) - lastTurnEnd >= MESSAGE_AFTER_MS
    // A tackle item is the person's yes already given: it goes to the agent above, after the quiet wait, and is
    // never put to the person again as a question of its own.
    const candidates = all.filter(i => raisable(i) && !/^(open|you|tackle):/.test(i.id) && !(i.kind === 'message' && !mainTotals && !quietNow))
    // Calm (src/attention/calm.ts): what stops an agent comes at once; the rest waits for a
    // decision window, and not at all in focus or away. A nudge or focus's end is said once.
    const later = candidates.filter(i => !urgent(i))
    let allow = true
    if (later.length) {
      const c = await cli($, ['calm', '--waiting', String(later.length)])
      if (c?.ok) {
        allow = c.allow !== false
        if (typeof c.note === 'string') $.ui.toast(oneLine(c.note.replace(/^◢ /, '')))
        if (typeof c.nudge === 'string') $.ui.toast(c.nudge)
      }
    }
    // Main: what can wait waits in its inbox, on screen or one press away (the band's "open your inbox"); only
    // what stops an agent asks by itself. Never a chain of pickers, at any width.
    if (inboxShown || mainTotals) allow = false
    const queue = inboxOrder(candidates.filter(i => urgent(i) || allow), now0)
    const next = own ?? queue[0]
    if (!next) return
    const box = await $.prompt.read()
    if (box.text.trim()) return
    if (own) {
      await markRaised($, own.id, await $.clock.now())
      await hand($, own, true)
      return
    }
    const r = await cli($, ['act', '--id', next.id, '--action', 'raised'])
    if (!r.ok) {
      // Settled elsewhere meanwhile (another session, "restore them"): not ours to ask.
      if (r.item) await forget($, next.id)
      return
    }
    await markRaised($, next.id, r.item?.raisedAt ?? (await $.clock.now()))
    inboxLeft = Math.max(0, queue.length - 1)
    await raise($, next)
    raisedOne = true
  } finally {
    asking = false
  }
  // Answered: that one is closed, and the next comes straight after, one at a time.
  if (raisedOne) {
    raisedOne = false
    $.clock.after(400, () => maybeRaise($))
  }
}

/** What stops an agent, or was just asked for: never held for a decision window (src/attention/calm.ts urgent). */
function urgent(it: Item): boolean {
  return it.kind === 'session' || it.kind === 'steer' || it.kind === 'restore' || it.kind === 'ask' || it.id.startsWith('relay:') || it.id.startsWith('attn:perm:') || it.id.startsWith('attn:circle:') || it.id.startsWith('sess:')
}

/** How long a working session is quiet before a teammate's plain message is offered there. */
const MESSAGE_AFTER_MS = 120_000

/** How long after a turn ends crosstalk waits before carrying on with a session's open items by itself. */
const TACKLE_AFTER_MS = 90_000

/** How many more are waiting after the one being asked, for its header. */
let inboxLeft = 0
let raisedOne = false

async function raise($: EngineInterface, it: Item) {
  let answer: string
  try {
    if (it.kind === 'restore')
      answer = await $.ui.ask(it.question ?? 'Restore your sessions?', { options: it.options ?? ['Restore', 'Not now'], header: header(it) })
    else if (it.kind === 'gather')
      answer = await $.ui.ask(it.question ?? 'Bring your other Claude sessions into crosstalk?', { options: it.options ?? ['Bring them in', 'Not now'], header: header(it) })
    else if (it.kind === 'cleanup')
      answer = await $.ui.ask(it.question ?? 'Remove the agent worktrees that are done with?', { options: it.options ?? ['Remove them', 'Not now'], header: header(it) })
    else if (it.kind === 'route')
      answer = await $.ui.ask(it.question ?? 'Which session should get this message?', { options: it.options ?? ['Hold it'], header: header(it) })
    else if (it.kind === 'team')
      answer = await $.ui.ask(it.question ?? `${it.from}'s key changed. Trust the new key?`, { options: it.options ?? ['Trust it', "Don't trust it"], header: header(it) })
    else if (it.kind === 'ship')
      answer = await $.ui.ask(it.question ?? 'crosstalk has a shipping question', { options: it.options ?? ['Not yet'], header: header(it) })
    else if (it.kind === 'thread')
      answer = await $.ui.ask(it.question ?? 'Which piece of work is this session on?', { options: it.options ?? ['New thread', 'No thread'], header: header(it) })
    else if (it.kind === 'rule' || it.kind === 'connect' || it.kind === 'conflict' || it.kind === 'invite' || it.kind === 'doctor' || it.kind === 'disk' || it.kind === 'install' || it.kind === 'attention' || it.kind === 'steer' || it.kind === 'session' || it.kind === 'share' || it.kind === 'env')
      answer = await $.ui.ask(withContext(it, it.question ?? 'crosstalk has a question'), { options: (it.options ?? ['Not now']).slice(0, 4), header: header(it) })
    else {
      const what = it.kind === 'ask' ? 'asks' : 'says'
      const asked = `${it.thread ? dotFor(it.thread) : '◢'} ${it.from}${it.thread ? ` · ${it.thread}` : ''} ${what}: "${cut(oneLine(it.text ?? ''), 160)}". What should happen to it?`
      answer = await $.ui.ask(asked, { options: cardOptions(it.kind), header: header(it) })
      // Four options is all a picker takes: the rest are one step further.
      if (answer === MORE) answer = await $.ui.ask(`◢ ${it.from}${it.thread ? ` · ${it.thread}` : ''}: mute it, or keep it for later?`, { options: [...MORE_OPTIONS], header: header(it) })
    }
  } catch {
    // Dismissed: it waits in the band until a turn has ended.
    await step($, it, 'later')
    return
  }
  await answered($, it, answer)
}

/** One `crosstalk ui act`, and the band brought in line with it at once. */
async function step($: EngineInterface, it: Item, action: string, value?: string): Promise<any> {
  const r = await cli($, ['act', '--id', it.id, '--action', action, ...(value === undefined ? [] : ['--value', value])])
  const state: string | undefined = r.item?.state
  if (state && FINAL.has(state)) await forget($, it.id)
  else if (state === 'later') await markRaised($, it.id, r.item.raisedAt ?? (await $.clock.now()))
  return r
}

async function answered($: EngineInterface, it: Item, answer: string) {
  if (it.kind === 'restore') {
    const r = await step($, it, 'answer', answer)
    await receipt($, `restore-${it.id}`, r.text ?? r.error ?? 'crosstalk: restore did not answer')
    return
  }
  if (it.kind === 'gather') {
    const r = await step($, it, 'answer', answer)
    $.ui.toast((r.text ?? r.error ?? 'crosstalk: gather did not answer').replace(/^◢ crosstalk: /, '').replace(/\s+/g, ' '))
    return
  }
  if (it.kind === 'team') {
    const r = await step($, it, 'answer', answer)
    $.ui.toast(r.text ?? r.error ?? 'crosstalk: the key question did not answer')
    return
  }
  if (it.kind === 'cleanup') {
    const r = await step($, it, 'answer', answer)
    await receipt($, `cleanup-${it.id}`, r.text ?? r.error ?? 'crosstalk: cleanup did not answer')
    return
  }
  if (it.kind === 'ship') {
    const r = await step($, it, 'answer', answer)
    await receipt($, `ship-${it.id}`, r.text ?? r.error ?? 'crosstalk: the shipping question did not answer')
    return
  }
  if (it.kind === 'disk') {
    // "Show me" and "Free it" answer with a list or a receipt, which a toast would cut short.
    const r = await step($, it, 'answer', answer)
    await receipt($, `disk-${it.id}`, r.text ?? r.error ?? 'crosstalk: the disk question did not answer')
    return
  }
  if (it.kind === 'rule' || it.kind === 'connect' || it.kind === 'conflict' || it.kind === 'invite' || it.kind === 'install' || it.kind === 'attention' || it.kind === 'steer' || it.kind === 'session' || it.kind === 'share' || it.kind === 'env') {
    const r = await step($, it, 'answer', answer)
    $.ui.toast(oneLine((r.text ?? r.error ?? 'crosstalk did not answer').replace(/^◢ crosstalk: /, '')))
    // The person's pick that starts work (tackle the open items): crosstalk tells the agent, in its own name.
    if (r.ok && typeof r.prompt === 'string' && r.prompt) await asCrosstalk($, r.prompt)
    return
  }
  if (it.kind === 'doctor') {
    const r = await step($, it, 'answer', answer)
    // The person asked for it: the problem and its fix go to the agent, from crosstalk, never in their voice.
    if (r.ok && r.prompt) await asCrosstalk($, String(r.prompt))
    else $.ui.toast(oneLine(r.text ?? r.error ?? 'crosstalk did not answer'))
    return
  }
  if (it.kind === 'thread') {
    const r = await step($, it, 'answer', answer)
    $.ui.toast(r.ok ? (r.threads?.length ? `this session is on ${r.threads.join(', ')}` : 'this session is on no particular work') : `not placed: ${r.error ?? 'no answer'}`)
    return
  }
  if (it.kind === 'route') {
    if (answer === 'Hold it') {
      await step($, it, 'later')
      $.ui.toast(`held ${it.from}'s message; it waits here`)
      return
    }
    const r = await step($, it, 'answer', answer)
    $.ui.toast(r.ok ? `sent ${it.from}'s message to ${answer}${r.remembered ? ', and will next time' : ''}` : `could not route it: ${r.error ?? 'no answer'}`)
    return
  }
  switch (answer) {
    case 'Hand to agent':
      return hand($, it)
    case MUTE:
      await step($, it, 'mute')
      $.ui.toast(`muted ${it.from}'s message`)
      return
    case LATER:
      await step($, it, 'later')
      return
    case OPEN_THREAD: {
      // The card stays, for after the person has looked: in main it stays in the inbox, not hidden as snoozed.
      if (!mainTotals) await step($, it, 'later')
      const placed = await openPane($, it.thread)
      if (!placed) $.ui.toast(`the ${it.thread ?? 'thread'} pane opens when there is room for it`)
      return
    }
    case 'Reply':
    case 'Answer':
      armed = { id: it.id, from: it.from ?? '' }
      await $.prompt.fill({ text: `@${it.from} ` })
      $.ui.toast(`type your ${answer === 'Answer' ? 'answer' : 'reply'} to ${it.from}, then Enter`)
      return
    default:
      // Typed under the picker's "Type something.": that is the reply.
      return reply($, it, answer)
  }
}

async function reply($: EngineInterface, it: Item, text: string) {
  const r = await step($, it, 'answer', text)
  $.ui.toast(r.ok ? `${it.kind === 'ask' ? 'answered' : 'replied to'} ${it.from}` : `not sent: ${r.error ?? 'no answer'}`)
}

/**
 * Hand a message to the agent: as data, and a receipt only the person sees.
 *
 * Handed by the person, a turn follows to act on it, in words that name
 * nobody (HANDED_PROMPT): a sender's label, session or thread is theirs to
 * choose, and in the person's voice it would be words they never said. Passed
 * on by crosstalk because it is about this session's own thread (`auto`), the
 * daemon frames it as exactly that, and no turn starts in the person's voice.
 *
 * If the row cannot be appended the claim is undone: a message marked handed
 * and read but never delivered would be lost.
 */
async function hand($: EngineInterface, it: Item, auto = false) {
  const r = await step($, it, 'hand', auto ? 'auto' : undefined)
  if (!r.ok || !r.text) {
    $.ui.toast(`not handed over: ${r.error ?? 'no answer'}`)
    return
  }
  // A note about this session's own work: kept as data for the agent's next turn, no turn of its own.
  // A message the person hands over: sent to the agent from crosstalk, so it acts on it now, never as words
  // the person typed.
  const done = auto
    ? await $.session
        .append({ message: { type: 'user', content: [{ type: 'text', text: r.text }] } })
        .then((a: any) => (a && 'deny' in a && a.deny ? String(a.deny) : ''))
        .catch((err: unknown) => String(err).slice(0, 120))
    : await asCrosstalk($, r.text)
  if (done) {
    await cli($, ['act', '--id', it.id, '--action', 'unhand'])
    settled.delete(it.id)
    $.ui.toast(`not handed over: ${done}`)
    return
  }
  await receipt($, `hand-${it.id}`, auto ? `◢ gave ${it.from}'s note about this work to the agent` : `◢ gave ${it.from}'s message to the agent`)
}

/**
 * Something crosstalk has for this session's agent, sent as crosstalk's own message (a peer's, from this
 * plugin), never typed into the prompt as the person's words. Empty when sent, else why not.
 */
async function asCrosstalk($: EngineInterface, text: string): Promise<string> {
  try {
    await $.session.send({ to: { sessionId: session }, text })
    return ''
  } catch (err) {
    return String(err).slice(0, 120)
  }
}

/** A row of the Tasks view pressed, or one of its choices: each one the person's own delegation. */
async function taskAct($: EngineInterface, what: 'open' | 'close' | 'show' | 'start' | 'done', t: NonNullable<Pane['tasks']>[number]) {
  const toast = (r: any, ok: string) => $.ui.toast(r?.ok ? ok : oneLine(String(r?.error ?? r?.text ?? 'did not work')).replace(/^◢ crosstalk: /, ''))
  if (what === 'open') return void update($, taskOpen, () => t.key)
  if (what === 'close') return void update($, taskOpen, () => '')
  if (what === 'show' && t.sessionId) {
    const r = await cli($, ['show', '--target', t.sessionId])
    return $.ui.toast(oneLine(String(r?.text ?? r?.error ?? '')).replace(/^◢ crosstalk: /, ''))
  }
  if (!t.threadId || !t.taskId) return
  if (what === 'start') {
    $.ui.toast('starting an agent on it…')
    const r = await cli($, ['task', '--do', 'start', '--thread', t.threadId, '--id', t.taskId])
    await update($, taskOpen, () => '')
    return toast(r, `an agent is on it: ${t.title.slice(0, 60)}`)
  }
  if (what === 'done') {
    const r = await cli($, ['task', '--do', 'done', '--thread', t.threadId, '--id', t.taskId])
    await update($, taskOpen, () => '')
    return toast(r, `done: ${t.title.slice(0, 60)}`)
  }
}

/** "+ update the changelog" in the prompt: a task in the list, no turn of the model's. "! start" hands it to an agent too. */
async function capture($: EngineInterface, c: { text: string; start: boolean }) {
  const r = await cli($, ['task', '--do', 'add', '--text', c.text])
  if (!r?.ok) return $.ui.toast(oneLine(String(r?.error ?? 'not added')))
  if (!c.start) return $.ui.toast(`added to ${r.threadName}: ${c.text.slice(0, 60)} · Tasks (t) to hand it to an agent`)
  const s = await cli($, ['task', '--do', 'start', '--thread', r.thread, '--id', r.id])
  $.ui.toast(s?.ok ? `added to ${r.threadName}, and an agent is on it` : `added to ${r.threadName}; the agent did not start: ${oneLine(String(s?.text ?? s?.error ?? ''))}`)
}

async function openRow($: EngineInterface, url: string) {
  if (/\/pull\/\d+$/.test(url)) {
    const r = await cli($, ['pr', '--url', url, '--do', 'open'])
    return $.ui.toast(r.ok ? 'opened in your browser' : String(r.error ?? 'could not open it'))
  }
  const r = await cli($, ['open-url', '--url', url])
  $.ui.toast(r.ok ? 'opened in your browser' : String(r.error ?? 'could not open it'))
}

async function fixPr($: EngineInterface, url: string) {
  const r = await cli($, ['pr', '--url', url, '--do', 'fix'])
  if (!r.ok) return $.ui.toast(String(r.error ?? 'could not hand it over'))
  if (r.sessionId && r.sessionId !== session) {
    try {
      const sent = await $.session.send({ to: { sessionId: r.sessionId }, text: r.prompt })
      if ((sent as { isDelivered?: boolean })?.isDelivered !== false) return $.ui.toast(`handed ${r.name} to the session that made it`)
    } catch {}
  }
  const s = await cli($, ['pr', '--url', url, '--do', 'spawn'])
  $.ui.toast(s.ok ? `a background agent is fixing ${r.name}` : oneLine(String(s.text ?? s.error ?? 'could not start an agent')).replace(/^◢ crosstalk: /, ''))
}

async function receipt($: EngineInterface, key: string, text: string) {
  // A placed row's id is 1-64 of letters, digits, _ and -.
  const id = key.replace(/[^A-Za-z0-9_-]/g, '_').slice(-64)
  await update($, receipts, list => [...list.filter(r => r.id !== id).slice(-20), { id, text }])
  await $.ui.place({ id })
}

/** An @ shortcut the prompt hook took: done by `crosstalk ui at`, said in a toast. */
async function shortcut($: EngineInterface, text: string) {
  const r = await cli($, ['at', '--text', text])
  if (r.handled === false) {
    // Nothing of crosstalk's answered to it after all: the person's words go back in the box.
    await $.prompt.fill({ text })
    $.ui.toast('nothing is waiting there; your text is back in the prompt')
    return
  }
  $.ui.toast(oneLine(r.toast ?? r.error ?? 'crosstalk did not answer'))
}

/** At a pause, the digest's line in the band: at most every two hours, only when something happened. */
async function pauseDigest($: EngineInterface) {
  // Only in main: in a working session it lands in the middle of a conversation about something else.
  if (busy || !interactive || asking || !mainTotals) return
  const now = await $.clock.now()
  if (now - digestAt < 10 * 60_000) return
  digestAt = now
  const r = await cli($, ['digest', '--band'])
  if (r.ok && typeof r.line === 'string' && r.line && !busy) await update($, digestAtom, () => oneLine(r.line))
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    interactive = e.isInteractive
    session = await $.session.id()
    bin = `${$.plugin.root}/bin/crosstalk`
    const r = await $.session.repo().catch(() => null)
    repo = (r as { name?: string } | null)?.name ?? e.cwd.split('/').filter(Boolean).pop() ?? ''
    const started = await next(e)
    if (interactive) {
      void watch($)
      // The prompt can empty without any event of ours: look again now and then.
      $.clock.every(2000, () => maybeRaise($))
    }
    return started
  })

  // Before crosstalk's own SessionStart hook runs (modules sit above settings
  // hooks): say the mod is here, so the restore offer becomes a picker and not
  // a systemMessage. A -p run or the SDK has no one to pick, and says nothing.
  on('classic.SessionStart', async ($, e, next) => {
    const id = e.session_id || (await $.session.id())
    const surface = await $.session.surface().catch(() => null)
    if (surface !== null || interactive) {
      bin ||= `${$.plugin.root}/bin/crosstalk`
      session ||= id
      await $.process.run([bin, 'ui', 'hello', '--session', id], { timeoutMs: 10_000 }).catch(() => undefined)
    }
    return next(e)
  }).catch(($, e, next) => next(e))

  on('turn.start', async ($, e, next) => {
    if (e.agentId === undefined) {
      busy = true
      turns.add(e.turnId)
      tabStatus($, 'UserPromptSubmit')
      // The digest's line was for the pause; the pause is over.
      if (await read($, digestAtom)) await update($, digestAtom, () => '')
    }
    return next(e)
  })

  // Only a turn this process saw start counts as the person's turn ending.
  on('turn.complete', async ($, e, next) => {
    const out = await next(e)
    if (e.agentId === undefined) {
      busy = false
      if (turns.delete(e.turnId)) lastTurnEnd = await $.clock.now()
      tabStatus($, 'Stop')
      reportContext($)
      $.clock.after(300, () => maybeRaise($))
      // A natural pause: once the turn has been over a moment and nothing runs.
      $.clock.after(1500, () => pauseDigest($))
    }
    return out
  })

  // Optional shortcuts, never needed (the picker and plain words do it all),
  // taken before they become a prompt. The drop's reason names the thread or
  // person, never the text.
  //
  //   @marie sounds good       a reply to marie's card (after Reply, or any card of hers)
  //   @auth keep v1            the answer to what auth is waiting on: its card,
  //                            its picker (an option, or y / n), or its question
  //   @main, @main off         this session becomes main, or a working one again
  //   @restore [no|windows]    the restore offer
  on('prompt.submit', async ($, e, next) => {
    if (e.command || e.isMeta) return next(e)
    const text = e.text.trim()
    const m = /^@([\w.-]+)\s+([\s\S]+)$/.exec(text)
    if (m) {
      const who = m[1]!.toLowerCase()
      const open = (await read($, items)).filter(isCard)
      const it =
        (armed && armed.from.toLowerCase() === who ? open.find(i => i.id === armed!.id) : undefined) ??
        open.find(i => (i.from ?? '').toLowerCase() === who && !i.thread) ??
        open.find(i => (i.from ?? '').toLowerCase() === who && !open.some(o => (o.thread ?? '').toLowerCase() === who))
      if (it) {
        armed = null
        void reply($, it, m[2]!.trim())
        // A drop hands the text back to the box; clear it once that has happened.
        $.clock.after(150, () => $.prompt.fill({ text: '' }))
        return { drop: `crosstalk: reply to ${it.from}` }
      }
    }
    // "+ …": a task captured, never a prompt.
    const cap = parseCapture(text)
    if (cap) {
      void capture($, cap)
      $.clock.after(150, () => $.prompt.fill({ text: '' }))
      return { drop: 'crosstalk: task added' }
    }
    const at = parseAt(text)
    const all = await read($, items)
    const known = [...threadNames, ...all.map(i => i.thread ?? ''), ...all.filter(isCard).map(i => i.from ?? ''), ...(paneThread ? [paneThread] : [])].filter(Boolean)
    if (!at || !takesAt(at, known)) return next(e)
    void shortcut($, text)
    $.clock.after(150, () => $.prompt.fill({ text: '' }))
    return { drop: at.kind === 'name' ? `crosstalk: answer sent to ${at.name}` : `crosstalk: ${at.kind}` }
  }).catch(($, e, next) => (next.called ? next(e) : { drop: 'crosstalk: reply failed' }))

  // The agent's own question (AskUserQuestion), put to the main session when one is
  // open and the person is not looking here (src/attention/relay.ts). The pick
  // there is this call's answer, as if made here; otherwise it is asked here.
  on('tool.call', { tool: 'AskUserQuestion' }, async ($, e, next) => {
    const qs = (e as { questions?: unknown }).questions
    if (!bin || !session || !interactive || !Array.isArray(qs) || qs.length !== 1) return next(e)
    const r = await cli($, ['relay', '--question', JSON.stringify(qs[0])])
    // Away: answered at once, so the agent keeps going; written down for the summary.
    if (r?.relay && typeof r.answer === 'string') {
      await receipt($, `away-${Date.now()}`, `◢ you're away: ${oneLine(r.answer).slice(0, 120)}`)
      return { result: { questions: qs, answers: { [(qs[0] as { question: string }).question]: r.answer } } } as any
    }
    if (!r?.relay || typeof r.id !== 'string') return next(e)
    const q = qs[0] as { question: string }
    await receipt($, `relay-${r.id}`, `◢ asked in your main session: ${oneLine(q.question).slice(0, 160)}`)
    const until = Date.now() + 12 * 3600_000
    while (Date.now() < until) {
      await new Promise(res => $.clock.after(1500, () => res(undefined)))
      const w = await cli($, ['relay-wait', '--id', r.id])
      if (typeof w?.answer === 'string') {
        await receipt($, `relay-${r.id}`, `◢ answered in your main session: ${oneLine(w.answer).slice(0, 120)}`)
        return { result: { questions: qs, answers: { [q.question]: w.answer } } } as any
      }
      if (w?.fallback) break
    }
    return next(e)
  }).catch(($, e, next) => next(e))

  // The agent's crosstalk_work action "pane": the server answers it (saying nothing of what
  // the pane shows), and the pane opens here. It is the person's words behind
  // the call, so the pane is placed even on a narrow terminal where it can be.
  on('tool.call', async ($, e, next) => {
    const ran = await next(e)
    // crosstalk_work action "qr" too: its QR code is drawn in the pane (src/urls/history/phone.ts).
    if (/__crosstalk_work$/.test(e.tool) && ['pane', 'qr'].includes(String((e as { action?: unknown }).action)) && !ran.deny && !ran.isError && interactive) {
      const thread = typeof (e as { thread?: unknown }).thread === 'string' ? ((e as { thread?: string }).thread as string) : undefined
      // "show me my tasks", "show me the log": main's panel, on that view.
      const view = /^(my )?tasks$/i.test(thread ?? '') ? 'tasks' : /^(the )?log$/i.test(thread ?? '') ? 'log' : /^(my )?inbox$/i.test(thread ?? '') ? 'inbox' : ''
      if (view) void update($, paneView, () => view as 'tasks' | 'log' | 'inbox')
      void openPane($, thread)
    }
    return ran
  }).catch(($, e, next) => next(e))

  on('ui.close', async ($, e, next) => {
    if (e.id === PANE_ID) {
      paneGen++
      paneThread = undefined
      inboxShown = false
    }
    return next(e)
  }).catch(($, e, next) => next(e))

  on('ui.render', { component: 'Pane', requestId: PANE_ID }, async ($, e) => {
    const p = await read($, paneAtom)
    const problem = await read($, paneError)
    const now = await $.clock.now()
    const E = $.ui.resolve(e)
    // Main's overview: the inbox, Linear's way (draw.tsx inboxTree), answered through the pickers' own paths.
    const inbox = p?.agents
      ? inboxTree(E, inboxItems(await read($, items), now), (await read($, inboxOpen)) || undefined, now, {
          open: id => void update($, inboxOpen, () => id),
          choose: (it, c) => void answered($, it, c),
          snooze: it => void step($, it, 'later').then(() => $.ui.toast('snoozed for 2 hours')),
          done: it => void step($, it, 'mute'),
        })
      : undefined
    return paneTree(E, p, problem, now, inbox, {
      // A row in the agents list: that session, in front (a background agent opens in a tab attached to it).
      agent: sid => void cli($, ['show', '--target', sid]).then(r => $.ui.toast(oneLine(String(r?.text ?? r?.error ?? '')).replace(/^◢ crosstalk: /, ''))),
      // A thread opened in main: one press back to the inbox.
      ...(mainTotals && paneThread ? { back: () => void openPane($, undefined) } : {}),
      more: () => void update($, paneMore, () => true),
      expanded: await read($, paneMore),
      // A pull request or server row pressed: opened in the browser.
      openUrl: url => void openRow($, url),
      // A failing PR pressed: the person delegates the fix. Its own session if open, else a new background agent.
      fixPr: url => void fixPr($, url),
      ...((await read($, paneView)) ? { view: (await read($, paneView)) as 'inbox' | 'tasks' | 'log' } : {}),
      setView: v => void update($, paneView, () => v),
      taskOpen: await read($, taskOpen),
      task: (what, t) => void taskAct($, what, t),
    })
  })

  // crosstalk's own deliveries into the inbox (a notice, a route question, a
  // message in full) are what the cards replace: taken here, they never reach
  // the model. Only while the watch is alive; otherwise the classic notice is
  // the person's only way to hear of it, so it goes through.
  on('session.receive', async ($, e, next) => {
    const ours = /from-name="crosstalk ◢/.test(e.text)
    if (!ours || (await $.clock.now()) - lastLineAt > 15_000) return next(e)
    return { consumed: 'crosstalk: shown by its mod' }
  }).catch(($, e, next) => (next.called ? next(e) : { consumed: 'crosstalk: held back' }))

  on('ui.render', { component: 'Placed' }, async ($, e, next) => {
    if (e.props.plugin !== $.plugin.name) return next(e)
    const r = (await read($, receipts)).find(x => x.id === e.props.id)
    if (!r) return next(e)
    const { Box, Text } = $.ui.resolve(e)
    // A text child takes no control characters: one Text per line, tabs and the rest as spaces.
    const lines = r.text.split(/\r?\n/).map(l => l.replace(/[\u0000-\u001f\u007f]/g, ' '))
    return (
      <Box flexDirection="column">
        {lines.map((l, i) => (
          <Text key={`l${i}`} dimColor>
            {l || ' '}
          </Text>
        ))}
      </Box>
    )
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (e.props.hasSurvey) return next(e)
    const open = await read($, items)
    const digest = await read($, digestAtom)
    if (open.length === 0 && !digest) return next(e)
    if (inboxShown || mainTotals) {
      const n = inboxItems(open, await $.clock.now()).length
      if (!n) return next(e)
      const { Text, Button } = $.ui.resolve(e)
      // 0 in an empty prompt (a band Button's digit answers from there), a click, or Enter on it: the inbox
      // in the pane, at any width and instead of a thread shown there, with the keyboard in it (arrows, Enter, Esc back).
      return (
        <Button key="open-inbox" plain hotkey="0" onPress={() => void openPane($, undefined, true)}>
          ◢ {n} in your inbox · press 0 to go through it
        </Button>
      )
    }
    return bandTree($.ui.resolve(e), open, digest, await $.clock.now(), e.props.bodyColumns, raisable)
  })
}
