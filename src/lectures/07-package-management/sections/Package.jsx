import { AnimatePresence, motion } from 'framer-motion'
import { useState } from 'react'
import { Callout, Reveal, Section, Step } from '../../../design-system'

/* ---------- Unbox a .deb ---------- */

const contents = [
  {
    k: 'bin',
    icon: '⚙️',
    name: 'Executable program files',
    where: '/usr/sbin/nginx',
    text: 'The program itself: the file your computer actually runs when you type nginx.',
  },
  {
    k: 'lib',
    icon: '🧩',
    name: 'Required libraries (if bundled)',
    where: '/usr/lib/…',
    text: 'Shared code the program uses. Usually these come as separate packages (dependencies) so many programs can share one copy.',
  },
  {
    k: 'conf',
    icon: '🛠',
    name: 'Configuration files',
    where: '/etc/nginx/nginx.conf',
    text: 'Settings you can change, like which port the web server listens on. They live in /etc, which you met in Lecture 5.',
  },
  {
    k: 'doc',
    icon: '📖',
    name: 'Documentation',
    where: '/usr/share/doc/nginx/',
    text: 'Manuals and help pages, so man nginx works.',
  },
  {
    k: 'scripts',
    icon: '📜',
    name: 'Setup scripts',
    where: 'inside the package',
    text: 'Small scripts that run before and after installing. nginx’s scripts start the web server for you.',
  },
  {
    k: 'meta',
    icon: '🏷',
    name: 'Metadata',
    where: 'inside the package',
    text: 'Information about the package: its name, version, who made it, and which other packages it depends on.',
    sample: ['Package: nginx', 'Version: 1.24.0-2ubuntu7.1', 'Architecture: amd64', 'Depends: libc6 (>= 2.34), nginx-common, libssl3t64', 'Description: small, powerful, scalable web/proxy server'],
  },
]

function Unbox() {
  const [open, setOpen] = useState(false)
  const [pick, setPick] = useState('bin')
  const c = contents.find((x) => x.k === pick)
  return (
    <div className="l7-unbox">
      <button type="button" className={`l7-box ${open ? 'is-open' : ''}`} onClick={() => setOpen(!open)} aria-pressed={open} aria-label={open ? 'Close the package' : 'Open the package'}>
        <motion.span className="l7-box-icon" aria-hidden="true" animate={{ rotate: open ? [0, -10, 10, 0] : 0, scale: open ? 1.1 : 1 }} transition={{ duration: 0.5 }}>
          {open ? '🗃' : '📦'}
        </motion.span>
        <code>nginx_1.24.0-2ubuntu7.1_amd64.deb</code>
        <small>{open ? 'Opened. Pick a part →' : 'Click to open the package'}</small>
      </button>
      <div className="l7-unbox-side">
        <AnimatePresence>
          {open && (
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}>
              <div className="l7-parts" role="group" aria-label="What’s inside the package">
                {contents.map((x, k) => (
                  <motion.button
                    key={x.k}
                    type="button"
                    className={`l7-chip ${pick === x.k ? 'is-on' : ''}`}
                    aria-pressed={pick === x.k}
                    onClick={() => setPick(x.k)}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: k * 0.08 }}
                  >
                    <span aria-hidden="true">{x.icon}</span> {x.name}
                  </motion.button>
                ))}
              </div>
              <div className="l7-part-detail" aria-live="polite">
                <p>
                  <strong>{c.name}</strong> <code>{c.where}</code>
                </p>
                <p>{c.text}</p>
                {c.sample && (
                  <pre className="l7-pre">
                    {c.sample.join('\n')}
                  </pre>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        {!open && <p className="l7-unbox-wait">A package is like a parcel: everything a program needs, packed in one file, with a label on the outside.</p>}
      </div>
    </div>
  )
}

/* ---------- Read a package file name ---------- */

const nameParts = [
  ['nginx', 'name', 'The package name. This is what you type in apt install nginx.'],
  ['_', 'sep', 'Underscores separate the parts.'],
  ['1.24.0', 'version', 'The version made by the program’s authors.'],
  ['-2ubuntu7.1', 'revision', 'Ubuntu’s own revision: how many times Ubuntu has repackaged or patched this version.'],
  ['_', 'sep', 'Underscores separate the parts.'],
  ['amd64', 'arch', 'The processor type (architecture). amd64 = normal 64-bit Intel/AMD PCs. Apple Silicon and phones use arm64.'],
  ['.deb', 'ext', 'The file type: a Debian package, used by Debian, Ubuntu and Linux Mint.'],
]

function FileName() {
  const [pick, setPick] = useState(0)
  return (
    <div className="l7-anat">
      <p className="l7-pick-label">Click each part of the file name</p>
      <div className="l7-anat-line" role="group" aria-label="Parts of a package file name">
        {nameParts.map(([t, , ], k) => (
          <button key={k} type="button" className={`l7-anat-part ${pick === k ? 'is-on' : ''}`} aria-pressed={pick === k} onClick={() => setPick(k)}>
            {t}
          </button>
        ))}
      </div>
      <p className="l7-anat-explain" aria-live="polite">
        <strong>{nameParts[pick][1] === 'sep' ? 'separator' : nameParts[pick][1]}</strong> {nameParts[pick][2]}
      </p>
    </div>
  )
}

/* ---------- Who makes a package (book: upstream → maintainer → repository) ---------- */

const makers = [
  ['👩‍💻', 'Upstream author', 'Writes the program and shares its source code. Example: the nginx team.'],
  ['🧑‍🔧', 'Package maintainer', 'Often works for Ubuntu. Builds the program for Ubuntu, adds the metadata and setup scripts, and fixes it to fit in.'],
  ['🗄', 'Repository', 'The finished .deb is signed and stored on Ubuntu’s servers.'],
  ['💻', 'You', 'One command downloads and installs it: sudo apt install nginx.'],
]

function Makers() {
  return (
    <ol className="l7-makers">
      {makers.map(([icon, t, d], k) => (
        <Reveal as="li" key={t} delay={k * 0.08} className="l7-maker">
          <span className="l7-maker-icon" aria-hidden="true">
            {icon}
          </span>
          <strong>{t}</strong>
          <small>{d}</small>
        </Reveal>
      ))}
    </ol>
  )
}

/* ---------- Package families (book Table 14-1 and 14-2) ---------- */

const distros = [
  ['Ubuntu', 'deb'],
  ['Fedora', 'rpm'],
  ['Debian', 'deb'],
  ['Red Hat Enterprise Linux', 'rpm'],
  ['Linux Mint', 'deb'],
  ['CentOS', 'rpm'],
  ['Raspberry Pi OS', 'deb'],
  ['openSUSE', 'rpm'],
]

function FamilySort() {
  const [ans, setAns] = useState({})
  const score = distros.filter((t, k) => ans[k] === t[1]).length
  const answered = Object.keys(ans).length
  return (
    <div className="l7-sort">
      <p className="l7-pick-label">Which family? Tap .deb or .rpm for each Linux</p>
      <ul className="l7-sort-list">
        {distros.map(([t, right], k) => (
          <li key={t} className={ans[k] ? (ans[k] === right ? 'is-right' : 'is-wrong') : ''}>
            <span>{t}</span>
            <span className="l7-seg sm" role="group" aria-label={`Package family of ${t}`}>
              {['deb', 'rpm'].map((w) => (
                <button key={w} type="button" className={ans[k] === w ? 'is-on' : ''} aria-pressed={ans[k] === w} onClick={() => setAns((a) => ({ ...a, [k]: w }))}>
                  .{w}
                </button>
              ))}
            </span>
            {ans[k] && (
              <span className="l7-sort-mark" aria-hidden="true">
                {ans[k] === right ? '✓' : '✗'}
              </span>
            )}
          </li>
        ))}
      </ul>
      <p className="l7-score" aria-live="polite">
        {answered === distros.length ? `${score} / ${distros.length} correct${score === distros.length ? ' 🎉' : '. Hint: Debian’s children use .deb; Red Hat’s use .rpm.'}` : `${answered} of ${distros.length} answered`}
      </p>
    </div>
  )
}

const tools = [
  ['Debian style', 'Debian, Ubuntu, Mint, Raspberry Pi OS', '.deb', 'sudo apt install nginx'],
  ['Red Hat style', 'Fedora, Red Hat, CentOS, openSUSE', '.rpm', 'sudo dnf install nginx'],
]

const others = [
  ['Arch Linux', 'pacman', 'sudo pacman -S nginx'],
  ['macOS', 'Homebrew', 'brew install nginx'],
  ['Windows', 'winget', 'winget install Git.Git'],
]

export default function Package() {
  return (
    <>
      <Section
        id="package"
        eyebrow="Part 1 · What is a package?"
        title="One file with everything a program needs"
        intro="A package is a compressed archive file used to install software on Linux. Open one and look inside."
        steps={2}
      >
        <Reveal>
          <Unbox />
        </Reveal>
        <Step n={1}>
          <h3 className="sub">A package’s name tells you a lot</h3>
          <FileName />
        </Step>
        <Step n={2}>
          <h3 className="sub">Who makes a package?</h3>
          <p className="l7-lead">Four steps take a program from the person who writes it to your computer.</p>
          <Makers />
        </Step>
        <Callout>
          A Node.js project works the same way. Its package.json is the metadata: name, version and dependencies. npm install reads it and fetches every dependency, just
          like apt.
        </Callout>
      </Section>

      <Section
        id="families"
        eyebrow="Part 2 · Package families"
        title="Two big families: .deb and .rpm"
        intro="Most Linux systems use one of two package formats. A package made for one family won’t install on the other."
        tone="alt"
        steps={1}
      >
        <Reveal>
          <FamilySort />
        </Reveal>
        <Step n={1}>
          <h3 className="sub">Same job, different commands</h3>
          <div className="table-wrap l7-table">
            <table className="compare">
              <thead>
                <tr>
                  <th scope="col">Family</th>
                  <th scope="col">Used by</th>
                  <th scope="col">Files</th>
                  <th scope="col">Install nginx</th>
                </tr>
              </thead>
              <tbody>
                {tools.map((f) => (
                  <tr key={f[0]}>
                    <th scope="row">{f[0]}</th>
                    <td>{f[1]}</td>
                    <td>
                      <code>{f[2]}</code>
                    </td>
                    <td>
                      <code>{f[3]}</code>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="l7-lead l7-mt">
            We use Ubuntu, so this course uses the Debian family: .deb files and <strong>apt</strong>. Other systems have their own package managers:
          </p>
          <ul className="l7-others">
            {others.map(([sys, pm, c]) => (
              <li key={sys}>
                <strong>{sys}</strong> <span>{pm}</span> <code>{c}</code>
              </li>
            ))}
          </ul>
        </Step>
      </Section>
    </>
  )
}
