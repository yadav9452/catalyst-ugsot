import { AnimatePresence, motion } from 'framer-motion'
import { useState } from 'react'
import { Callout, Reveal, Section, Step } from '../../../design-system'
import { modeToString, octal, stringToMode } from './permSim'
import TermWin, { Cmd } from './TermWin'

const CLASSES = [
  ['u', 'User (owner)'],
  ['g', 'Group'],
  ['o', 'Others'],
]
const NAMES = { r: 'read', w: 'write', x: 'execute' }

// The first character: what kind of thing is it?
const TYPES = {
  '-': ['📄', 'Regular file', 'notes.txt, deploy.sh, photo.png'],
  d: ['📁', 'Directory (folder)', 'site/, Documents/, /etc'],
  l: ['🔗', 'Link', 'A shortcut to another file'],
  c: ['⌨️', 'Character device', 'Hardware like a terminal'],
  b: ['💽', 'Block device', 'A disk or SSD'],
}
const ORDER = Object.keys(TYPES)

/** Tap the type or the letters to change them, or type a whole 10-character string. */
export function Decoder({ start = '-rwxr-x---', showNumber = true }) {
  const [type, setType] = useState(start[0])
  const [mode, setMode] = useState(stringToMode(start.slice(1)))
  const [typed, setTyped] = useState(start)
  const str = modeToString(mode)
  const flip = (i) => {
    const m = mode ^ (1 << (8 - i))
    setMode(m)
    setTyped(type + modeToString(m))
  }
  const nextType = () => {
    const t = ORDER[(ORDER.indexOf(type) + 1) % ORDER.length]
    setType(t)
    setTyped(t + str)
  }
  const onType = (v) => {
    setTyped(v)
    if (v.length === 10 && v[0] in TYPES) setType(v[0])
    const body = v.length === 10 ? v.slice(1) : v
    const m = stringToMode(body)
    if (m !== null) setMode(m)
  }
  const valid = typed.length === 10 ? typed[0] in TYPES && stringToMode(typed.slice(1)) !== null : stringToMode(typed) !== null
  const [icon, tName, tEx] = TYPES[type]
  return (
    <div className="l6-dec">
      <label className="l6-dec-input">
        Type a permission string
        <input value={typed} onChange={(e) => onType(e.target.value.trim())} maxLength={10} spellCheck="false" className={valid ? '' : 'is-bad'} />
      </label>
      <div className="l6-dec-sets">
        <div className="l6-dec-set l6c-t l6-dec-type">
          <p>Type</p>
          <motion.button
            type="button"
            className="l6-bit is-on"
            onClick={nextType}
            aria-label={`Type: ${tName}. Tap to change.`}
            whileTap={{ scale: 0.85 }}
          >
            {type}
          </motion.button>
          <motion.div key={type} className="l6-dec-typename" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} aria-live="polite">
            <span>
              <span aria-hidden="true">{icon}</span> <strong>{tName}</strong>
            </span>
            <small>{tEx}</small>
          </motion.div>
          <small className="l6-dec-tap">Tap to change</small>
        </div>
        {CLASSES.map(([c, label], k) => (
          <div key={c} className={`l6-dec-set l6c-${c}`}>
            <p>{label}</p>
            <div className="l6-dec-letters">
              {['r', 'w', 'x'].map((p, j) => {
                const i = k * 3 + j
                const on = str[i] !== '-'
                return (
                  <motion.button
                    key={p}
                    type="button"
                    className={`l6-bit ${on ? 'is-on' : ''}`}
                    onClick={() => flip(i)}
                    aria-pressed={on}
                    aria-label={`${label}: ${NAMES[p]} ${on ? 'allowed' : 'not allowed'}`}
                    whileTap={{ scale: 0.85 }}
                  >
                    {on ? p : '-'}
                  </motion.button>
                )
              })}
            </div>
            <ul>
              {['r', 'w', 'x'].map((p, j) => (
                <li key={p} className={str[k * 3 + j] !== '-' ? 'yes' : 'no'}>
                  {str[k * 3 + j] !== '-' ? '✓' : '✗'} {NAMES[p]}
                </li>
              ))}
            </ul>
            {showNumber && <b className="l6-dec-num">{octal(mode)[k]}</b>}
          </div>
        ))}
      </div>
      {showNumber && (
        <p className="l6-dec-total">
          As a number: <code>chmod {octal(mode)}</code> <span className="small">(you’ll learn this in Part 8)</span>
        </p>
      )}
    </div>
  )
}

/** A challenge: answer each question, then check. */
function Challenge({ title, str, qs }) {
  const [picked, setPicked] = useState({})
  const [checked, setChecked] = useState(false)
  return (
    <div className="l6-chal">
      <div className="l6-chal-head">
        <span className="l6-chal-tag">{title}</span>
        <code className="l6-chal-str">{str}</code>
      </div>
      <ol className="l6-chal-qs">
        {qs.map(([q, opts, a], i) => (
          <li key={q}>
            <span>{q}</span>
            <div>
              {opts.map((o, j) => {
                const mine = picked[i] === j
                const state = checked ? (j === a ? 'is-right' : mine ? 'is-wrong' : '') : mine ? 'is-on' : ''
                return (
                  <button
                    key={o}
                    type="button"
                    className={`l6-opt ${state}`}
                    onClick={() => !checked && setPicked((p) => ({ ...p, [i]: j }))}
                    aria-pressed={mine}
                  >
                    {o}
                  </button>
                )
              })}
            </div>
          </li>
        ))}
      </ol>
      <div className="l6-chal-foot">
        {!checked ? (
          <button type="button" className="btn btn-primary btn-sm" onClick={() => setChecked(true)}>
            Check my answers
          </button>
        ) : (
          <>
            <motion.strong initial={{ scale: 0.8 }} animate={{ scale: 1 }}>
              {qs.filter(([, , a], i) => picked[i] === a).length} / {qs.length} right
            </motion.strong>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => {
                setPicked({})
                setChecked(false)
              }}
            >
              ↺ Try again
            </button>
          </>
        )}
      </div>
    </div>
  )
}

const yn = ['Allowed', 'Not allowed']

/* ---------- Eight real examples (TLCL Table 9-3): a real ls -l listing, tap a line to see what it allows ---------- */

const bookLines = [
  ['-rwx------', 'student', '52', 'backup.sh', 'Only the owner can read, change and run it. Nobody else gets in at all.'],
  ['-rw-------', 'student', '18', '.env', 'Only the owner can read and change it. Private: perfect for API keys.'],
  ['-rw-r--r--', 'student', '310', 'index.html', 'The owner can change it; everyone else can only read it. Normal for web pages.'],
  ['-rwxr-xr-x', 'student', '64', 'deploy.sh', 'The owner can do everything; everyone else can read and run it. Normal for scripts.'],
  ['-rw-rw----', 'devs', '120', 'team-notes.txt', 'The owner and the devs group can read and change it. Others get nothing.'],
  ['lrwxrwxrwx', 'student', '4', 'latest -> v2.0', 'A link (shortcut). Links always show rwxrwxrwx: the real rules are on the file it points to.'],
  ['drwxrwx---', 'devs', '4096', 'shared', 'A folder the owner and the group can open, list, and add or delete files in. Others are locked out.'],
  ['drwxr-x---', 'devs', '4096', 'reports', 'A folder the owner controls. The group can open and list it, but not add or delete files.'],
]

const TYPE_OF = { '-': ['📄', 'file'], d: ['📁', 'folder'], l: ['🔗', 'link'] }
const ACTS = { file: ['Read', 'Change', 'Run'], folder: ['List', 'Add / delete', 'Enter'] }

function BookCards() {
  const [i, setI] = useState(0)
  const [str, group, , name, say] = bookLines[i]
  const [icon, kind] = TYPE_OF[str[0]]
  const acts = ACTS[kind === 'folder' ? 'folder' : 'file']
  const who = [
    ['Owner', 'student', 1],
    ['Group', group, 4],
    ['Others', 'everyone else', 7],
  ]
  return (
    <div className="l6-two l6-two-top l6-lsx-wrap">
      <TermWin className="l6-lsx-term">
        <Cmd>ls -l</Cmd>
        <div role="group" aria-label="Tap a line of the listing">
          {bookLines.map(([st, g, size, n], k) => (
            <button
              key={n}
              type="button"
              aria-pressed={i === k}
              className={`l6-lsline ${i === k ? 'is-on' : ''}`}
              onClick={() => setI(k)}
            >
              <span className="l6-lsline-perm">{st}</span> {st[0] === 'd' ? 2 : 1} student {g.padEnd(7)} {size.padStart(4)} Nov 29 10:00 {n}
            </button>
          ))}
        </div>
      </TermWin>
      <AnimatePresence mode="wait">
        <motion.div key={i} className="l6-lsx" initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }} aria-live="polite">
          <p className="l6-lsx-head">
            <code>{str}</code>
            <span>
              <span aria-hidden="true">{icon}</span> a {kind}: <strong>{name.split(' ')[0]}</strong>
            </span>
          </p>
          <p className="l6-lsx-say">{say}</p>
          {kind === 'link' ? (
            <p className="l6-lsx-note">Nothing to decode here: look at the file the link points to.</p>
          ) : (
            <table className="l6-lsx-table">
              <thead>
                <tr>
                  <th scope="col">Who</th>
                  {acts.map((a) => (
                    <th key={a} scope="col">
                      {a}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {who.map(([w, nm, at]) => (
                  <tr key={w}>
                    <th scope="row">
                      {w} <small>{nm}</small>
                    </th>
                    {[0, 1, 2].map((j) => {
                      const ok = str[at + j] !== '-'
                      return (
                        <td key={j} className={ok ? 'yes' : 'no'}>
                          <code>{str[at + j]}</code> {ok ? '✓' : '✗'}
                        </td>
                      )
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

export default function Reading() {
  return (
    <Section
      id="read"
      eyebrow="Part 6 · Reading the string"
      title="Read it left to right: type first, then three sets"
      intro="Ten characters: the first says what kind of thing it is (file, folder…). Then three sets of three: the owner’s, the group’s, and everyone else’s. A letter means allowed, a dash means not allowed."
      tone="alt"
      steps={3}
    >
      <p className="l6-main">Tap the type or any letter, or type a whole string, and read what it allows.</p>
      <Reveal>
        <Decoder />
      </Reveal>
      <Callout label="Key rule">The order never changes: r, then w, then x. A dash in a position means that permission is missing.</Callout>
      <Step n={1}>
        <p className="l6-main">Challenge 1: is read, write and execute allowed in r-x? Answer, then check.</p>
        <Challenge
          title="Decode one set"
          str="r-x"
          qs={[
            ['Read?', yn, 0],
            ['Write?', yn, 1],
            ['Execute?', yn, 0],
          ]}
        />
      </Step>
      <Step n={2}>
        <p className="l6-main">Challenge 2: decode a whole line, -rwxr-x---, then check.</p>
        <Challenge
          title="Decode it"
          str="-rwxr-x---"
          qs={[
            ['Is it a file or a directory?', ['A regular file', 'A directory'], 0],
            ['What can the owner do?', ['Read only', 'Read and write', 'Read, write and run'], 2],
            ['What can the group do?', ['Nothing', 'Read and run', 'Everything'], 1],
            ['What can everyone else do?', ['Nothing', 'Read only', 'Read and run'], 0],
          ]}
        />
      </Step>
      <Step n={3}>
        <p className="l6-main">Eight real examples: tap a line of the listing to see what it allows.</p>
        <BookCards />
      </Step>
    </Section>
  )
}
