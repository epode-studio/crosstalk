import { useRef, useState } from 'react';

const GITHUB = 'https://github.com/epode-studio/crosstalk';
const README = 'https://github.com/epode-studio/crosstalk#readme';
const EPODE = 'https://epode.studio';

// Each moment is drawn as the terminals involved, laid out in space, with
// what travels between them. "Today" the gap between them is crossed by hand;
// with crosstalk a message crosses it on its own.
//
// A scene is a list of rows. A row holds one or two terminals, or a link
// (what moves between the rows above and below it).
const moments = [
  {
    title: 'Passes the news along',
    before: {
      scene: [
        { terms: [{ who: 'you', name: 'Your laptop · api', lines: [['>', 'Rename userId to accountId.'], ['●', 'Done.']] }] },
        { link: { label: 'You write it up in Slack', manual: true } },
        { terms: [{ who: 'marie', name: 'Marie’s computer, Berlin · app', lines: [['●', 'Still sending userId…'], ['!', '400 from the API']] }] },
      ],
      then: 'Marie reads it later and pastes it into her Claude.',
    },
    after: {
      scene: [
        { terms: [{ who: 'you', name: 'Your laptop · api', lines: [['>', 'Rename userId to accountId, and tell Marie.'], ['●', 'Done. Told Marie.']] }] },
        { link: { label: 'rename + diff, encrypted, across the internet' } },
        { terms: [{ who: 'marie', name: 'Marie’s computer, Berlin · app', lines: [['◆', 'From Paul: userId is now accountId.'], ['●', 'Updated the two places that use it.']] }] },
      ],
    },
  },
  {
    title: 'Brings you only what needs you',
    before: {
      scene: [
        {
          terms: [
            { who: 'you', name: 'Laptop · auth', lines: [['?', 'Keep the v1 endpoint?']] },
            { who: 'you', name: 'Mac mini · api', lines: [['?', 'OK to merge #212?']] },
          ],
        },
        { link: { label: 'Nothing reaches you', manual: true, none: true } },
        { terms: [{ who: 'you', name: 'Laptop · main', lines: [['>', '…']] }] },
      ],
      then: 'Each waits in its own tab until you happen to look.',
    },
    after: {
      scene: [
        {
          terms: [
            { who: 'you', name: 'Laptop · auth', lines: [['●', 'Keeping v1. Carrying on.']] },
            { who: 'you', name: 'Mac mini · api', lines: [['●', 'Merged #212.']] },
          ],
        },
        { link: { label: 'questions up, answers down', both: true } },
        {
          terms: [
            {
              who: 'you',
              name: 'Laptop · main',
              lines: [
                ['◆', 'auth: keep v1?  api: merge #212?'],
                ['>', 'Keep v1. Merge it.'],
              ],
            },
          ],
        },
      ],
    },
  },
  {
    title: 'Stops two agents doing the same job',
    before: {
      scene: [
        { terms: [{ who: 'you', name: 'design', lines: [['●', 'Editing login.tsx']] }] },
        { link: { label: 'Neither knows', manual: true, none: true } },
        { terms: [{ who: 'you', name: 'new session', lines: [['>', 'Redo the login screen.'], ['●', 'Editing login.tsx']] }] },
      ],
      then: 'You find out when the changes collide.',
    },
    after: {
      scene: [
        { terms: [{ who: 'you', name: 'design', lines: [['●', 'Editing login.tsx'], ['◆', 'Claimed: login screen, 10:42']] }] },
        { link: { label: 'login screen is taken' } },
        { terms: [{ who: 'you', name: 'new session', lines: [['>', 'Redo the login screen.'], ['●', 'Design has it. Taking signup.']] }] },
      ],
    },
  },
];

function Term({ who, name, lines }) {
  return (
    <div className={`term is-${who}`}>
      <div className="term-bar">
        <i />
        <span>{name}</span>
      </div>
      <div className="term-body">
        {lines.map(([mark, text]) => (
          <p key={text} className={`tl m${'>●◆?!…'.indexOf(mark)}`}>
            <b aria-hidden="true">{mark}</b>
            {text}
          </p>
        ))}
      </div>
    </div>
  );
}

function Scene({ rows }) {
  return (
    <div className="scene">
      {rows.map((row, i) =>
        row.link ? (
          <div
            key={i}
            className={`link${row.link.manual ? ' manual' : ''}${row.link.none ? ' none' : ''}${row.link.both ? ' both' : ''}`}
          >
            <span className="wire" aria-hidden="true">
              <i />
            </span>
            <span className="link-label">{row.link.label}</span>
          </div>
        ) : (
          <div key={i} className={`terms n${row.terms.length}`}>
            {row.terms.map((t) => (
              <Term key={t.name} {...t} />
            ))}
          </div>
        ),
      )}
    </div>
  );
}

// What the alternatives do, from the competitive research of 13 Dec 2026
// (reports/Crosstalk competitive landscape.md). Keep it to what is checked.
const compare = {
  cols: ['crosstalk', 'Built into Claude Code', 'Agent manager apps', 'Cloud team agents'],
  examples: ['', 'messages between sessions', 'Paradev, Claude Squad, cmux', 'Cursor, agents in Slack'],
  rows: [
    ['Your own sessions talk', 'Yes', 'Yes', 'You watch them in one app', 'In the cloud'],
    ['Across your computers', 'Yes', 'Through Anthropic, with Remote Control', 'Some', 'Yes'],
    ['Needs an account or plan', 'No', 'A paid claude.ai plan', 'Varies', 'Yes'],
    ['Your teammates’ sessions', 'Yes, in their terminal', 'No, one account only', 'No', 'Through Slack or a web app'],
    ['Server can read it', 'No, end-to-end encrypted', 'Not stated', 'Stays local', 'Yes'],
    ['Extra app or dashboard', 'None', 'None', 'Its own app', 'Web, Slack'],
    ['Works with Codex, Cursor and others', 'Yes', 'Claude only', 'Some', 'Their own agent'],
  ],
};

const facts = [
  'No app, no account, no bill. Teammates install nothing.',
  'End-to-end encrypted. The relay holds no key.',
  'Claims, handoffs and decisions live in your own git repo.',
  'Each message is fyi, a question or blocking, so only what matters interrupts.',
];

const steps = [
  { title: 'Add crosstalk', command: '/plugin marketplace add epode-studio/crosstalk' },
  { title: 'Install it', command: '/plugin install crosstalk@epode' },
  { title: 'Tell a teammate something', prompt: 'Tell marie the token format changed, with the diff.' },
];

const prompts = [
  'Show me all my agents.',
  'What’s marie working on?',
  'What did we decide about v1?',
  'Put two more agents on auth.',
];

// A click-to-copy line. The status bubble beside the button is the live
// region, so "Copied" is announced as well as shown.
function Copyable({ text, kind }) {
  const [msg, setMsg] = useState('');
  const timer = useRef(0);
  const copy = async () => {
    clearTimeout(timer.current);
    let ok = true;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      ok = false;
    }
    setMsg('');
    requestAnimationFrame(() => setMsg(ok ? 'Copied' : 'Copy failed'));
    timer.current = setTimeout(() => setMsg(''), 1800);
  };
  return (
    <span className="copy-wrap">
      <button type="button" className={`copy ${kind}`} onClick={copy} data-copied={msg === 'Copied' ? '' : undefined}>
        <span>{text}</span>
        <em aria-hidden="true">{msg === 'Copied' ? 'Copied' : 'Copy'}</em>
      </button>
      <span className="tip" role="status">
        {msg}
      </span>
    </span>
  );
}

export default function App() {
  return (
    <>
      <header className="bar">
        <a href="#top" className="wordmark" aria-label="crosstalk">
          <img src={`${import.meta.env.BASE_URL}crosstalk-logo.svg`} alt="" />
        </a>
        <nav>
          <a href="#start">Get started</a>
          <a href={EPODE}>epode.studio</a>
          <a href={GITHUB} className="pill">
            GitHub
          </a>
        </nav>
      </header>

      <main id="top">
        <section className="hero">
          <h1>The open-source middle manager for Claude Code.</h1>
          <p className="lede">
            It passes news between your agents and your team’s, keeps track of who is doing what, and brings you only what needs you. Across computers, end-to-end encrypted, with no app.
          </p>
        </section>

        <section aria-label="Today and with crosstalk">
          <div className="moments">
            {moments.map((m) => (
              <article key={m.title} className="moment">
                <span className="overline">{m.title}</span>
                <div className="pair">
                  <div className="tile side before">
                    <span className="label">Today</span>
                    <Scene rows={m.before.scene} />
                    <p className="then">{m.before.then}</p>
                  </div>
                  <div className="tile side after">
                    <span className="label is-blue">With crosstalk</span>
                    <Scene rows={m.after.scene} />
                  </div>
                </div>
              </article>
            ))}
          </div>
          <ul className="facts">
            {facts.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="compare-h">
          <h2 id="compare-h">Compared with the alternatives</h2>
          <div className="compare-wrap">
            <table className="compare">
              <thead>
                <tr>
                  <td />
                  {compare.cols.map((c, i) => (
                    <th key={c} scope="col" className={i === 0 ? 'us' : undefined}>
                      {c}
                      {compare.examples[i] && <small>{compare.examples[i]}</small>}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {compare.rows.map(([q, ...cells]) => (
                  <tr key={q}>
                    <th scope="row">{q}</th>
                    {cells.map((c, i) => (
                      <td key={i} className={i === 0 ? 'us' : undefined}>
                        {c}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section id="start">
          <h2>Get started</h2>
          <ol className="steps">
            {steps.map((step, i) => (
              <li key={step.title} className="tile">
                <span className="num">{i + 1}</span>
                <h3>{step.title}</h3>
                <Copyable text={step.command ?? step.prompt} kind={step.command ? 'code' : 'prompt'} />
              </li>
            ))}
            <li className="tile hint">
              <p>Teammates install nothing. Turn it on for a repo once, and whoever clones it has it.</p>
            </li>
          </ol>
        </section>

        <section>
          <h2>Then just ask</h2>
          <div className="prompt-list">
            {prompts.map((p) => (
              <Copyable key={p} text={p} kind="prompt" />
            ))}
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="footer-cols">
          <div>
            <span className="overline">For developers</span>
            <ul>
              <li>
                <a href={README}>How it works</a>
              </li>
              <li>
                <a href={GITHUB}>GitHub</a>
              </li>
            </ul>
          </div>
          <div>
            <span className="overline">Needs</span>
            <p>Claude Code, Codex, Cursor or another coding agent.</p>
          </div>
          <div>
            <span className="overline">Made by</span>
            <p>
              <a href={EPODE}>epode</a>. Free and open source.
            </p>
          </div>
        </div>
        <a href={EPODE} className="footer-mark" aria-label="epode">
          <img src={`${import.meta.env.BASE_URL}epode-wordmark.svg`} alt="" />
        </a>
      </footer>
    </>
  );
}
