import { AnimatePresence, motion } from 'framer-motion'
import { useState } from 'react'
import { Reveal, Section, Step } from '../../../design-system'
import { SimWin } from './TermWin'

/* ---------- Six jobs ---------- */

const jobs = [
  ['⬇️', 'Downloads it for you', ['No websites, no zip files.', 'apt knows where the software lives and fetches it.'], 'Get:1 http://archive.ubuntu.com/ubuntu noble/main amd64 nginx …'],
  ['🔏', 'Checks it’s genuine', ['Every package is digitally signed.', 'A file changed on the way is refused.'], 'W: GPG error: … The following signatures were invalid'],
  ['🧩', 'Brings what it needs', ['Programs need other packages (dependencies).', 'apt finds them all and installs them first.'], 'The following additional packages will be installed:\n  nginx-common'],
  ['🗂', 'Remembers what’s installed', ['It keeps a list: every package, its version, its files.', 'That’s how it can update or remove things later.'], 'apt list --installed nginx\nnginx/noble,now 1.24.0-2ubuntu7 amd64 [installed]'],
  ['🧹', 'Removes it cleanly', ['It knows every file a package added.', 'It takes them all away, plus leftovers nobody needs.'], 'sudo apt remove nginx\nsudo apt autoremove'],
  ['🔄', 'Keeps everything up to date', ['One command checks every program for a newer version.', 'Security fixes arrive the same way.'], 'sudo apt update && sudo apt upgrade'],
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
          <ul className="l7-points">
            {j[2].map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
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
      eyebrow="Part 2 · What a package manager does"
      title="One tool that installs, updates and removes software"
      intro="A package manager installs, updates and removes packages for you."
      steps={1}
    >
      <p className="l7-apt-name">
        <span aria-hidden="true">📦</span>
        <span>
          On Ubuntu, the package manager is <strong>apt</strong>. Debian and Linux Mint use apt too. Other Linux systems have their own, like{' '}
          <code>dnf</code> on Fedora.
        </span>
      </p>
      <Reveal className="l7-two l7-mgr">
        <div className="l7-mgr-left">
          <p className="l7-main">You say what. apt works out how.</p>
          <ol className="l7-mgr-steps">
            {[
              ['You type one line', <code key="c">sudo apt install nginx</code>],
              ['apt reads its list', 'It checks the package list to find nginx.'],
              ['It finds the dependencies', 'nginx also needs nginx-common (“additional packages”).'],
              ['It asks you first', 'How big the download is, then Do you want to continue? [Y/n]'],
              ['It downloads and checks', 'Both packages are fetched and checked to be genuine.'],
              ['It installs in the right order', 'nginx-common first, then nginx. Done.'],
            ].map(([t, d], k) => (
              <li key={k}>
                <b>{k + 1}</b>
                <span>
                  <strong>{t}</strong>
                  <small>{d}</small>
                </span>
              </li>
            ))}
          </ol>
        </div>
        <SimWin prep={UPDATED} cmds={NGINX} short />
      </Reveal>
      <Step n={1}>
        <h3 className="sub">Six jobs it does for you: tap each one</h3>
        <Jobs />
      </Step>
    </Section>
  )
}
