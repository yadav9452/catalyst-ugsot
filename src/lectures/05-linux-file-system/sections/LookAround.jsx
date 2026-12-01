import { AnimatePresence, motion } from 'framer-motion'
import { useState } from 'react'
import { Callout, OsKeys, Reveal, Section, Step } from '../../../design-system'
import { fileManagerKeys } from '../../../course/shortcuts'
import { SYSLOG_LINES as logLines } from './fsSim'
import TermWin, { Cmd, Out } from './TermWin'
import { LiveTerminal } from './InTerminal'
import CmdSyntax from './CmdSyntax'

// Part 6 follows The Linux Command Line (William Shotts), chapter 3 “Exploring the System”.

/* ---------- 3. ls options (Table 3-1 in the book) ---------- */

const D = true
const home = [
  // name, folder?, size in bytes, date shown, sort time
  ['.', D, 4096, 'Nov 27 09:14', 9],
  ['..', D, 4096, 'Nov 10 08:00', 1],
  ['.bashrc', false, 3771, 'Nov 10 08:00', 2],
  ['.profile', false, 807, 'Nov 10 08:00', 3],
  ['Documents', D, 4096, 'Nov 20 16:40', 5],
  ['notes.txt', false, 42, 'Nov 27 09:14', 8],
  ['photo.jpg', false, 2483112, 'Nov 25 18:02', 7],
  ['projects', D, 4096, 'Nov 26 11:30', 6],
  ['report.pdf', false, 183402, 'Nov 18 10:05', 4],
  ['song.mp3', false, 5242880, 'Nov 22 21:47', 4.5],
]
const inside = {
  Documents: [['cv.pdf', false, 91234, 'Nov 20 16:40', 5]],
  projects: [['portfolio', D, 4096, 'Nov 26 11:30', 6]],
}

function human(n) {
  if (n < 1024) return String(n)
  const units = ['K', 'M', 'G']
  let v = n
  let u = -1
  while (v >= 1024 && u < units.length - 1) {
    v /= 1024
    u++
  }
  return (v < 10 ? (Math.ceil(v * 10) / 10).toFixed(1) : String(Math.ceil(v))) + units[u]
}

const lsFlags = [
  ['l', 'long: details'],
  ['a', 'all: hidden too'],
  ['h', 'human sizes: 2.4M'],
  ['t', 'newest first'],
  ['S', 'biggest first'],
  ['r', 'reverse order'],
  ['F', 'add / to folders'],
  ['R', 'folders inside too'],
]

function listing(items, f) {
  let xs = items.filter(([n]) => f.includes('a') || !n.startsWith('.'))
  xs = [...xs].sort((a, b) => (a[0] < b[0] ? -1 : 1))
  if (f.includes('t')) xs.sort((a, b) => b[4] - a[4])
  else if (f.includes('S')) xs.sort((a, b) => b[2] - a[2])
  if (f.includes('r')) xs.reverse()
  const name = ([n, dir]) => n + (dir && f.includes('F') ? '/' : '')
  if (!f.includes('l')) return [{ cols: xs.map((x) => ({ t: name(x), dir: x[1] })) }]
  return xs.map((x) => ({
    t: `${x[1] ? 'drwxr-xr-x 2' : '-rw-r--r-- 1'} student student ${(f.includes('h') ? human(x[2]) : String(x[2])).padStart(f.includes('h') ? 4 : 7)} ${x[3]} `,
    name: name(x),
    dir: x[1],
  }))
}

function LsLab() {
  const [flags, setFlags] = useState(['l'])
  const toggle = (f) => setFlags((x) => (x.includes(f) ? x.filter((y) => y !== f) : [...x, f]))
  const order = lsFlags.map(([f]) => f).filter((f) => flags.includes(f))
  const cmd = `ls${order.length ? ' -' + order.join('') : ''}`
  const blocks = [{ label: null, rows: listing(home, flags) }]
  if (flags.includes('R')) Object.entries(inside).forEach(([d, items]) => blocks.push({ label: `./${d}:`, rows: listing(items, flags) }))
  const note =
    flags.includes('h') && !flags.includes('l')
      ? '-h only changes the sizes, and sizes only show with -l. Switch on -l.'
      : flags.includes('t') && flags.includes('S')
        ? '-t and -S both sort: -t wins here.'
        : ''
  return (
    <div className="l5-ls">
      <div className="l5-ls-ctl">
        {lsFlags.map(([f, tip]) => (
          <button key={f} type="button" className={`l5-chip ${flags.includes(f) ? 'is-on' : ''}`} onClick={() => toggle(f)} aria-pressed={flags.includes(f)}>
            -{f}
            <small>{tip}</small>
          </button>
        ))}
      </div>
      <div className="l5-tty">
        <div className="l5-tty-bar">
          <span className="l5-dots" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <span>student@laptop: ~</span>
          <button type="button" className="l5-tty-reset" onClick={() => setFlags(['l'])}>
            ↺ Reset
          </button>
        </div>
        <div className="l5-tty-body is-static" aria-live="polite">
          <Cmd>{cmd}</Cmd>
          {blocks.map((b, i) => (
            <div key={i}>
              {b.label && <p className="l5k-out l5-ls-label">{b.label}</p>}
              {b.rows.map((r, k) =>
                r.cols ? (
                  <p key={k} className="l5k-out l5-ls-cols">
                    {r.cols.map((c) => (
                      <span key={c.t} className={c.dir ? 'l5-ls-dir' : ''}>
                        {c.t}
                      </span>
                    ))}
                  </p>
                ) : (
                  <p key={k} className="l5k-out">
                    {r.t}
                    <span className={r.dir ? 'l5-ls-dir' : ''}>{r.name}</span>
                  </p>
                ),
              )}
            </div>
          ))}
        </div>
      </div>
      {note && <p className="l5-ls-note">{note}</p>}
    </div>
  )
}

/* ---------- 4. Read one ls -l line (Table 3-2 in the book) ---------- */

const fields = [
  ['-rw-r--r--', 'Type and permissions', 'First letter: - is a file, d is a folder. The rest says who may read, change or run it (Lecture 6).'],
  ['1', 'Links', 'How many names point to this file. Ignore it for now.'],
  ['student', 'Owner', 'The user who owns the file.'],
  ['student', 'Group', 'The group that owns the file.'],
  ['2.4M', 'Size', '2.4 megabytes (with -h). Without -h: 2483112 bytes.'],
  ['Nov 25 18:02', 'Last changed', 'When the file was last saved.'],
  ['photo.jpg', 'Name', 'The file’s name.'],
]

function LongLine() {
  const [on, setOn] = useState(0)
  return (
    <div className="l5-ll">
      <div className="l5-ll-line" role="group" aria-label="Parts of an ls -l line">
        {fields.map(([t, k], i) => (
          <button key={i} type="button" aria-pressed={on === i} className={`l5-ll-part ${on === i ? 'is-on' : ''}`} onClick={() => setOn(i)}>
            {t}
            <small>{k}</small>
          </button>
        ))}
      </div>
      <p className="l5-ca-say" aria-live="polite">
        <strong>{fields[on][1]}:</strong> {fields[on][2]}
      </p>
    </div>
  )
}

/* ---------- 5. less: read a long file one screen at a time (Table 3-3) ---------- */

const PAGE = 8
const lastTop = logLines.length - PAGE

const lessKeys = [
  ['Space', 'next page'],
  ['b', 'back a page'],
  ['↓', 'one line down'],
  ['g', 'first line'],
  ['G', 'last line'],
  ['/error', 'search'],
  ['n', 'next match'],
  ['q', 'quit'],
]

function Less() {
  const [top, setTop] = useState(0)
  const [open, setOpen] = useState(true)
  const [hit, setHit] = useState(null)
  const [searching, setSearching] = useState(false)

  function find(from) {
    const i = logLines.findIndex((l, k) => k >= from && l.includes('error'))
    const j = i === -1 ? logLines.findIndex((l) => l.includes('error')) : i
    setHit(j)
    setTop(Math.min(j, lastTop))
  }
  function press(k) {
    if (!open) return
    if (k === 'q') return setOpen(false)
    if (k === 'Space') setTop((t) => Math.min(t + PAGE, lastTop))
    if (k === 'b') setTop((t) => Math.max(t - PAGE, 0))
    if (k === '↓') setTop((t) => Math.min(t + 1, lastTop))
    if (k === 'g') setTop(0)
    if (k === 'G') setTop(lastTop)
    if (k === '/error') {
      setSearching(true)
      find(top)
    }
    if (k === 'n') find((hit ?? top) + 1)
  }

  const end = top >= lastTop
  const reset = () => {
    setOpen(true)
    setTop(0)
    setSearching(false)
    setHit(null)
  }
  return (
    <div className="l5-less">
      <div className="l5-tty">
        <div className="l5-tty-bar">
          <span className="l5-dots" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <span>student@laptop: /var/log</span>
          <button type="button" className="l5-tty-reset" onClick={reset}>
            ↺ Reset
          </button>
        </div>
        <div className="l5-tty-body is-static l5-less-screen" aria-live="polite">
          {open ? (
            <>
              {logLines.slice(top, top + PAGE).map((l, i) => (
                <p key={top + i} className={`l5k-out ${searching && l.includes('error') ? 'l5-less-hit' : ''}`}>
                  {l}
                </p>
              ))}
              <p className="l5-less-status">{end ? '(END)' : `syslog  lines ${top + 1}–${top + PAGE} of ${logLines.length}  :`}</p>
            </>
          ) : (
            <>
              <Cmd cwd="/var/log">less syslog</Cmd>
              <Cmd cwd="/var/log" cursor />
            </>
          )}
        </div>
      </div>
      <div className="l5-less-keys" role="group" aria-label="less keys">
        {lessKeys.map(([k, d]) => (
          <button key={k} type="button" className="l5-chip" onClick={() => press(k)} disabled={!open}>
            {k}
            <small>{d}</small>
          </button>
        ))}
        {!open && (
          <button type="button" className="btn btn-ghost btn-sm" onClick={reset}>
            ↺ less syslog
          </button>
        )}
      </div>
    </div>
  )
}

/* ---------- Hidden files: ls vs ls -a ---------- */

const homeItems = [
  ['.bashrc', 'Your shell settings: aliases, colours, the prompt. Runs every time you open a terminal.'],
  ['.config/', 'Settings folders for many apps (VS Code, Git tools, …).'],
  ['.env', 'Secret settings for an app, e.g. a database password. Never commit it to GitHub!'],
  ['.gitignore', 'Tells Git which files to leave out (like .env and node_modules/).'],
  ['.secret', 'Hidden only because its name starts with a dot. Any file can be hidden this way.'],
  ['Documents/', ''],
  ['notes.txt', ''],
  ['projects/', ''],
]

function Hidden() {
  const [all, setAll] = useState(false)
  const [info, setInfo] = useState(null)
  const items = homeItems.filter(([n]) => all || !n.startsWith('.'))
  return (
    <div className="l5-hidden">
      <div className="l5-seg" role="group" aria-label="Which ls?">
        <button type="button" className={!all ? 'is-on' : ''} onClick={() => setAll(false)}>
          ls
        </button>
        <button type="button" className={all ? 'is-on' : ''} onClick={() => setAll(true)}>
          ls -a
        </button>
      </div>
      <TermWin
        compact
        onReset={() => {
          setAll(false)
          setInfo(null)
        }}
      >
        <Cmd>{all ? 'ls -a' : 'ls'}</Cmd>
        <Out>{(all ? ['.', '..', ...items.map(([n]) => n)] : items.map(([n]) => n)).map((n) => n.replace(/\/$/, '')).join('  ')}</Out>
      </TermWin>
      <div className="l5-hidden-grid">
        <AnimatePresence initial={false}>
          {items.map(([n, d]) => (
            <motion.button
              key={n}
              type="button"
              layout
              className={`l5-hfile ${n.startsWith('.') ? 'is-dot' : ''} ${info === n ? 'is-on' : ''}`}
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.6 }}
              onClick={() => setInfo(d ? n : null)}
              disabled={!d}
            >
              <span aria-hidden="true">{n.endsWith('/') ? '📁' : '📄'}</span>
              {n}
            </motion.button>
          ))}
        </AnimatePresence>
      </div>
      <p className="l5-hidden-say" aria-live="polite">
        {info
          ? `${info}: ${homeItems.find(([n]) => n === info)[1]}`
          : all
            ? 'ls -a shows everything, including names that start with a dot. Click a dot file.'
            : 'A normal ls hides every name that starts with a dot. Switch to ls -a.'}
      </p>
    </div>
  )
}

/* A question with its answer hidden until you tap. */
function QuickCheck() {
  const [open, setOpen] = useState(false)
  return (
    <p className="l5-qc">
      Which command shows .bashrc in your home folder?{' '}
      {open ? (
        <strong>ls -a. The -a means all.</strong>
      ) : (
        <button type="button" className="l5-hint-btn" onClick={() => setOpen(true)}>
          Show the answer
        </button>
      )}
    </p>
  )
}

/* ---------- cat vs less ---------- */

const viewers = [
  ['cat notes.txt', 'Short file', 'Prints the whole file at once.', ['Buy milk', 'Pay fees', 'Call Riya']],
  ['less syslog', 'Long file', 'One screen at a time. q to quit.', ['Nov 27 09:00 laptop systemd: Started…', 'Nov 27 09:07 laptop CRON: daily job…', '…', ':']],
]

function CatLess() {
  return (
    <div className="l5-cl">
      {viewers.map(([c, t, d, lines]) => (
        <div key={c} className="l5-cl-card">
          <p className="eyebrow">{t}</p>
          <code className="l5-big">{c}</code>
          <p>{d}</p>
          <TermWin compact cwd={c.startsWith('less') ? '/var/log' : '~'} className="l5-card-term">
            <Cmd cwd={c.startsWith('less') ? '/var/log' : '~'}>{c}</Cmd>
            {lines.map((l, i) => (
              <Out key={i} kind={l === ':' || l === '…' ? 'dim' : 'out'}>
                {l}
              </Out>
            ))}
          </TermWin>
        </div>
      ))}
    </div>
  )
}

export default function LookAround() {
  return (
    <>
      <Section
        id="look"
        eyebrow="Part 6 · Looking around"
        title="Look at files before you touch them"
        intro="ls shows what’s in a folder. Options change how it shows it."
        steps={2}
      >
        <CmdSyntax
          rows={[
            ['ls -l', 'Lists with details: permissions, size, date and name.'],
            ['ls -a', 'Shows hidden files too (names starting with a dot).'],
            ['cat notes.txt', 'Prints a short file straight into the terminal.'],
            ['less /var/log/syslog', 'Opens a long file one page at a time. Space = next page, q = quit.'],
          ]}
        />
        <LiveTerminal part={6} />
        <Reveal>
          <LsLab />
        </Reveal>
        <Step n={1}>
          <h3 className="sub">Read one line of ls -l</h3>
          <LongLine />
        </Step>
        <Step n={2}>
          <h3 className="sub">Look inside a file: cat or less</h3>
          <CatLess />
          <h3 className="sub">Try less on a real log</h3>
          <Less />
        </Step>
      </Section>
      <Section
        id="hidden"
        eyebrow="Hidden files"
        title="Files that start with a dot are hidden"
        intro="Not secret, just tidied away so they don’t clutter your view."
        tone="alt"
        steps={1}
      >
        <Reveal>
          <Hidden />
        </Reveal>
        <Step n={1}>
          <Callout label="Quick check">
            <QuickCheck />
          </Callout>
          <OsKeys
            title="Seeing hidden files outside the terminal"
            rows={fileManagerKeys.slice(0, 2)}
            winLabel="Windows (File Explorer)"
            macLabel="Mac (Finder)"
          />
        </Step>
      </Section>
    </>
  )
}
