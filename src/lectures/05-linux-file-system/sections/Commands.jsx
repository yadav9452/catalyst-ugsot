import { AnimatePresence, motion } from 'framer-motion'
import { useState } from 'react'
import { Reveal, Section, Step } from '../../../design-system'
import { HOME, makeFs, run } from './fsSim'
import { Prompt } from './TermWin'

// What a command is, between Paths and the . .. ~ shortcuts (The Linux Command Line, ch. 1–3).

/* ---------- The prompt, part by part: tap one to learn its name ---------- */

const promptParts = [
  { t: 'student', c: 'u', label: 'you', name: 'Your username', what: 'The user who is logged in: you.' },
  { t: '@', c: 'at', label: 'at', name: 'The at sign', what: 'Read it as “at”: student at laptop.' },
  { t: 'laptop', c: 'h', label: 'computer', name: 'The computer’s name', what: 'The name of this machine. On a server you’d see its name instead, like web-01.' },
  { t: ':', c: 'at', label: '', name: 'The colon', what: 'Just a separator between the computer’s name and the folder.' },
  {
    t: '~',
    c: 'd',
    label: 'home',
    name: 'The tilde (say “TIL-duh”)',
    what: 'Short for your home folder, /home/student. This part shows the folder you are in, so it changes when you move, e.g. to /var/log.',
  },
  {
    t: '$',
    c: 's',
    label: 'ready',
    name: 'The dollar sign',
    what: 'Means “ready, type your command”, and that you are a normal user. If you see # instead, you are root, the admin: be careful.',
  },
]

function PromptParts() {
  const [on, setOn] = useState(null)
  const p = on === null ? null : promptParts[on]
  return (
    <div className="l5-pp">
      <div className="l5-pw-prompt l5-pp-line" role="group" aria-label="The prompt: tap a part">
        {promptParts.map((x, i) => (
          <button
            key={i}
            type="button"
            aria-pressed={on === i}
            className={`l5-pp-part l5-pw-part ${x.c} ${on === i ? 'is-on' : ''}`}
            onClick={() => setOn(i)}
          >
            {x.t}
            <small>{x.label || ' '}</small>
          </button>
        ))}
      </div>
      <div className="l5-pp-info" aria-live="polite">
        <AnimatePresence mode="wait">
          {p ? (
            <motion.p key={on} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              <code>{p.t}</code> <strong>{p.name}.</strong> {p.what}
            </motion.p>
          ) : (
            <motion.p key="hint" className="l5-muted" exit={{ opacity: 0 }}>
              Tap any part of the prompt to see what it’s called and what it means.
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

/* Terminal log shared by both demos: each entry is one command and its output. */
function Log({ log, empty, onReset }) {
  return (
    <div className="l5-tty">
      <p className="l5-tw-bar">
        <span className="l5-dots" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <span className="l5-tw-title">student@laptop: ~</span>
        {onReset && (
          <button type="button" className="l5-tty-reset" onClick={onReset}>
            ↺ Reset
          </button>
        )}
      </p>
      <div className="l5-tty-body is-static l5-pw-log" aria-live="polite">
        {log.length ? (
          <>
            {log.map((l, i) => (
              <div key={i}>
                <p className="l5k-cmd">
                  <Prompt cwd={l.p} /> {l.cmd}
                </p>
                {l.out.map((o, k) => (
                  <p key={k} className={`l5k-${o.k}`}>
                    {o.t}
                  </p>
                ))}
              </div>
            ))}
            <p className="l5k-cmd">
              <Prompt cwd={log[log.length - 1].next} /> <span className="l5-tw-cursor" aria-hidden="true" />
            </p>
          </>
        ) : (
          <p className="l5k-dim">{empty}</p>
        )}
      </div>
    </div>
  )
}

/* ---------- 1. Your first commands ---------- */

const first = [
  ['whoami', 'who am I?'],
  ['date', 'today’s date'],
  ['echo Hello', 'say something'],
  ['ls', 'list my files'],
  ['clear', 'clean the screen'],
]

function FirstCommands() {
  const [log, setLog] = useState([])
  function go(cmd) {
    if (cmd === 'clear') return setLog([])
    const out = cmd === 'date' ? [{ t: 'Fri Nov 27 10:15:02 IST 2026', k: 'out' }] : run(cmd, { cwd: HOME, fs: makeFs(), prev: null }).out
    setLog((l) => [...l, { p: '~', next: '~', cmd, out }].slice(-4))
  }
  return (
    <div className="l5-pw">
      <p className="l5-pw-caption">
        This line is the <strong>prompt</strong>. It means: “ready, type a command”.
      </p>
      <PromptParts />
      <div className="l5-pw-btns" role="group" aria-label="Run a command">
        {first.map(([c, d]) => (
          <button key={c} type="button" className="l5-cmdbtn" onClick={() => go(c)}>
            {c}
            <small>{d}</small>
          </button>
        ))}
      </div>
      <Log log={log} onReset={() => setLog([])} empty="Click a command. It appears after the $, the result shows below, and a new prompt waits for the next one." />
    </div>
  )
}

/* ---------- 2. Every command has the same shape ---------- */

const shapes = [
  {
    line: 'ls',
    parts: [['ls', 'Command', 'what to do: list the files here']],
    note: 'Just a command. No option, no argument.',
  },
  {
    line: 'ls -l',
    parts: [
      ['ls', 'Command', 'what to do: list'],
      ['-l', 'Option', 'how to do it: as a long list with details'],
    ],
    note: 'Options start with a dash (-). They change how the command works.',
  },
  {
    line: 'ls -l /var/log',
    parts: [
      ['ls', 'Command', 'what to do: list'],
      ['-l', 'Option', 'how: long list'],
      ['/var/log', 'Argument', 'what to do it to: this folder'],
    ],
    note: 'The argument is the thing the command works on.',
  },
  {
    line: 'cp -r site backup',
    parts: [
      ['cp', 'Command', 'what to do: copy'],
      ['-r', 'Option', 'how: copy a folder and everything in it'],
      ['site', 'Argument', 'copy this…'],
      ['backup', 'Argument', '…to here'],
    ],
    note: 'Some commands take two arguments: from where, and to where.',
  },
]

function CmdAnatomy() {
  const [ex, setEx] = useState(2)
  const [on, setOn] = useState(0)
  const s = shapes[ex]
  const part = s.parts[Math.min(on, s.parts.length - 1)]
  const kindClass = { Command: 'k0', Option: 'k1', Argument: 'k2' }
  return (
    <div className="l5-ca">
      <div className="l5-sc-btns" role="group" aria-label="Example command">
        {shapes.map((x, i) => (
          <button
            key={x.line}
            type="button"
            aria-pressed={ex === i}
            className={`l5-sc-btn ${ex === i ? 'is-on' : ''}`}
            onClick={() => {
              setEx(i)
              setOn(0)
            }}
          >
            {x.line}
          </button>
        ))}
      </div>
      <div className="l5-ca-line" role="group" aria-label="Parts of the command: tap one">
        <Prompt />
        {s.parts.map(([t, k], i) => (
          <button key={t + i} type="button" aria-pressed={on === i} className={`l5-ca-part ${kindClass[k]} ${on === i ? 'is-on' : ''}`} onClick={() => setOn(i)}>
            {t}
            <small>{k}</small>
          </button>
        ))}
      </div>
      <p className="l5-ca-say" aria-live="polite">
        <code>{part[0]}</code> is the <strong>{part[1].toLowerCase()}</strong>: {part[2]}.
      </p>
      <p className="l5-ca-note">{s.note}</p>
    </div>
  )
}

/* ---------- Worked example: make a folder ---------- */

const mkParts = [
  ['mkdir', 'Command', 'k0', 'what to do: make a directory (a folder)'],
  ['website', 'Argument', 'k2', 'the name of the new folder'],
]

function MakeFolder() {
  const [on, setOn] = useState(0)
  const [ran, setRan] = useState(false)
  const before = run('ls', { cwd: HOME, fs: makeFs(), prev: null }).out
  const made = run('mkdir website', { cwd: HOME, fs: makeFs(), prev: null })
  const after = run('ls', { cwd: HOME, fs: made.fs, prev: null }).out
  const p = mkParts[on]
  return (
    <div className="l5-mf">
      <div className="l5-ca-line" role="group" aria-label="Parts of mkdir website: tap one">
        <Prompt />
        {mkParts.map(([t, k, c], i) => (
          <button key={t} type="button" aria-pressed={on === i} className={`l5-ca-part ${c} ${on === i ? 'is-on' : ''}`} onClick={() => setOn(i)}>
            {t}
            <small>{k}</small>
          </button>
        ))}
      </div>
      <p className="l5-ca-say" aria-live="polite">
        <code>{p[0]}</code> is the <strong>{p[1].toLowerCase()}</strong>: {p[3]}. No option is needed here.
      </p>
      <div className="l5-mf-run">
        <button type="button" className="btn btn-primary btn-sm" onClick={() => setRan(true)} disabled={ran}>
          ▶ Run mkdir website
        </button>
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => setRan(false)} disabled={!ran}>
          ↺ Reset
        </button>
      </div>
      <div className="l5-tty">
        <p className="l5-tw-bar">
          <span className="l5-dots" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <span>student@laptop: ~</span>
        </p>
        <div className="l5-tty-body is-static" aria-live="polite">
          <p className="l5k-cmd">
            <Prompt /> ls
          </p>
          {before.map((o, i) => (
            <p key={i} className="l5k-out">
              {o.t}
            </p>
          ))}
          {ran && (
            <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>
              <p className="l5k-cmd">
                <Prompt /> mkdir website
              </p>
              <p className="l5k-cmd">
                <Prompt /> ls
              </p>
              {after.map((o, i) => (
                <p key={i} className="l5k-out">
                  {o.t.split('website').map((bit, k, arr) => (
                    <span key={k}>
                      {bit}
                      {k < arr.length - 1 && <b className="l5-mf-new">website</b>}
                    </span>
                  ))}
                </p>
              ))}
            </motion.div>
          )}
        </div>
      </div>
      <p className="l5-ca-note" aria-live="polite">
        {ran
          ? 'mkdir prints nothing when it works. ls shows the new website folder.'
          : 'Press Run. Silence means success: mkdir prints nothing when it works.'}
      </p>
    </div>
  )
}

/* ---------- 2. Real prompts: your laptop (WSL) and a cloud server ---------- */

const realPrompts = [
  {
    k: 'wsl',
    tab: 'Your laptop (Ubuntu on Windows)',
    lines: [
      [
        { t: 'student', c: 'u', name: 'Username', what: 'Your Linux username. You chose it when you installed Ubuntu.' },
        { t: '@', c: 'at', name: 'At sign', what: 'Read it as “at”: student at LAPTOP-7H2K.' },
        { t: 'LAPTOP-7H2K', c: 'h', name: 'Computer name', what: 'Your Windows computer’s name. Yours will be different.' },
        { t: ':', c: 'at', name: 'Colon', what: 'A separator between the computer’s name and the folder.' },
        { t: '~', c: 'd', name: 'Tilde: home folder', what: 'You are in your home folder, /home/student.' },
        { t: '$', c: 's', name: 'Dollar sign', what: 'Ready, normal user. Root would show #.' },
      ],
    ],
    sum: 'This is what you’ll see when you open Ubuntu on your own laptop. Only the computer name will be different.',
  },
  {
    k: 'server',
    tab: 'Cloud server (Ubuntu)',
    lines: [
      [
        { t: 'ubuntu', c: 'u', name: 'Username', what: 'On many cloud servers (for example AWS) the default user is called ubuntu.' },
        { t: '@', c: 'at', name: 'At sign', what: 'Read it as “at”: ubuntu at dev.' },
        { t: 'dev', c: 'h', name: 'Server name', what: 'This server is called dev (short for development).' },
        { t: ':', c: 'at', name: 'Colon', what: 'A separator between the server’s name and the folder.' },
        { t: '~', c: 'd', name: 'Tilde: home folder', what: 'Here, home is /home/ubuntu.' },
        { t: '$', c: 's', name: 'Dollar sign', what: 'Ready, normal user.' },
        { gap: true },
        { t: 'cd /', c: 'cmd', name: 'The command', what: 'cd / means “go to the top of the tree”. Then press Enter.' },
      ],
      [
        { t: 'ubuntu', c: 'u', name: 'Username', what: 'Still the same user.' },
        { t: '@', c: 'at', name: 'At sign', what: 'Read it as “at”.' },
        { t: 'dev', c: 'h', name: 'Server name', what: 'Still the same server.' },
        { t: ':', c: 'at', name: 'Colon', what: 'Separator.' },
        { t: '/', c: 'd changed', name: 'Folder you are in: /', what: 'The ~ changed to / because cd / moved you to the top of the tree. The prompt follows you.' },
        { t: '$', c: 's', name: 'Dollar sign', what: 'Ready for the next command.' },
      ],
    ],
    sum: 'Line 1: you are home (~) and type cd /. Line 2: a new prompt, and the folder part now says /.',
  },
]

function RealPrompts() {
  const [tab, setTab] = useState(0)
  const [pick, setPick] = useState(null) // [line, part]
  const ex = realPrompts[tab]
  const part = pick ? ex.lines[pick[0]][pick[1]] : null
  return (
    <div className="l5-rp">
      <div className="l5-sc-btns" role="tablist" aria-label="Where the prompt is from">
        {realPrompts.map((x, i) => (
          <button
            key={x.k}
            type="button"
            role="tab"
            aria-selected={tab === i}
            className={`l5-sc-btn ${tab === i ? 'is-on' : ''}`}
            onClick={() => {
              setTab(i)
              setPick(null)
            }}
          >
            {x.tab}
          </button>
        ))}
      </div>
      <div className="l5-rp-screen" role="group" aria-label="Prompt: tap a part">
        {ex.lines.map((line, li) => (
          <div key={li} className="l5-rp-line">
            {line.map((x, pi) =>
              x.gap ? (
                <span key={pi} className="l5-rp-gap" aria-hidden="true" />
              ) : (
                <button
                  key={pi}
                  type="button"
                  aria-pressed={!!pick && pick[0] === li && pick[1] === pi}
                  className={`l5-pp-part l5-pw-part ${x.c} ${pick && pick[0] === li && pick[1] === pi ? 'is-on' : ''}`}
                  onClick={() => setPick([li, pi])}
                >
                  {x.t}
                </button>
              ),
            )}
          </div>
        ))}
      </div>
      <div className="l5-pp-info" aria-live="polite">
        {part ? (
          <p>
            <code>{part.t}</code> <strong>{part.name}.</strong> {part.what}
          </p>
        ) : (
          <p className="l5-muted">Tap any part of the prompt.</p>
        )}
      </div>
      <p className="l5-ca-note">{ex.sum}</p>
    </div>
  )
}

/* ---------- 3. Mac and Linux are cousins: the same commands work on both ---------- */

const both = [
  {
    cmd: 'pwd',
    linux: ['/home/student'],
    mac: ['/Users/student'],
    macOk: true,
    title: 'Works on both',
    note: 'Only the home folder’s place differs: /home on Linux, /Users on a Mac.',
  },
  { cmd: 'ls', linux: ['notes.txt  projects'], mac: ['notes.txt  projects'], macOk: true, title: 'Works on both', note: 'Same command, same result.' },
  { cmd: 'mkdir website', linux: [], mac: [], macOk: true, title: 'Works on both', note: 'No message means it worked.' },
  { cmd: 'cat notes.txt', linux: ['Buy milk'], mac: ['Buy milk'], macOk: true, title: 'Works on both', note: 'Same command, same result.' },
  {
    cmd: 'apt install tree',
    linux: ['Reading package lists... Done'],
    mac: ['zsh: command not found: apt'],
    macOk: false,
    title: 'Linux only',
    note: 'apt installs apps on Ubuntu. A Mac uses Homebrew (brew) instead.',
  },
]

function FamWindow({ os, kind, prompt, cmd, out, ok, differs }) {
  return (
    <div className={`l5-fam-win is-${kind}`}>
      <div className="l5-fam-bar">
        <span className="l5-fam-dots" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <span className="l5-fam-os">{os}</span>
        <span className={`l5-fam-chip ${ok ? 'is-ok' : 'is-no'}`}>{ok ? '✓ works' : '✗ not found'}</span>
      </div>
      <pre className="l5-fam-body">
        <span className="l5-fam-prompt">{prompt}</span> <span className="l5-fam-cmd">{cmd}</span>
        {out.length ? (
          out.map((l) => (
            <span key={l} className={`l5-fam-out ${!ok ? 'is-err' : differs ? 'is-diff' : ''}`}>
              {'\n'}
              {l}
            </span>
          ))
        ) : (
          <span className="l5-fam-out is-none">{'\n'}(nothing printed)</span>
        )}
      </pre>
    </div>
  )
}

function SameFamily() {
  const [on, setOn] = useState(0)
  const c = both[on]
  const differs = c.linux.join() !== c.mac.join()
  return (
    <div className="l5-fam">
      <div className="l5-fam-top">
        <div className="l5-fam-tree" role="img" aria-label="Family tree: UNIX is the parent of macOS and Linux">
          <span className="l5-fam-root">
            UNIX <small>1969</small>
          </span>
          <span className="l5-fam-kids">
            <span>🍎 macOS</span>
            <span>🐧 Linux</span>
          </span>
        </div>
        <div className="l5-fam-say">
          <p>
            macOS and Linux are both <strong>Unix-like</strong>: they copy the design of UNIX, an operating system from 1969. That’s why most Linux commands
            also work in the Mac Terminal.
          </p>
          <ul className="l5-fam-terms">
            <li>
              <strong>POSIX</strong> A shared rulebook for how commands, files and paths work. Both follow it, so <code>ls</code>, <code>cd</code> and{' '}
              <code>mkdir</code> behave the same.
            </li>
            <li>
              <strong>Shell</strong> The program that reads what you type (Lecture 4). Ubuntu uses <code>bash</code>, a Mac uses <code>zsh</code>: different
              shells, same basic commands.
            </li>
            <li>
              <strong>Kernel</strong> The core that talks to the hardware. Linux has the Linux kernel; macOS has its own, called Darwin (remember{' '}
              <code>uname</code>). That’s why some tools differ, like <code>apt</code>, which is Linux only.
            </li>
          </ul>
        </div>
      </div>
      <p className="eyebrow l5-fam-pick">Tap a command to run it on both</p>
      <div className="l5-fam-btns" role="group" aria-label="Pick a command">
        {both.map((x, i) => (
          <button key={x.cmd} type="button" aria-pressed={on === i} className={`l5-fam-btn ${on === i ? 'is-on' : ''}`} onClick={() => setOn(i)}>
            <code>{x.cmd}</code>
            <span className={x.macOk ? 'is-ok' : 'is-no'}>{x.macOk ? '✓ both' : '✗ Linux only'}</span>
          </button>
        ))}
      </div>
      <AnimatePresence mode="wait">
        <motion.div
          key={c.cmd}
          className="l5-fam-run"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.2 }}
        >
          <div className="l5-fam-screens">
            <FamWindow os="Ubuntu" kind="ubuntu" prompt="student@laptop:~$" cmd={c.cmd} out={c.linux} ok differs={differs} />
            <FamWindow os="Mac Terminal" kind="mac" prompt="student@MacBook-Air ~ %" cmd={c.cmd} out={c.mac} ok={c.macOk} differs={differs} />
          </div>
          <div className={`l5-fam-verdict ${c.macOk ? 'is-ok' : 'is-no'}`} aria-live="polite">
            <span className="l5-fam-icon" aria-hidden="true">
              {c.macOk ? '✓' : '✗'}
            </span>
            <p>
              <strong>{c.title}.</strong> {c.note}
            </p>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

export default function Commands() {
  return (
    <Section
      id="commands"
      eyebrow="Before we start · Commands"
      title="What is a command?"
      intro="A command is an instruction you type for the computer, like ls (“list my files”). You type it at the prompt, press Enter, and the computer shows the result."
      tone="alt"
      steps={2}
    >
      <h3 className="sub l5-first-sub">Try your first commands</h3>
      <Reveal>
        <FirstCommands />
      </Reveal>
      <Step n={1}>
        <h3 className="sub">Prompts look a little different on each computer</h3>
        <RealPrompts />
        <h3 className="sub">Have a Mac? Most commands are the same</h3>
        <SameFamily />
      </Step>
      <Step n={2}>
        <h3 className="sub">Every command has the same shape</h3>
        <p className="l5-ca-shape">
          <span className="k0">command</span> <span className="k1">-option</span> <span className="k2">argument</span>
        </p>
        <dl className="l5-ca-say">
          <div>
            <dt className="k0">command</dt>
            <dd>
              <strong>What to do.</strong> The name of the program you run. It always comes first.
              <span className="l5-ca-eg">
                <code>ls</code> lists files · <code>mkdir</code> makes a folder · <code>cp</code> copies
              </span>
            </dd>
          </div>
          <div>
            <dt className="k1">-option</dt>
            <dd>
              <strong>How to do it.</strong> It starts with a dash and changes how the command works. You can leave it out.
              <span className="l5-ca-eg">
                <code>ls -l</code> shows details · <code>ls -a</code> shows hidden files · <code>ls -la</code> does both
              </span>
            </dd>
          </div>
          <div>
            <dt className="k2">argument</dt>
            <dd>
              <strong>What to do it to.</strong> The file or folder the command works on. Some commands need two: from where, and to where.
              <span className="l5-ca-eg">
                <code>ls Documents</code> lists the Documents folder · <code>cp notes.txt backup</code> copies notes.txt into backup
              </span>
            </dd>
          </div>
        </dl>
        <p className="l5-ca-space">A space goes between each part, and the order is always the same: command, then options, then arguments.</p>
        <CmdAnatomy />
        <h3 className="sub">Example: make a folder</h3>
        <MakeFolder />
      </Step>
    </Section>
  )
}
