import { AnimatePresence, motion } from 'framer-motion'
import { useState } from 'react'
import { Callout, Section, Step } from '../../../design-system'
import TermWin, { Cmd } from './TermWin'

/* ---------- Owner / group badge ---------- */


function Badge({ label, value }) {
  return (
    <span className="l6-own-badge">
      <small>{label}</small>
      <AnimatePresence mode="popLayout">
        <motion.b
          key={value}
          initial={{ rotateX: 90, opacity: 0 }}
          animate={{ rotateX: 0, opacity: 1 }}
          exit={{ rotateX: -90, opacity: 0 }}
          transition={{ duration: 0.35 }}
        >
          {value}
        </motion.b>
      </AnimatePresence>
    </span>
  )
}

/* ---------- -R: the whole folder or just the folder? ---------- */

const tree = ['newdir/', 'newdir/index.html', 'newdir/css/', 'newdir/css/style.css']

function Recursive() {
  const [rec, setRec] = useState(true)
  const [owners, setOwners] = useState(() => tree.map(() => 'student'))
  const run = () => setOwners(tree.map((_, i) => (rec || i === 0 ? 'demo' : 'student')))
  return (
    <div className="l6-rec">
      <div className="l6-rec-left">
        <label className="l6-check">
          <input
            type="checkbox"
            checked={rec}
            onChange={(e) => {
              setRec(e.target.checked)
              setOwners(tree.map(() => 'student'))
            }}
          />{' '}
          -R (recursive: everything inside too)
        </label>
        <TermWin compact className="l6-cmdwin">
          <Cmd>sudo chown {rec ? '-R ' : ''}demo newdir</Cmd>
        </TermWin>
        <div className="l6-sym-btns">
          <button type="button" className="btn btn-primary btn-sm" onClick={run}>
            Run it
          </button>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => setOwners(tree.map(() => 'student'))}>
            ↺ Reset
          </button>
        </div>
      </div>
      <ul className="l6-rec-tree">
        {tree.map((p, i) => (
          <motion.li
            key={p}
            style={{ paddingLeft: `${(p.split('/').length - (p.endsWith('/') ? 2 : 1)) * 22}px` }}
            animate={{ backgroundColor: owners[i] === 'demo' ? '#e7f7ee' : '#ffffff' }}
            transition={{ delay: i * 0.12 }}
          >
            <span aria-hidden="true">{p.endsWith('/') ? '📁' : '📄'}</span> {p.split('/').filter(Boolean).pop()}
            {p.endsWith('/') ? '/' : ''}
            <code className={owners[i] === 'demo' ? 'is-new' : ''}>{owners[i]}</code>
          </motion.li>
        ))}
      </ul>
    </div>
  )
}

/* ---------- The four ways to write the owner (book Table 9-7) ---------- */

const forms = [
  ['demo', { owner: 'demo', group: 'student' }, 'A name alone: new owner, the group stays.'],
  ['demo:devs', { owner: 'demo', group: 'devs' }, 'owner:group changes both.'],
  [':devs', { owner: 'student', group: 'devs' }, 'Colon first: only the group changes.'],
  ['demo:', { owner: 'demo', group: 'demo' }, 'Name and a colon, nothing after: owner demo, group = demo’s own login group.'],
]

function ChownForms() {
  const [i, setI] = useState(0)
  const [arg, after, say] = forms[i]
  return (
    <div className="l6-cforms">
      <div className="l6-bookspec-btns" role="group" aria-label="chown argument">
        {forms.map(([a], k) => (
          <button key={a} type="button" className={`l6-chip ${i === k ? 'is-on' : ''}`} onClick={() => setI(k)} aria-pressed={i === k}>
            {a}
          </button>
        ))}
      </div>
      <div className="l6-cforms-row">
        <div className="l6-own-file is-small">
          <span className="small">before</span>
          <Badge label="owner" value="student" />
          <Badge label="group" value="student" />
        </div>
        <span className="l6-cforms-arrow" aria-hidden="true">
          →
        </span>
        <div className="l6-own-file is-small">
          <span className="small">after</span>
          <Badge label="owner" value={after.owner} />
          <Badge label="group" value={after.group} />
        </div>
      </div>
      <TermWin compact className="l6-cmdwin">
        <Cmd>sudo chown {arg} report.txt</Cmd>
      </TermWin>
      <p className="l6-bookspec-say">{say}</p>
    </div>
  )
}

/* Part 13 opener: which part of ls -l each command changes */
function ChownWhat() {
  const parts = [
    ['-rw-r--r--', 'perm', 'chmod'],
    ['1', '', ''],
    ['student', 'own', 'chown'],
    ['devs', 'grp', 'chgrp'],
    ['120 Nov 29 10:00', '', ''],
    ['report.txt', '', ''],
  ]
  return (
    <div className="l6-ow">
      <h4 className="l6-ow-title">What do chown and chgrp change?</h4>

      <div className="l6-ow-row">
        <p className="l6-ow-step">
          <b>1</b> The names say it
        </p>
        <ul className="l6-umask-what">
          <li>
            <code>chown</code> = <strong>ch</strong>ange <strong>own</strong>er. It can change the group too.
          </li>
          <li>
            <code>chgrp</code> = <strong>ch</strong>ange <strong>gr</strong>ou<strong>p</strong>. Only the group.
          </li>
        </ul>
      </div>

      <div className="l6-ow-row">
        <p className="l6-ow-step">
          <b>2</b> Each command changes one part of ls -l
        </p>
        <div className="l6-cw-line" aria-label="ls -l line: chmod changes the permissions, chown the owner, chgrp the group">
          {parts.map(([t, k, cmd], i) => (
            <span key={i} className={`l6-cw-part ${k ? `is-${k}` : ''}`}>
              <code>{t}</code>
              {cmd && <small>{cmd}</small>}
            </span>
          ))}
        </div>
        <p className="l6-ow-note">chmod changes what each class may do. chown and chgrp change who the owner and group are.</p>
      </div>

      <div className="l6-ow-row">
        <p className="l6-ow-step">
          <b>3</b> Rules to remember
        </p>
        <ul className="l6-um-rules">
          <li>🔒 Giving a file to another user needs sudo.</li>
          <li>✓ chgrp works without sudo if you own the file and are in that group.</li>
          <li>📁 Add -R to change a whole folder.</li>
        </ul>
      </div>

      <p className="l6-ow-abs">
        On a real server: <code>sudo chown -R www-data: /var/www/site</code> hands your website to the web server’s user, so it can read
        the files.
      </p>
    </div>
  )
}

export default function Ownership() {
  return (
    <Section
      id="chown"
      eyebrow="Part 13 · chown and chgrp"
      title="Who owns this file? Change it with chown and chgrp"
      intro="Every file has an owner and a group. These two commands change them."
      tone="alt"
      steps={4}
    >
      <ChownWhat />
      <Step n={1}>
        <p className="l6-main">Four ways to write the owner: tap each one to see the result.</p>
        <ChownForms />
      </Step>
      <Step n={2}>
        <p className="l6-main">chgrp changes only the group.</p>
        <ul className="l6-umask-what l6-ex600">
          <li>
            <code>chgrp devs error.log</code> does the same as <code>chown :devs error.log</code>.
          </li>
          <li>No sudo needed here: you own error.log and you’re in devs.</li>
        </ul>
        <TermWin
          lines={[
            '$ ls -l error.log',
            '-rw-rw-r-- 1 student student 120 Nov 29 10:00 error.log',
            '$ chgrp devs error.log',
            '$ ls -l error.log',
            '-rw-rw-r-- 1 student devs    120 Nov 29 10:00 error.log',
          ]}
        />
      </Step>
      <Step n={3}>
        <p className="l6-main">For folders, add -R to change everything inside too.</p>
        <Recursive />
        <Callout label="Careful with -R">
          <ul className="l6-umask-what">
            <li>Double-check the path first: -R on the wrong folder can change thousands of files.</li>
            <li>chown -R and chgrp -R are safe on the right folder.</li>
            <li>
              chmod -R is risky: <code>chmod -R 644 site/</code> takes x off every folder, so nobody can open them.
            </li>
          </ul>
        </Callout>
      </Step>
      <Step n={4}>
        <p className="l6-main">Why you need chown: a file you copy for a teammate belongs to root until you hand it over.</p>
        <ol className="l6-steps-list l6-ex600">
          <li>
            You need sudo to put a file in demo’s home (<code>~demo</code>), so <strong>root</strong> makes the copy, and root owns it.
          </li>
          <li>demo can read it but can’t change it.</li>
          <li>
            <code>chown demo:</code> hands it over: owner demo, group demo. Now it’s really demo’s file.
          </li>
        </ol>
        <TermWin
          lines={[
            '$ sudo cp notes.txt ~demo',
            '$ sudo ls -l ~demo/notes.txt',
            '-rw-r--r-- 1 root root 25 Nov 29 10:00 /home/demo/notes.txt',
            '$ sudo chown demo: ~demo/notes.txt',
            '$ sudo ls -l ~demo/notes.txt',
            '-rw-r--r-- 1 demo demo 25 Nov 29 10:00 /home/demo/notes.txt',
          ]}
        />
      </Step>
    </Section>
  )
}
