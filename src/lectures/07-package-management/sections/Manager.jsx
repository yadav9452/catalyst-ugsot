import { AnimatePresence, motion } from 'framer-motion'
import { useState } from 'react'
import { Reveal, Section, Step } from '../../../design-system'
import { SimWin } from './TermWin'

/* ---------- Seven jobs ---------- */

const jobs = [
  ['⬇️', 'Downloads packages from repositories', 'You never visit a website. apt knows where the software lives and fetches it.', 'Get:1 http://archive.ubuntu.com/ubuntu noble/main amd64 git …'],
  ['🧩', 'Resolves and installs dependencies', 'It works out every piece a program needs, and the pieces those need, and installs them all.', 'The following additional packages will be installed:\n  git-man liberror-perl'],
  ['🗂', 'Maintains a local database', 'It remembers what is installed, which version, and why. That’s how it can update or remove things later.', 'dpkg -l git\nii  git  1:2.43.0-1ubuntu7.1  …'],
  ['🔄', 'Handles updates and upgrades', 'One command checks every installed program for newer versions and installs them.', 'sudo apt update && sudo apt upgrade'],
  ['🧹', 'Removes software cleanly', 'It knows every file a package added, so it can take them all away again, plus unused dependencies.', 'sudo apt remove git\nsudo apt autoremove'],
  ['⚖️', 'Prevents package conflicts', 'Two programs that can’t live together, or need different versions of a library? It stops before anything breaks.', 'The following packages have unmet dependencies…'],
  ['🔏', 'Verifies package authenticity', 'Every package is digitally signed. A file that was tampered with is refused.', 'W: GPG error: … The following signatures were invalid'],
]

function Jobs() {
  const [pick, setPick] = useState(0)
  const j = jobs[pick]
  return (
    <div className="l7-jobs">
      <ol className="l7-jobs-list">
        {jobs.map((x, k) => (
          <li key={x[1]}>
            <button type="button" className={`l7-job ${pick === k ? 'is-on' : ''}`} aria-pressed={pick === k} onClick={() => setPick(k)}>
              <span className="l7-job-n">{k + 1}</span>
              <span aria-hidden="true">{x[0]}</span> {x[1]}
            </button>
          </li>
        ))}
      </ol>
      <AnimatePresence mode="wait">
        <motion.div key={pick} className="l7-job-detail" initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} aria-live="polite">
          <span className="l7-job-big" aria-hidden="true">
            {j[0]}
          </span>
          <h3>{j[1]}</h3>
          <p>{j[2]}</p>
          <pre className="l7-pre">{j[3]}</pre>
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

const NGINX = ['sudo apt install nginx']
const UPDATED = ['sudo apt update']

export default function Manager() {
  return (
    <Section
      id="manager"
      eyebrow="Part 3 · What a package manager does"
      title="You say what. It works out how."
      intro="A package manager is a tool for installing, updating, configuring and removing packages. On Ubuntu it’s called apt."
      steps={1}
    >
      <Reveal className="l7-two l7-two-top">
        <div>
          <p className="l7-main">One command, many jobs.</p>
          <p className="l7-lead">
            Remember the nginx hunt? You type <code>sudo apt install nginx</code>. apt finds it, sees it needs nginx-common, downloads both, checks they’re genuine and
            installs them in the right order. You did none of that by hand.
          </p>
        </div>
        <SimWin prep={UPDATED} cmds={NGINX} short />
      </Reveal>
      <Step n={1}>
        <h3 className="sub">Its seven jobs: tap each one</h3>
        <Jobs />
      </Step>
    </Section>
  )
}
