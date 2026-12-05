import { AnimatePresence, LayoutGroup, motion } from 'framer-motion'
import { useState } from 'react'
import { Reveal, Section } from '../../../design-system'

/* ---------- APT vs dpkg ---------- */


/* ---------- Step through sudo apt install nginx: who is working, where the .deb files are, what the terminal prints ---------- */

const LANES = [
  ['you', '🧑‍💻', 'You'],
  ['apt', '🧠', 'apt'],
  ['dpkg', '✋', 'dpkg'],
  ['disk', '💾', 'Your disk'],
]

// who = the lane that is working; debs = where the two package files are; log = what the terminal adds
const STAGES = [
  { who: 'you', title: 'You type the command', say: ['You ask for nginx by name. That’s all you do.', 'sudo is there because installing changes the whole computer, so it needs root.', 'From here on, apt and dpkg do the work.'], log: ['$ sudo apt install nginx'], debs: null },
  { who: 'apt', title: 'apt reads its list', say: ['apt doesn’t search the internet. It reads the list it saved when you ran apt update.', 'The list says which version of nginx exists and where to download it.', 'No list, or an old one? apt can’t find the package.'], log: ['Reading package lists... Done'], debs: null },
  { who: 'apt', title: 'apt finds the dependencies', say: ['nginx can’t work alone: it needs another package, nginx-common.', 'apt reads this from nginx’s details and adds nginx-common for you.', 'These extra packages are the dependencies. apt shows them before it starts.'], log: ['The following additional packages will be installed:', '  nginx-common'], debs: null },
  { who: 'apt', title: 'apt downloads both .deb files', say: ['apt downloads one .deb file for each package from the repository.', 'It checks each file’s digital signature, so a changed or fake file is refused.', 'The two 📦 files now sit with apt.'], log: ['Get:1 http://archive.ubuntu.com … nginx-common', 'Get:2 http://archive.ubuntu.com … nginx'], debs: 'apt' },
  { who: 'dpkg', title: 'apt hands them to dpkg', say: ['apt’s job is done. It passes the .deb files to dpkg.', 'dpkg opens each one and copies its files to the right folders on the disk.', 'It does nginx-common first, because nginx needs it to be there already.'], log: ['Unpacking nginx-common ...', 'Unpacking nginx ...'], debs: 'dpkg' },
  { who: 'disk', title: 'Done: nginx is installed', say: ['dpkg runs each package’s setup steps and records it as installed.', 'On Ubuntu, nginx even starts by itself, ready to serve web pages.', 'You typed one line. apt and dpkg did six jobs.'], log: ['Setting up nginx-common ...', 'Setting up nginx ...'], debs: 'disk' },
]

function InstallStepper() {
  const [n, setN] = useState(0)
  const st = STAGES[n]
  const log = STAGES.slice(0, n + 1).flatMap((x) => x.log)
  return (
    <div className="l7-is">
      <LayoutGroup>
        <ol className="l7-is-lanes">
          {LANES.map(([k, icon, name]) => (
            <li key={k} className={st.who === k ? 'is-on' : ''}>
              <span className="l7-is-icon" aria-hidden="true">
                {icon}
              </span>
              <strong>{name}</strong>
              <div className="l7-is-debs">
                {st.debs === k &&
                  ['nginx-common', 'nginx'].map((d) => (
                    <motion.span key={d} layoutId={`deb-${d}`} className={`l7-is-deb ${k === 'disk' ? 'is-done' : ''}`}>
                      {k === 'disk' ? `✓ ${d}` : `📦 ${d}.deb`}
                    </motion.span>
                  ))}
              </div>
            </li>
          ))}
        </ol>
      </LayoutGroup>
      <div className="l7-is-body">
        <AnimatePresence mode="wait">
          <motion.div key={n} className="l7-is-say" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} aria-live="polite">
            <p className="l7-is-count">
              Step {n + 1} of {STAGES.length}
            </p>
            <h4>{st.title}</h4>
            <ul className="l7-points">
              {st.say.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </motion.div>
        </AnimatePresence>
        <pre className="l7-pre l7-is-log">
          {log.map((l, i) => (
            <motion.span key={i} className={l.startsWith('$') ? 'is-cmd' : ''} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              {l + '\n'}
            </motion.span>
          ))}
        </pre>
      </div>
      <div className="l7-is-btns">
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => setN(n - 1)} disabled={n === 0}>
          ← Back
        </button>
        {n < STAGES.length - 1 ? (
          <button type="button" className="btn btn-primary btn-sm" onClick={() => setN(n + 1)}>
            Next step →
          </button>
        ) : (
          <button type="button" className="btn btn-primary btn-sm" onClick={() => setN(0)}>
            ↺ Start again
          </button>
        )}
      </div>
    </div>
  )
}

export default function AptDpkg() {
  return (
    <Section
      id="apt"
      eyebrow="Part 5 · apt and dpkg"
      title="Two tools, one team"
      intro="Ubuntu installs software with two tools that work together: apt and dpkg."
      tone="alt"
    >
      <div className="l7-ad-what">
        <div>
          <h3>
            <code>dpkg</code> = Debian package
          </h3>
          <ul className="l7-points">
            <li>The older, basic installer.</li>
            <li>Give it a .deb file and it unpacks it onto your disk.</li>
            <li>It can’t download anything, and it doesn’t fetch dependencies.</li>
          </ul>
        </div>
        <div>
          <h3>
            <code>apt</code> = Advanced Package Tool
          </h3>
          <ul className="l7-points">
            <li>Built on top of dpkg, to do the rest of the work.</li>
            <li>Finds packages online and fetches their dependencies.</li>
            <li>Then hands each .deb file to dpkg to install.</li>
          </ul>
        </div>
      </div>
      <p className="l7-main">Step through sudo apt install nginx and watch who does each job.</p>
      <Reveal>
        <InstallStepper />
      </Reveal>
    </Section>
  )
}
