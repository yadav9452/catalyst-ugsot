import { AnimatePresence, motion } from 'framer-motion'
import { useState } from 'react'
import { Callout, Reveal, Section, Step } from '../../../design-system'
import { SimWin } from './TermWin'

/* ---------- Shared libraries: one copy, many programs (book: “Dependencies”) ---------- */

const programs = [
  ['curl', '🌐', 'downloads web pages'],
  ['openssl', '🔐', 'makes keys and certificates'],
  ['nginx', '🚦', 'web server'],
  ['git', '🌳', 'tracks code changes'],
  ['python3', '🐍', 'runs Python'],
]

const libs = [
  ['libc6', 'the core C library: reading files, printing, memory', ['curl', 'openssl', 'nginx', 'git', 'python3']],
  ['libssl3t64', 'encryption, for HTTPS', ['curl', 'openssl', 'nginx']],
  ['zlib1g', 'compression', ['curl', 'nginx', 'git', 'python3']],
  ['libpcre2', 'pattern matching', ['nginx', 'git']],
]

function SharedLib() {
  const [pick, setPick] = useState(1)
  const [name, what, users] = libs[pick]
  return (
    <div className="l7-shared">
      <div className="l7-shared-row" role="group" aria-label="Pick a shared library">
        {libs.map(([n], k) => (
          <button key={n} type="button" className={`l7-chip ${pick === k ? 'is-on' : ''}`} aria-pressed={pick === k} onClick={() => setPick(k)}>
            🧩 {n}
          </button>
        ))}
      </div>
      <ul className="l7-shared-progs" aria-label="Programs on this computer">
        {programs.map(([p, icon, d]) => (
          <motion.li key={p} className={users.includes(p) ? 'is-on' : ''} animate={{ y: users.includes(p) ? -4 : 0 }}>
            <span aria-hidden="true">{icon}</span>
            <strong>{p}</strong>
            <small>{d}</small>
          </motion.li>
        ))}
      </ul>
      <AnimatePresence mode="wait">
        <motion.p key={name} className="l7-msg" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} aria-live="polite">
          <code>{name}</code> ({what}): <strong>one copy</strong>, needed by {users.length} program{users.length > 1 ? 's' : ''}. Delete it and{' '}
          {users.length > 1 ? 'they all break' : 'it breaks'}.
        </motion.p>
      </AnimatePresence>
    </div>
  )
}

const UPDATED = ['sudo apt update']
const GIT = ['sudo apt install git']

export default function Deps() {
  return (
    <Section
      id="deps"
      eyebrow="Part 4 · Dependencies"
      title="A dependency is a package another package needs"
      intro="Programs rarely work alone. apt finds what they need and installs it for you."
      steps={1}
    >
      <ul className="l7-points">
        <li>Many programs share the same building blocks, called libraries.</li>
        <li>Linux keeps one copy of each library, and every program that needs it uses that copy.</li>
        <li>Tap a library to see which programs need it.</li>
      </ul>
      <Reveal>
        <SharedLib />
      </Reveal>
      <Step n={1}>
        <h3 className="sub">apt installs the dependencies for you</h3>
        <ul className="l7-points">
          <li>
            You ask for <code>git</code>.
          </li>
          <li>
            apt adds what git needs: <code>git-man</code> and <code>liberror-perl</code> (“additional packages”).
          </li>
          <li>Later, when nothing needs them, apt can remove them too.</li>
        </ul>
        <SimWin prep={UPDATED} cmds={GIT} short />
      </Step>
      <Callout>Your web projects have dependencies too: npm install reads package.json and downloads them, the same idea as apt.</Callout>
    </Section>
  )
}
