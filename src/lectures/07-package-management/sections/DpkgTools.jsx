import { AnimatePresence, motion } from 'framer-motion'
import { useState } from 'react'
import { Callout, Reveal, Section, Step } from '../../../design-system'
import { SimPair, SimWin } from './TermWin'

/* ---------- Four questions dpkg answers about YOUR computer (book Tables 14-9 to 14-12) ---------- */

const NGINX = ['sudo apt update', 'sudo apt install nginx']
const asks = [
  ['dpkg -l', 'What is installed?', 'Lists every installed package. ii = installed and working.', ['dpkg -l']],
  ['dpkg -s', 'Is this one installed?', 'The status of one package: “install ok installed”, its version and what it depends on.', ['dpkg -s curl']],
  ['dpkg -S', 'Which package owns this file?', 'Found a file and wonder where it came from? -S (capital S) searches.', ['dpkg -S /usr/sbin/nginx']],
  ['dpkg -L', 'What did this package install?', 'Lists every file a package put on the disk.', ['dpkg -L nginx']],
]

function DpkgPicker() {
  const [i, setI] = useState(0)
  const [opt, q, say, cmds] = asks[i]
  return (
    <div className="l7-dpkg">
      <div className="l7-dpkg-btns" role="group" aria-label="What do you want to know?">
        {asks.map(([o, question], k) => (
          <button key={o} type="button" className={`l7-dpkg-btn ${i === k ? 'is-on' : ''}`} aria-pressed={i === k} onClick={() => setI(k)}>
            <code>{o}</code>
            <small>{question}</small>
          </button>
        ))}
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={opt} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
          <p className="l7-main">{q}</p>
          <p className="l7-lead">{say}</p>
          <SimWin prep={NGINX} cmds={cmds} />
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

/* ---------- Installing a .deb you downloaded yourself ---------- */

const DEB = 'Downloads/code_1.95.3-1731513102_amd64.deb'
const UPDATED = ['sudo apt update']
const TRY = ['ls Downloads', `sudo dpkg -i ${DEB}`]
const FIX = ['sudo apt install -f', 'code --version']
const BROKEN = ['sudo apt update', `sudo dpkg -i ${DEB}`]
const ONE_GO = [`sudo apt install ./${DEB}`]

const rh = [
  ['List installed packages', 'dpkg -l', 'rpm -qa'],
  ['Is a package installed?', 'dpkg -s nginx', 'rpm -q nginx'],
  ['Which package owns a file?', 'dpkg -S /usr/bin/curl', 'rpm -qf /usr/bin/curl'],
  ['Install a package file', 'sudo dpkg -i file.deb', 'sudo rpm -i file.rpm'],
]

export default function DpkgTools() {
  return (
    <Section
      id="dpkg"
      eyebrow="Part 11 · dpkg tools"
      title="Ask dpkg about your own computer"
      intro="apt knows what’s in the repository. dpkg knows what’s on your disk. Pick a question to see the command that answers it."
      steps={2}
    >
      <Reveal>
        <DpkgPicker />
      </Reveal>
      <Step n={1}>
        <h3 className="sub">Installing a .deb you downloaded</h3>
        <p className="l7-lead">
          Some programs, like VS Code or Google Chrome, aren’t in Ubuntu’s repositories. Their website gives you a .deb file instead. dpkg can install it, but dpkg doesn’t
          fetch dependencies.
        </p>
        <SimPair main="dpkg -i stops: dependencies are missing" prep={UPDATED} cmds={TRY}>
          The package is unpacked but not set up (dpkg -l shows iU). dpkg tells you exactly which packages are missing.
        </SimPair>
        <SimPair main="apt install -f fixes it" prep={BROKEN} cmds={FIX} short>
          <code>-f</code> means fix broken: apt downloads the missing dependencies and finishes the install.
        </SimPair>
        <SimPair main="Or let apt do both steps at once" prep={UPDATED} cmds={ONE_GO} short>
          Give apt the file’s path (starting with <code>./</code>) and it reads the .deb and installs its dependencies from the repository.
        </SimPair>
      </Step>
      <Step n={2}>
        <h3 className="sub">The same questions on Red Hat systems</h3>
        <div className="table-wrap l7-table">
          <table className="compare">
            <thead>
              <tr>
                <th scope="col">Task</th>
                <th scope="col">Ubuntu (dpkg)</th>
                <th scope="col">Fedora, Red Hat (rpm)</th>
              </tr>
            </thead>
            <tbody>
              {rh.map(([t, d, r]) => (
                <tr key={t}>
                  <th scope="row">{t}</th>
                  <td>
                    <code>{d}</code>
                  </td>
                  <td>
                    <code>{r}</code>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Callout>Only install .deb files from the program’s official website. A .deb runs its setup scripts as root, so a fake one can do anything to your computer.</Callout>
      </Step>
    </Section>
  )
}
