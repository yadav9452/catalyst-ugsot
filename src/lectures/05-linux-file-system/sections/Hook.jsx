import { AnimatePresence, motion } from 'framer-motion'
import { useState } from 'react'
import { Reveal, Section, Step } from '../../../design-system'

/* ---------- 1. Guess: how many files? ---------- */

const guesses = ['500', '5,000', '50,000', '100,000+']
const RIGHT = 3

function Guess() {
  const [pick, setPick] = useState(null)
  return (
    <div className="l5-guess">
      <div className="l5-guess-opts" role="group" aria-label="Your guess">
        {guesses.map((g, i) => (
          <button
            key={g}
            type="button"
            aria-pressed={pick === i}
            className={`l5-guess-btn ${pick === i ? 'is-on' : ''} ${pick !== null && i === RIGHT ? 'is-right' : ''}`}
            onClick={() => setPick(i)}
          >
            {g}
          </button>
        ))}
      </div>
      <p className="l5-guess-say" aria-live="polite">
        <AnimatePresence mode="wait">
          {pick !== null && (
            <motion.span key={pick === RIGHT ? 'y' : 'n'} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              {pick === RIGHT ? '✓ Yes! ' : 'More! '}
              Often over <strong>a million</strong>. Most belong to the system.
            </motion.span>
          )}
        </AnimatePresence>
      </p>
    </div>
  )
}

/* ---------- 2. Find one file: click the path, piece by piece ---------- */

const DOTS = 240
// Each stage keeps fewer dots. The last stage keeps just one: notes.txt.
const stages = [
  { part: '/', count: '350,000 files', keep: DOTS },
  { part: 'home/', count: '8,000 files', keep: 64 },
  { part: 'student/', count: '900 files', keep: 14 },
  { part: 'notes.txt', count: '1 file', keep: 1 },
]
// A fixed shuffle so the same dots stay lit each time.
const order = Array.from({ length: DOTS }, (_, i) => (i * 97 + 31) % DOTS)
const rank = Object.fromEntries(order.map((d, r) => [d, r]))

function FindIt() {
  const [stage, setStage] = useState(-1)
  const keep = stage < 0 ? DOTS : stages[stage].keep
  const found = stage === stages.length - 1
  return (
    <div className="l5-find">
      <div className="l5-find-path" role="group" aria-label="Click the path, one part at a time">
        {stages.map((s, i) => (
          <button
            key={s.part}
            type="button"
            aria-pressed={i <= stage}
            className={`l5-find-part ${i <= stage ? 'is-on' : ''} ${i === stage + 1 ? 'is-next' : ''}`}
            onClick={() => setStage(i <= stage ? i - 1 : i)}
          >
            {s.part}
          </button>
        ))}
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => setStage(-1)} disabled={stage < 0}>
          ↺
        </button>
      </div>
      <p className="l5-find-count" aria-live="polite">
        {stage < 0 ? 'Click / to start' : found ? '🎯 Found it: 1 file' : stages[stage].count}
      </p>
      <div className="l5-find-field" aria-hidden="true">
        {Array.from({ length: DOTS }, (_, d) => {
          const lit = rank[d] < keep
          const target = rank[d] === 0
          return (
            <motion.i
              key={d}
              className={found && target ? 'is-target' : ''}
              animate={{ opacity: lit ? 1 : 0.12, scale: found && target ? 2.4 : lit ? 1 : 0.6 }}
              transition={{ duration: 0.35 }}
            />
          )
        })}
      </div>
    </div>
  )
}

export default function Hook() {
  return (
    <Section id="warmup" eyebrow="Warm-up" title="How many files are on your laptop?" intro="Guess." tone="rose" steps={1}>
      <Reveal>
        <Guess />
      </Reveal>
      <Step n={1}>
        <h3 className="sub">So how does it find one in a split second?</h3>
        <FindIt />
      </Step>
    </Section>
  )
}
