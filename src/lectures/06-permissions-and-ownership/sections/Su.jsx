import { AnimatePresence, motion } from 'framer-motion'
import { useState } from 'react'
import { Reveal, Section, Step } from '../../../design-system'
import { ran } from './permSim'
import Terminal from './Terminal'
import TermWin, { Cmd, Out } from './TermWin'

/* ---------- su vs sudo ---------- */

const compare = [
  {
    cmd: 'su',
    name: 'switch user',
    icon: '🔁',
    rows: [
      ['What it does', 'Opens a new shell as another user. You stay them until you type exit.'],
      ['Password asked', 'That user’s password'],
      ['Typical use', 'su - demo: work as demo for a while'],
    ],
  },
  {
    cmd: 'sudo',
    name: 'superuser do',
    icon: '⚡',
    rows: [
      ['What it does', 'Runs one command as root, then you’re back to yourself.'],
      ['Password asked', 'Your own password'],
      ['Typical use', 'sudo apt update: one admin job'],
    ],
  },
]

/* ---------- Shells inside shells: su and sudo -i stack up, exit goes back one ---------- */

const HOMES = { student: '/home/student', demo: '/home/demo', root: '/root' }
const START = [{ user: 'student', path: HOMES.student }]
// The prompt shows ~ only when you are in your own home folder.
const short = (s) => (s.path === HOMES[s.user] ? '~' : s.path)

function ShellStack() {
  const [stack, setStack] = useState(START)
  const [log, setLog] = useState([])
  const top = stack[stack.length - 1]
  const type = (cmd, next, out = []) => {
    setLog((l) => [...l, { cmd, user: top.user, cwd: short(top) }, ...out].slice(-9))
    setStack(next)
  }
  const actions = [
    {
      cmd: 'su - demo',
      note: 'demo, in demo’s home',
      ok: top.user !== 'demo',
      go: () => type('su - demo', [...stack, { user: 'demo', path: HOMES.demo }], top.user === 'root' ? [] : [{ out: 'Password:', kind: 'dim' }]),
    },
    {
      cmd: 'su demo',
      note: 'demo, same folder as before',
      ok: top.user !== 'demo',
      go: () => type('su demo', [...stack, { user: 'demo', path: top.path }], top.user === 'root' ? [] : [{ out: 'Password:', kind: 'dim' }]),
    },
    {
      cmd: 'sudo -i',
      note: 'root, the Ubuntu way',
      ok: top.user === 'student',
      go: () => type('sudo -i', [...stack, { user: 'root', path: HOMES.root }], [{ out: '[sudo] password for student:', kind: 'dim' }]),
    },
    {
      cmd: 'whoami',
      note: 'who am I right now?',
      ok: true,
      go: () => type('whoami', stack, [{ out: top.user }]),
    },
    {
      cmd: 'exit',
      note: 'back one level',
      ok: stack.length > 1,
      go: () => type('exit', stack.slice(0, -1), [{ out: 'logout' }]),
    },
  ]
  return (
    <div className="l6-stack">
      <div className="l6-stack-btns" role="group" aria-label="Commands to type">
        {actions.map((a) => (
          <button key={a.cmd} type="button" className="l6-cmdbtn" onClick={a.go} disabled={!a.ok}>
            <b>{a.cmd}</b>
            <small>{a.note}</small>
          </button>
        ))}
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={() => {
            setStack(START)
            setLog([])
          }}
        >
          ↺ Start again
        </button>
      </div>
      <div className="l6-stack-right">
        <div className="l6-stack-layers" aria-live="polite">
          <AnimatePresence initial={false}>
            {stack.map((s, i) => (
              <motion.div
                key={i + s.user}
                className={`l6-layer ${i === stack.length - 1 ? 'is-top' : ''} is-${s.user}`}
                style={{ marginLeft: i * 22 }}
                initial={{ opacity: 0, x: 30 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 30 }}
              >
                <span>Shell {i + 1}</span>
                <strong>{s.user}</strong>
                {i === stack.length - 1 && <em>you are here</em>}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
        <TermWin user={top.user} cwd={short(top)} className="l6-stack-term">
          {log.length === 0 && <Out kind="dim"># Click a command on the left.</Out>}
          {log.map((l, i) =>
            l.cmd ? (
              <Cmd key={i} user={l.user} cwd={l.cwd}>
                {l.cmd}
              </Cmd>
            ) : (
              <Out key={i} kind={l.kind}>
                {l.out}
              </Out>
            ),
          )}
        </TermWin>
      </div>
    </div>
  )
}

/* ---------- The prompt tells you who you are: $ vs # ---------- */

const prompts = [
  {
    k: 'user',
    title: 'You, a normal user',
    parts: [
      ['student', 'u', 'who you are'],
      ['@laptop', 'h', 'the computer'],
      [':~', 'd', 'where you are (~ = your home)'],
      ['$', 'sign', 'normal user: safe'],
    ],
  },
  {
    k: 'root',
    title: 'root, the administrator',
    parts: [
      ['root', 'u', 'who you are: root!'],
      ['@laptop', 'h', 'the computer'],
      [':~', 'd', 'root’s home (/root)'],
      ['#', 'sign', 'careful: anything goes'],
    ],
  },
]

function PromptCompare() {
  return (
    <div className="l6-pc">
      <p className="l6-pc-head">Look at the prompt: it always tells you who you are</p>
      <div className="l6-pc-cards">
        {prompts.map((p) => (
          <div key={p.k} className={`l6-pc-card is-${p.k}`}>
            <p className="l6-pc-title">
              <span aria-hidden="true">{p.k === 'root' ? '⚠️' : '🧑‍💻'}</span> {p.title}
            </p>
            <p className="l6-pc-line" aria-label={p.parts.map(([t]) => t).join('')}>
              {p.parts.map(([t, c]) => (
                <span key={c} className={`l6-pc-${c}`}>
                  {t}
                </span>
              ))}
            </p>
            <ul className="l6-pc-parts">
              {p.parts.map(([t, c, say]) => (
                <li key={c} className={c === 'sign' ? 'is-sign' : ''}>
                  <code className={`l6-pc-${c}`}>{t.replace(/^[@:]/, '')}</code>
                  <span>{say}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  )
}

const forms = [
  ['su - demo', 'Become demo in a fresh login: demo’s home folder, demo’s settings. The - is the usual choice.'],
  ['su demo', 'Become demo but stay in your folder with your settings.'],
  ["su -c 'ls -l ~' demo", 'Run just one command as demo, then come straight back. Put the command in quotes.'],
  ['su -', 'Become root. On Ubuntu this fails: root has no password, so nobody can log in as root.'],
  ['sudo -i', 'The Ubuntu way to get a root shell (sudo su - does the same). The prompt ends in #.'],
  ['exit', 'Leave the shell you’re in and go back to the one before.'],
]

const suTasks = [
  { label: 'Check what you may run with sudo', hint: 'sudo -l', done: (st) => ran(st, /^sudo\s+-l$/) },
  { label: 'Try to become root with su (watch it fail on Ubuntu)', hint: 'su -', done: (st) => ran(st, /^su\s+-$/, false) },
  { label: 'Become root the Ubuntu way: look, the prompt ends in #', hint: 'sudo -i', done: (st) => st.user === 'root' },
  {
    label: 'As root, read /root/secret.txt',
    hint: 'cat /root/secret.txt',
    done: (st) => st.events.some((e) => e.user === 'root' && e.ok && /^cat\s+\/root\/secret\.txt$/.test(e.line)),
  },
  { label: 'Go back to being student', hint: 'exit', done: (st) => st.events.some((e) => e.user === 'root' && /^exit$/.test(e.line)) && st.user === 'student' },
  { label: 'Become demo in a fresh login, then check with whoami', hint: 'su - demo', done: (st) => st.events.some((e) => e.user === 'demo' && e.line === 'whoami') },
  {
    label: 'Back as student, run one command as demo without staying demo',
    hint: "su -c 'ls -l ~' demo",
    done: (st) => st.events.some((e) => e.user === 'student' && e.ok && /^su\s+-c\s/.test(e.line)),
  },
]

export default function Su() {
  return (
    <Section
      id="su"
      eyebrow="Part 6 · su"
      title="su: become another user for a while"
      intro="sudo borrows root’s power for one command. su (switch user) starts a whole new shell as someone else, until you type exit."
      tone="alt"
      steps={3}
    >
      <p className="l6-main">su and sudo both change who you are, in different ways.</p>
      <div className="l6-su-compare">
        {compare.map((c, k) => (
          <Reveal key={c.cmd} delay={k * 0.08} className="l6-su-card">
            <p className="l6-su-head">
              <span aria-hidden="true">{c.icon}</span> <code>{c.cmd}</code> <small>{c.name}</small>
            </p>
            <dl>
              {c.rows.map(([t, v]) => (
                <div key={t}>
                  <dt>{t}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        ))}
      </div>
      <Step n={1}>
        <p className="l6-main">Click the commands: each su opens a shell inside a shell, and exit goes back one.</p>
        <ShellStack />
        <PromptCompare />
      </Step>
      <Step n={2}>
        <p className="l6-main">Six ways to type it, and what each one does.</p>
        <ul className="l6-forms">
          {forms.map(([c, d]) => (
            <li key={c}>
              <code>{c}</code>
              <span>{d}</span>
            </li>
          ))}
        </ul>
      </Step>
      <Step n={3}>
        <p className="l6-main">Try it: switch users, then get back safely.</p>
        <Terminal
          tasks={suTasks}
          welcome={['You are student. Passwords you type here are invisible, just like on real Linux.', 'Start with: sudo -l']}
          label="su practice terminal: type a command"
          win="🎉 You can switch users and get back safely!"
        />
        <p className="small">Can’t get into a folder as demo? Of course: demo has demo’s permissions, not yours. Try ls /home/student while you are demo.</p>
      </Step>
    </Section>
  )
}
