import { AnimatePresence, motion } from 'framer-motion'
import { useState } from 'react'
import { Reveal, Section, Step } from '../../../design-system'
import { shortPath } from './fsSim'
import TermWin, { Cmd, Out } from './TermWin'

const HOME = '/home/student'

// The little tree used by the path builder. Folders end without a dot; files have one.
const tree = [
  '/',
  '/bin',
  '/etc',
  '/home',
  '/home/student',
  '/home/student/notes.txt',
  '/home/student/scripts',
  '/home/student/scripts/myScripts.sh',
  '/home/demo',
  '/home/demo/todo.txt',
  '/tmp',
  '/var',
  '/var/log',
  '/var/log/syslog',
]
const isFile = (p) => /\.[a-z]+$/.test(p) || p === '/var/log/syslog'
const depth = (p) => (p === '/' ? 0 : p.split('/').length - 1)
const name = (p) => (p === '/' ? '/' : p.slice(p.lastIndexOf('/') + 1))
const parts = (p) => p.split('/').filter(Boolean)

function relative(from, to) {
  const a = parts(from)
  const b = parts(to)
  let i = 0
  while (i < a.length && i < b.length && a[i] === b[i]) i++
  const ups = a.length - i
  const rel = [...Array(ups).fill('..'), ...b.slice(i)].join('/')
  const steps = [
    ...a
      .slice(i)
      .reverse()
      .map((n) => `up out of ${n} (..)`),
    ...b.slice(i).map((n) => `into ${n}`),
  ]
  return { rel: rel || '.', steps }
}

function PathBuilder() {
  const [here, setHere] = useState('/home')
  const [target, setTarget] = useState('/home/student/scripts/myScripts.sh')
  const [mode, setMode] = useState('target')
  const [msg, setMsg] = useState('')

  function pick(p) {
    if (mode === 'here') {
      if (isFile(p)) {
        setMsg('You can only stand inside a folder, not a file.')
        return
      }
      setHere(p)
      setMode('target')
      setMsg('')
    } else {
      setTarget(p)
      setMsg('')
    }
  }
  const { rel, steps } = relative(here, target)
  const tilde = target === HOME ? '~' : target.startsWith(HOME + '/') ? '~' + target.slice(HOME.length) : null

  return (
    <div className="l5-pb">
      <div className="l5-pb-left">
        <div className="l5-seg" role="group" aria-label="What does a click do?">
          <button type="button" className={mode === 'here' ? 'is-on' : ''} onClick={() => setMode('here')}>
            📍 Move “you are here”
          </button>
          <button type="button" className={mode === 'target' ? 'is-on' : ''} onClick={() => setMode('target')}>
            🎯 Pick a destination
          </button>
        </div>
        <ul className="l5-pb-tree">
          {tree.map((p) => {
            const onWay = target === p || target.startsWith(p === '/' ? '/' : p + '/')
            return (
              <li key={p} style={{ '--depth': depth(p) }}>
                <button
                  type="button"
                  className={`l5-pb-node ${isFile(p) ? 'is-file' : ''} ${p === here ? 'is-here' : ''} ${p === target ? 'is-target' : ''} ${onWay ? 'is-way' : ''}`}
                  onClick={() => pick(p)}
                >
                  <span aria-hidden="true">{isFile(p) ? '📄' : '📁'}</span> {name(p)}
                  {p === here && <span className="l5-pb-tag">📍 you are here</span>}
                  {p === target && <span className="l5-pb-tag t">🎯</span>}
                </button>
              </li>
            )
          })}
        </ul>
        <p className="l5-pb-msg" aria-live="polite">
          {msg || (mode === 'here' ? 'Click a folder to stand in it.' : 'Click any file or folder to get directions to it.')}
        </p>
      </div>
      <div className="l5-pb-out" aria-live="polite">
        <div className="l5-pb-row">
          <p className="eyebrow">Absolute path · works from anywhere</p>
          <AnimatePresence mode="wait">
            <motion.code key={target} className="l5-pb-path" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              {target}
            </motion.code>
          </AnimatePresence>
        </div>
        <div className="l5-pb-row">
          <p className="eyebrow">Relative path · from {here}</p>
          <AnimatePresence mode="wait">
            <motion.code key={here + target} className="l5-pb-path rel" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              {rel}
            </motion.code>
          </AnimatePresence>
          <ol className="l5-pb-steps">{steps.length ? steps.map((s, i) => <li key={i + s}>{s}</li>) : <li>You are already there.</li>}</ol>
        </div>
        {tilde && (
          <div className="l5-pb-row">
            <p className="eyebrow">Using ~ (your home)</p>
            <code className="l5-pb-path tl">{tilde}</code>
          </div>
        )}
      </div>
    </div>
  )
}

const anatomy = [
  ['/', 'root', 'Starts at the top'],
  ['home', 'folder', ''],
  ['/', 'separator', 'Slashes separate the steps'],
  ['student', 'folder', ''],
  ['/', 'separator', ''],
  ['scripts', 'folder', ''],
  ['/', 'separator', ''],
  ['myScripts.sh', 'file', 'Ends at the file you want'],
]

function Anatomy() {
  const [on, setOn] = useState(null)
  return (
    <div className="l5-anat">
      <code className="l5-anat-path">
        {anatomy.map(([t, k], i) => (
          <button
            key={i}
            type="button"
            className={`l5-anat-part k-${k} ${on === i ? 'is-on' : ''}`}
            onMouseEnter={() => setOn(i)}
            onFocus={() => setOn(i)}
            onClick={() => setOn(i)}
          >
            {t}
          </button>
        ))}
      </code>
      <p className="l5-anat-say" aria-live="polite">
        {on === null ? 'Hover or tap each part.' : `${anatomy[on][0]} → ${anatomy[on][1]}${anatomy[on][2] ? ': ' + anatomy[on][2] : ''}`}
      </p>
      <p className="l5-muted">Like directions: “go here → then here → then here, and you will find the file.”</p>
    </div>
  )
}

/* ---------- . .. ~ explained one at a time, then mixed ---------- */

const scTree = [
  ['/', 0],
  ['/home', 1],
  ['/home/student', 2],
  ['/home/student/notes.txt', 3],
  ['/home/student/projects', 3],
  ['/home/student/projects/site', 4],
  ['/home/student/projects/site/index.html', 5],
  ['/var', 1],
  ['/var/log', 2],
]

function MiniTree({ from, to }) {
  return (
    <ul className="l5-sc-tree" aria-label="Folder tree">
      {scTree.map(([p, d]) => {
        const name = p === '/' ? '/' : p.slice(p.lastIndexOf('/') + 1)
        const file = name.includes('.')
        const isFrom = p === from
        const isTo = p === to
        return (
          <li key={p} style={{ '--depth': d }} className={`${isTo ? 'is-target' : ''} ${isFrom && !isTo ? 'is-here' : ''}`}>
            <span className="l5-sc-name">
              <span aria-hidden="true">{file ? '📄' : '📁'}</span> {name}
            </span>
            {isFrom && isTo && <small className="l5-sc-tag hit">📍🎯 you stay here</small>}
            {isFrom && !isTo && <small className="l5-sc-tag here">📍 you start here</small>}
            {isTo && !isFrom && <small className="l5-sc-tag hit">🎯 you land here</small>}
          </li>
        )
      })}
    </ul>
  )
}

const meet = [
  {
    k: '.',
    name: 'One dot',
    means: 'the folder you are in right now',
    like: 'Like saying “here”.',
    from: '/home/student/projects',
    to: '/home/student/projects',
    cmd: 'ls .',
    result: 'site',
    note: 'Lists the folder you are in. ./site means “the site folder right here”.',
  },
  {
    k: '..',
    name: 'Two dots',
    means: 'the folder one level up (the parent)',
    like: 'Like stepping out of a room into the hallway.',
    from: '/home/student/projects',
    to: '/home/student',
    cmd: 'cd ..',
    result: 'Now you are in /home/student',
    note: 'Do it twice (cd ../..) to go up two levels.',
  },
  {
    k: '~',
    name: 'Tilde',
    means: 'your home folder: /home/student',
    like: 'Like a “take me home” button. Works from anywhere.',
    from: '/var/log',
    to: '/home/student',
    cmd: 'cd ~',
    result: 'Now you are in /home/student',
    note: 'The ~ key is at the top left of your keyboard, under Esc. Press it with Shift.',
  },
]

function Meet() {
  const [on, setOn] = useState(0)
  const m = meet[on]
  return (
    <div className="l5-sc">
      <div className="l5-sc-tabs" role="tablist" aria-label="The three shortcuts">
        {meet.map((x, i) => (
          <button key={x.k} type="button" role="tab" aria-selected={on === i} className={`l5-sc-tab ${on === i ? 'is-on' : ''}`} onClick={() => setOn(i)}>
            <code>{x.k}</code>
            <span>{x.name}</span>
          </button>
        ))}
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={m.k} className="l5-sc-play" role="tabpanel" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
          <div className="l5-sc-side">
            <p className="l5-sc-means">
              <code>{m.k}</code> means <strong>{m.means}</strong>.
            </p>
            <p className="l5-sc-like">{m.like}</p>
            <TermWin cwd={shortPath(m.from)}>
              <Cmd cwd={shortPath(m.from)}>{m.cmd}</Cmd>
              {m.cmd.startsWith('cd') ? (
                <>
                  <Cmd cwd={shortPath(m.to)} cursor />
                  <Out kind="dim"># {m.result}: the prompt now shows {shortPath(m.to)}</Out>
                </>
              ) : (
                <>
                  <Out>{m.result}</Out>
                  <Cmd cwd={shortPath(m.from)} cursor />
                </>
              )}
            </TermWin>
            <p className="l5-sc-note">{m.note}</p>
          </div>
          <MiniTree from={m.from} to={m.to} />
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

const HERE = '/home/student/projects'
const combos = ['../notes.txt', '../..', './site/index.html', '~/notes.txt']

function walk(path) {
  let at = path.startsWith('~') ? '/home/student' : HERE
  const steps = path.startsWith('~') ? ['go home (~)'] : []
  for (const part of path.replace(/^~\/?/, '').split('/').filter(Boolean)) {
    if (part === '.') steps.push('stay here (.)')
    else if (part === '..') {
      at = at.slice(0, at.lastIndexOf('/')) || '/'
      steps.push('go up one folder (..)')
    } else {
      at = `${at === '/' ? '' : at}/${part}`
      steps.push(`open ${part}`)
    }
  }
  return { at, steps }
}

function Mix() {
  const [typed, setTyped] = useState(combos[0])
  const { at, steps } = walk(typed)
  return (
    <div className="l5-sc">
      <p className="l5-sc-start">
        📍 You are in <code>/home/student/projects</code>. Tap a path:
      </p>
      <div className="l5-sc-btns" role="group" aria-label="Path to try">
        {combos.map((c) => (
          <button key={c} type="button" aria-pressed={typed === c} className={`l5-sc-btn ${typed === c ? 'is-on' : ''}`} onClick={() => setTyped(c)}>
            {c}
          </button>
        ))}
      </div>
      <div className="l5-sc-play">
        <div className="l5-sc-out" aria-live="polite">
          <AnimatePresence mode="wait">
            <motion.div key={typed} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              <p className="l5-sc-cmd">{typed}</p>
              <p className="l5-sc-means-dark">means: {steps.join(', then ')}.</p>
              <p className="l5-sc-result">= {at}</p>
            </motion.div>
          </AnimatePresence>
        </div>
        <MiniTree from={HERE} to={at} />
      </div>
    </div>
  )
}

export default function Paths() {
  return (
    <>
      <Section
        id="paths"
        eyebrow="Part 4 · Paths"
        title="Giving directions to a file"
        intro="A path is the list of folders you walk through to reach a file."
        steps={2}
      >
        <Reveal>
          <Anatomy />
        </Reveal>
        <Step n={1}>
          <div className="l5-absrel">
            <div className="l5-absrel-card">
              <p className="eyebrow">Absolute path</p>
              <h3>Starts with /</h3>
              <p>A full address from the root, like a postal address. Works from anywhere.</p>
              <code>/home/student/scripts</code>
            </div>
            <div className="l5-absrel-card rel">
              <p className="eyebrow">Relative path</p>
              <h3>Starts from where you are</h3>
              <p>Like “second door on the left”: only makes sense from your current spot. Never starts with /.</p>
              <code>student/scripts</code>
              <small className="l5-muted">(when you are standing in /home)</small>
            </div>
          </div>
        </Step>
        <Step n={2}>
          <h3 className="sub">Path builder: move the pin, pick a destination</h3>
          <PathBuilder />
        </Step>
      </Section>
    </>
  )
}

export function ShortcutsPart() {
  return (
    <Section
      id="shortcuts"
      eyebrow="Three shortcuts"
      title=".  ..  ~"
      intro="Three tiny shortcuts that save you typing long paths. Tap each one."
      steps={1}
    >
      <Reveal>
        <Meet />
      </Reveal>
      <Step n={1}>
        <h3 className="sub">Now mix them</h3>
        <Mix />
      </Step>
    </Section>
  )
}
