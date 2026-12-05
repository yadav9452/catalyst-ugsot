import { motion } from 'framer-motion'
import { useState } from 'react'

/* Warm-up r / w / x cards: tap a card and a small screen acts out what the permission lets you do. */

const NOTES = ['Class at 10:00', 'Buy milk', 'Call Riya']

const cards = [
  { l: 'r', t: 'Read', d: 'Open it and look inside', e: '👀', done: 'You opened notes.txt and read it. Nothing in it changed.' },
  { l: 'w', t: 'Write', d: 'Change it, add to it, empty it', e: '✏️', done: 'You deleted a line, typed a new one and saved: notes.txt changed.' },
  { l: 'x', t: 'Execute', d: 'Run it as a program', e: '▶️', done: 'You ran deploy.sh. The file did its job: the website went live.' },
]

/* The hand that walks to a file and taps it (taps = 1 or 2). */
function Pointer({ taps = 1 }) {
  const scale = taps === 2 ? [1, 1, 0.75, 1, 0.75, 1] : [1, 1, 0.75, 1]
  const times = taps === 2 ? [0, 0.45, 0.6, 0.72, 0.86, 1] : [0, 0.55, 0.75, 1]
  return (
    <motion.span
      className="l6-rwa-hand"
      initial={{ x: 70, y: 46, opacity: 0 }}
      animate={{ x: 0, y: 0, opacity: [0, 1, 1, 0], scale }}
      transition={{ duration: 1, times, opacity: { duration: 1.2, times: [0, 0.15, 0.85, 1] } }}
    >
      👆
    </motion.span>
  )
}

function FileIcon({ icon, name, tapped, taps }) {
  return (
    <span className="l6-rwa-file">
      <span className="l6-rwa-file-icon">{icon}</span>
      <span>{name}</span>
      {tapped && <Pointer taps={taps} />}
    </span>
  )
}

/* Letters of a typed line appear one by one. */
function Typed({ text, start, step = 0.06 }) {
  return (
    <>
      {[...text].map((ch, i) => (
        <motion.span key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: start + i * step, duration: 0.01 }}>
          {ch}
        </motion.span>
      ))}
    </>
  )
}

function Done({ at, children, tone }) {
  return (
    <motion.span className={`l6-rwa-done ${tone || ''}`} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: at }}>
      {children}
    </motion.span>
  )
}

function Win({ title, at = 0, dark, children }) {
  return (
    <motion.span
      className={`l6-rwa-win ${dark ? 'is-dark' : ''}`}
      initial={{ opacity: 0, scale: 0.6 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: at, duration: 0.3 }}
    >
      <span className="l6-rwa-bar">
        <i />
        <i />
        <i />
        <span>{title}</span>
      </span>
      <span className="l6-rwa-body">{children}</span>
    </motion.span>
  )
}

function ReadDemo() {
  return (
    <>
      <FileIcon icon="📄" name="notes.txt" tapped />
      <Win title="notes.txt" at={1}>
        <motion.span
          className="l6-rwa-eye"
          aria-hidden="true"
          initial={{ opacity: 0, y: 0 }}
          animate={{ opacity: [0, 1, 1, 0], y: [0, 0, 56, 56] }}
          transition={{ delay: 1.9, duration: 1.6, times: [0, 0.1, 0.85, 1] }}
        />
        {NOTES.map((n, i) => (
          <motion.span key={n} className="l6-rwa-line" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.3 + i * 0.2 }}>
            {n}
          </motion.span>
        ))}
      </Win>
      <Done at={3.5}>👀 Read only: nothing changed</Done>
    </>
  )
}

function WriteDemo() {
  const add = 'Submit project'
  return (
    <>
      <Win title="notes.txt">
        <span className="l6-rwa-line">{NOTES[0]}</span>
        <span className="l6-rwa-line">{NOTES[1]}</span>
        <motion.span
          className="l6-rwa-line is-gone"
          initial={{ opacity: 1, height: 'auto' }}
          animate={{ opacity: [1, 1, 0], height: ['auto', 'auto', 0] }}
          transition={{ delay: 0.5, duration: 1.1, times: [0, 0.6, 1] }}
        >
          <span>{NOTES[2]}</span>
          <motion.i initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ delay: 0.5, duration: 0.5 }} />
        </motion.span>
        <span className="l6-rwa-line is-new">
          <Typed text={add} start={1.8} />
          <motion.b className="l6-rwa-caret" animate={{ opacity: [1, 0, 1] }} transition={{ repeat: 6, duration: 0.6 }} />
        </span>
      </Win>
      <Done at={1.8 + add.length * 0.06 + 0.4} tone="is-save">
        💾 Saved: the file changed
      </Done>
    </>
  )
}

function ExecDemo() {
  const cmd = './deploy.sh'
  const out = 1.1 + cmd.length * 0.06 + 0.3
  return (
    <>
      <FileIcon icon="⚙️" name="deploy.sh" tapped taps={2} />
      <Win title="Terminal" at={1} dark>
        <span className="l6-rwa-line">
          <span className="l6-rwa-prompt">student@laptop:~$</span> <Typed text={cmd} start={1.1} />
        </span>
        {['Building the website…', 'Starting the server…'].map((t, i) => (
          <motion.span key={t} className="l6-rwa-line is-out" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: out + i * 0.5 }}>
            {t}
          </motion.span>
        ))}
        <motion.span className="l6-rwa-line is-ok" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: out + 1 }}>
          ✓ Website is live
        </motion.span>
      </Win>
      <Done at={out + 1.4} tone="is-run">
        ▶️ The file ran as a program
      </Done>
    </>
  )
}

const demos = { r: ReadDemo, w: WriteDemo, x: ExecDemo }
const idle = { r: ['📄', 'notes.txt'], w: ['📄', 'notes.txt'], x: ['⚙️', 'deploy.sh'] }

export default function RwxActions() {
  const [pick, setPick] = useState(null)
  const [run, setRun] = useState(0)
  const play = (l) => {
    setPick(l)
    setRun((n) => n + 1)
  }
  const said = cards.find((c) => c.l === pick)
  return (
    <>
      <span className="l6-rwx3">
        {cards.map((c, k) => {
          const on = pick === c.l
          const Demo = demos[c.l]
          return (
            <motion.button
              key={c.l}
              type="button"
              className={`l6-rwx-card l6-rwa-card ${on ? 'is-on' : ''}`}
              aria-pressed={on}
              aria-label={`${c.t}: ${c.d}. Tap to watch it.`}
              onClick={() => play(c.l)}
              whileHover={{ y: -6 }}
              transition={{ type: 'spring', stiffness: 300 }}
            >
              <span className="l6-rwx-letter" aria-hidden="true">
                {c.l}
              </span>
              <span aria-hidden="true" className="l6-rwx-emoji">
                {c.e}
              </span>
              <span className="l6-rwa-title">{c.t}</span>
              <span className="l6-rwa-desc">{c.d}</span>
              <span className="l6-rwa-screen" aria-hidden="true">
                {on ? (
                  <Demo key={run} />
                ) : (
                  <FileIcon icon={idle[c.l][0]} name={idle[c.l][1]} />
                )}
              </span>
              <small>
                {on ? '↺ Tap to watch again' : '👆 Tap to watch it'} · Permission {k + 1} of 3
              </small>
            </motion.button>
          )
        })}
      </span>
      <p className="sr-only" aria-live="polite">
        {said ? said.done : ''}
      </p>
    </>
  )
}
