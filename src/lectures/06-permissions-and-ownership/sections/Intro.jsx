import { AnimatePresence, motion } from 'framer-motion'
import { useState } from 'react'
import { Reveal, Section, Step } from '../../../design-system'
import RwxActions from './RwxActions'

/* ---------- Hook: who may see your diary? ---------- */

const people = [
  { k: 'you', icon: '🧑', name: 'You' },
  { k: 'friends', icon: '👫', name: 'Your 3 closest friends' },
  { k: 'class', icon: '🏫', name: 'All 50 classmates' },
]
const acts = [
  ['r', 'Read it'],
  ['w', 'Write in it'],
]

function Diary() {
  const [grant, setGrant] = useState({ you: 'rw', friends: '', class: '' })
  const toggle = (k, a) => setGrant((g) => ({ ...g, [k]: g[k].includes(a) ? g[k].replace(a, '') : g[k] + a }))
  const risky = grant.class.length > 0
  return (
    <div className="l6-diary">
      <div className="l6-diary-book" aria-hidden="true">
        <motion.span animate={{ rotate: risky ? [0, -8, 8, 0] : 0 }} transition={{ duration: 0.5 }}>
          {risky ? '😱' : '📔'}
        </motion.span>
        <strong>my-diary.txt</strong>
      </div>
      <div className="l6-diary-rows">
        {people.map((p) => (
          <div key={p.k} className="l6-diary-row">
            <span className="l6-diary-who">
              <span aria-hidden="true">{p.icon}</span> {p.name}
            </span>
            {acts.map(([a, label]) => (
              <button
                key={a}
                type="button"
                className={`l6-toggle ${grant[p.k].includes(a) ? 'is-on' : ''}`}
                aria-pressed={grant[p.k].includes(a)}
                onClick={() => toggle(p.k, a)}
              >
                {grant[p.k].includes(a) ? '✓' : '✗'} {label}
              </button>
            ))}
          </div>
        ))}
        <AnimatePresence mode="wait">
          <motion.p key={risky ? 'r' : 's'} className={`l6-diary-msg ${risky ? 'is-bad' : ''}`} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>
            {risky
              ? grant.class.includes('w')
                ? 'Fifty people can now rewrite your diary. Anyone could change what it says.'
                : 'Fifty people can now read your secrets. Would you really do that?'
              : 'You decide who gets in, and what they may do. That is exactly what Linux permissions do for every file.'}
          </motion.p>
        </AnimatePresence>
      </div>
    </div>
  )
}

export default function Intro() {
  return (
    <>
      <Section
        id="intro"
        eyebrow="Warm-up"
        title="Can you share your secrets with fifty others?"
        intro="Of course not. You choose who may read your diary, and who may write in it. Try it."
        tone="alt"
        steps={2}
      >
        <p className="l6-main">Tap the buttons: choose who may read or write your diary.</p>
        <Reveal>
          <Diary />
        </Reveal>
        <Step n={1}>
          <p className="l6-main">A computer has the same problem: many people and programs share one machine.</p>
          <p className="l6-lead">
            The system must decide <strong>who can open a file</strong>, <strong>who can change it</strong>,
            and <strong>who can’t even see what’s inside</strong>. That control is called permissions.
          </p>
        </Step>
        <Step n={2}>
          <p className="l6-main">There are only three permissions: r (read), w (write) and x (execute). Tap a card to watch it.</p>
          <RwxActions />
        </Step>
      </Section>
    </>
  )
}
