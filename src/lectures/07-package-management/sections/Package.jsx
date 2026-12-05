import { AnimatePresence, motion } from 'framer-motion'
import { useState } from 'react'
import { Reveal, Section, Step } from '../../../design-system'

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
    text: 'Settings you can change, like which port the web server listens on. They live in /etc.',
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


export default function Package() {
  return (
    <>
      <Section
        id="package"
        eyebrow="Part 1 · What is a package?"
        title="One file with everything a program needs"
        intro="A package is a compressed archive file used to install software on Linux. Open one and look inside."
        steps={1}
      >
        <Reveal>
          <Unbox />
        </Reveal>
        <Step n={1}>
          <h3 className="sub">A package’s name tells you a lot</h3>
          <FileName />
        </Step>
      </Section>

    </>
  )
}
