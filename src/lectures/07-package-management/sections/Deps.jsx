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
          <code>{name}</code> ({what}): <strong>one copy</strong> on the disk, used by {users.length} program{users.length > 1 ? 's' : ''}. Delete it and{' '}
          {users.length > 1 ? 'they all break' : 'it breaks'}. That’s why apt keeps track of who needs what.
        </motion.p>
      </AnimatePresence>
    </div>
  )
}

const UPDATED = ['sudo apt update']
const SHOW = ['apt show curl']
const GIT = ['sudo apt install git']

export default function Deps() {
  return (
    <Section
      id="deps"
      eyebrow="Part 5 · Dependencies"
      title="Programs rarely work alone"
      intro="Most programs use shared libraries: code that many programs need, like reading files or encrypting data. A package that needs another package has a dependency."
      steps={2}
    >
      <Reveal>
        <SharedLib />
      </Reveal>
      <Step n={1}>
        <h3 className="sub">See a package’s dependencies before you install it</h3>
        <div className="l7-two l7-two-top">
          <div>
            <p className="l7-main">The Depends line lists what it needs.</p>
            <p className="l7-lead">
              <code>apt show</code> reads a package’s metadata. curl needs <code>libc6</code> and <code>libssl3t64</code>. You don’t install those yourself: apt does.
            </p>
          </div>
          <SimWin prep={UPDATED} cmds={SHOW} />
        </div>
      </Step>
      <Step n={2}>
        <h3 className="sub">Dependency resolution: apt finds them all</h3>
        <div className="l7-two l7-two-top">
          <div>
            <p className="l7-main">“additional packages” = the dependencies.</p>
            <p className="l7-lead">
              You asked for git. apt added <code>git-man</code> and <code>liberror-perl</code> and marked them “automatically installed”. That label matters later: when nothing
              needs them any more, apt can clean them away (Part 9).
            </p>
          </div>
          <SimWin prep={UPDATED} cmds={GIT} short />
        </div>
      </Step>
      <Callout>
        Your web projects have dependencies too. A React app lists them in package.json, and npm install downloads hundreds of them, plus their dependencies: the same idea
        as apt, for JavaScript.
      </Callout>
    </Section>
  )
}
