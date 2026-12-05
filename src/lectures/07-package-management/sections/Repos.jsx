import { useState } from 'react'
import { Reveal, Section, Step } from '../../../design-system'

/* ---------- Where apt looks ---------- */

const sources = [
  ['Types: deb', 'This source offers ready-made .deb packages.'],
  ['URIs: http://archive.ubuntu.com/ubuntu/', 'The address of the repository: the server apt downloads from.'],
  ['Suites: noble noble-updates noble-backports', 'noble is the code name of Ubuntu 24.04. noble-updates holds bug fixes released after 24.04 came out.'],
  [
    'Components: main restricted universe multiverse',
    'Sections of the repository. main = supported by Ubuntu; universe = kept by the community; restricted and multiverse = software with licence limits.',
  ],
  ['Signed-By: /usr/share/keyrings/ubuntu-archive-keyring.gpg', 'The key apt uses to check that every package really comes from Ubuntu and hasn’t been changed.'],
]

function SourcesFile() {
  const [pick, setPick] = useState(1)
  return (
    <div className="l7-src">
      <div className="l7-tty">
        <div className="l7-tty-bar">
          <span className="l7-dots" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <span>/etc/apt/sources.list.d/ubuntu.sources</span>
        </div>
        <div className="l7-src-lines" role="group" aria-label="Lines of the sources file">
          {sources.map(([line], k) => (
            <button key={line} type="button" className={`l7-src-line ${pick === k ? 'is-on' : ''}`} aria-pressed={pick === k} onClick={() => setPick(k)}>
              {line}
            </button>
          ))}
        </div>
      </div>
      <p className="l7-anat-explain" aria-live="polite">
        {sources[pick][1]}
      </p>
    </div>
  )
}

const whys = [
  ['🏛', 'Centralisation', 'All software comes from official, checked servers. One place to look.'],
  ['🔏', 'Security', 'Packages are digitally signed, and apt checks the signature before installing.'],
  ['🏷', 'Version control', 'Only stable, tested versions go in, and they’re built to work together.'],
  ['🔄', 'Automated updates', 'Your system knows where every program came from, so it can update them all automatically.'],
]

/* Book: a distribution keeps several repositories for different stages, plus third-party ones. */
export default function Repos() {
  return (
    <Section
      id="repos"
      eyebrow="Part 3 · Repositories"
      title="Where packages live"
      intro="A repository is a store of packages on the internet: thousands of them, each built for your Linux, with their versions, dependencies and digital signatures."
      tone="alt"
      steps={2}
    >
      <Reveal>
        <div className="card-grid four">
          {whys.map(([icon, t, d]) => (
            <div key={t} className="card">
              <span className="card-icon" aria-hidden="true">
                {icon}
              </span>
              <h4>{t}</h4>
              <p>{d}</p>
            </div>
          ))}
        </div>
      </Reveal>
      <Step n={1}>
        <h3 className="sub">How does apt know where to look?</h3>
        <p className="l7-lead">A small settings file lists the repositories. Click each line.</p>
        <SourcesFile />
      </Step>
      <Step n={2}>
        <h3 className="sub">Two more things to know</h3>
        <ul className="l7-points">
          <li>
            <strong>Safe:</strong> every package is digitally signed. apt checks the signature and refuses anything changed on the way.
          </li>
          <li>
            <strong>Third-party repositories:</strong> some tools (like Node.js or Docker) have their own. Add one only if you trust its makers: it installs software as root.
          </li>
        </ul>
      </Step>
    </Section>
  )
}
