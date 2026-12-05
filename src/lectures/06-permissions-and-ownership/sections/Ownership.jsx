import { AnimatePresence, motion } from 'framer-motion'
import { useState } from 'react'
import { Callout, Reveal, Section, Step } from '../../../design-system'
import TermWin, { Cmd } from './TermWin'

/* ---------- chown / chgrp builder ---------- */

const users = ['student', 'demo']
const groups = ['student', 'demo', 'devs']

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

function ChownBuilder() {
  const [file, setFile] = useState({ owner: 'student', group: 'student' })
  const [tool, setTool] = useState('both')
  const [u, setU] = useState('demo')
  const [g, setG] = useState('demo')
  const cmd =
    { user: `sudo chown ${u}`, group: `sudo chown :${g}`, both: `sudo chown ${u}:${g}`, chgrp: `sudo chgrp ${g}` }[tool] + ' report.txt'
  const run = () =>
    setFile((f) => ({
      owner: tool === 'user' || tool === 'both' ? u : f.owner,
      group: tool === 'user' ? f.group : g,
    }))
  return (
    <div className="l6-own">
      <div className="l6-own-file">
        <span aria-hidden="true">📄</span>
        <code>-rw-r--r-- 1</code>
        <Badge label="owner" value={file.owner} />
        <Badge label="group" value={file.group} />
        <code>report.txt</code>
      </div>
      <div className="l6-seg l6-own-tools" role="group" aria-label="What do you want to change?">
        {[
          ['user', 'Owner only'],
          ['group', 'Group only'],
          ['both', 'Both'],
          ['chgrp', 'chgrp'],
        ].map(([k, t]) => (
          <button key={k} type="button" className={tool === k ? 'is-on' : ''} onClick={() => setTool(k)} aria-pressed={tool === k}>
            {t}
          </button>
        ))}
      </div>
      <div className="l6-own-pick">
        {tool !== 'group' && tool !== 'chgrp' && (
          <label>
            New owner
            <select value={u} onChange={(e) => setU(e.target.value)}>
              {users.map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
        )}
        {tool !== 'user' && (
          <label>
            New group
            <select value={g} onChange={(e) => setG(e.target.value)}>
              {groups.map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
        )}
      </div>
      <TermWin compact className="l6-cmdwin">
        <Cmd>{cmd}</Cmd>
      </TermWin>
      <div className="l6-sym-btns">
        <button type="button" className="btn btn-primary btn-sm" onClick={run}>
          Run it
        </button>
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => setFile({ owner: 'student', group: 'student' })}>
          ↺ Reset
        </button>
      </div>
      <p className="small">
        {
          {
            user: 'user only: the group stays the same.',
            group: 'A colon in front means “group only”.',
            both: 'user:group changes both in one go.',
            chgrp: 'chgrp does the same as chown :group.',
          }[tool]
        }
      </p>
    </div>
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

export default function Ownership() {
  return (
    <Section
      id="chown"
      eyebrow="Part 14 · chown and chgrp"
      title="chown and chgrp: who owns it, which group"
      intro="chmod changes what each class may do. chown changes who the owner and group are. Giving a file away needs sudo."
      tone="alt"
      steps={4}
    >
      <p className="l6-main">Pick what to change, run the command, and watch the owner and group flip.</p>
      <Reveal>
        <ChownBuilder />
      </Reveal>
      <Step n={1}>
        <p className="l6-main">Four ways to write the owner: tap each one to see the result.</p>
        <ChownForms />
      </Step>
      <Step n={2}>
        <p className="l6-main">chgrp changes only the group.</p>
        <div className="l6-two">
          <TermWin
            lines={[
              '$ ls -l error.log',
              '-rw-rw-r-- 1 student student 120 Nov 29 10:00 error.log',
              '$ chgrp devs error.log',
              '$ ls -l error.log',
              '-rw-rw-r-- 1 student devs    120 Nov 29 10:00 error.log',
            ]}
          />
          <p className="l6-lead">
            <code>chgrp</code> (change group) changes only the group: <code>chgrp devs error.log</code> does the same as{' '}
            <code>chown :devs error.log</code>. No sudo needed here: you own error.log and you’re in devs.
          </p>
        </div>
      </Step>
      <Step n={3}>
        <p className="l6-main">For folders, add -R to change everything inside too.</p>
        <Recursive />
        <Callout label="Careful">
          Double-check the path before any -R command: sudo chown -R on the wrong folder can change thousands of files. chgrp -R works the
          same way. Be extra careful with chmod -R: it gives files and folders the same mode, so chmod -R 644 site/ takes x off every folder
          and nobody can open them.
        </Callout>
      </Step>
      <Step n={4}>
        <p className="l6-main">Why you need chown: a file you copy for a teammate belongs to root until you hand it over.</p>
        <div className="l6-two l6-two-top">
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
          <ol className="l6-steps-list">
            <li>
              You need sudo to put a file in demo’s home (<code>~demo</code>), so <strong>root</strong> makes the copy, and root owns it.
            </li>
            <li>demo can read it but can’t change it.</li>
            <li>
              <code>chown demo:</code> hands it over: owner demo, group demo. Now it’s really demo’s file.
            </li>
          </ol>
        </div>
      </Step>
    </Section>
  )
}
