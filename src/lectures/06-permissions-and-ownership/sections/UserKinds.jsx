import { AnimatePresence, motion } from 'framer-motion'
import { useState } from 'react'

/* Part 2: what a UID is (number line), the three kinds of users (tap a card to watch), and groups (team board + the id line). */

/* ---------- 1. The UID ---------- */

// [name, UID, kind]
const uidUsers = [
  ['root', 0, 'root'],
  ['daemon', 1, 'system'],
  ['www-data', 33, 'system'],
  ['student', 1000, 'regular'],
  ['demo', 1001, 'regular'],
]

const zones = [
  { k: 'root', range: '0', name: 'root', say: '0 always means root, the boss of the computer.' },
  { k: 'system', range: '1 – 999', name: 'System users', say: '1 to 999 are kept for programs that run in the background, not people.' },
  { k: 'regular', range: '1000 +', name: 'Regular users', say: '1000 and up are real people. The first person gets 1000, the next 1001, and so on.' },
]

// where the marker sits on the line (percent from the left)
const spot = (uid) => (uid === 0 ? 6 : uid < 1000 ? 14 + (uid / 999) * 36 : 58 + Math.min(uid - 1000, 10) * 3)

export function UidExplain() {
  const [name, setName] = useState('student')
  const [, uid, kind] = uidUsers.find((u) => u[0] === name)
  const zone = zones.find((z) => z.k === kind)
  return (
    <div className="l6-uidx">
      <div className="l6-uidx-idea">
        <span className="l6-uidx-emoji" aria-hidden="true">
          🪪
        </span>
        <div>
          <p className="l6-uidx-title">UID = User ID</p>
          <ul className="l6-uidx-points">
            <li>A number Linux gives every user.</li>
            <li>Like a roll number in class.</li>
            <li>Linux uses the number. The name is just for us.</li>
            <li>
              You’ve seen it in <code>id</code>: <code>uid=1000(student)</code>
            </li>
            <li>And in /etc/passwd: the 3rd part of each line.</li>
          </ul>
        </div>
      </div>

      <p className="l6-uidx-ask">Tap a user to see its number, and what that number means:</p>
      <div className="l6-uidx-users" role="group" aria-label="Pick a user">
        {uidUsers.map(([n, u]) => (
          <button key={n} type="button" className={name === n ? 'is-on' : ''} aria-pressed={name === n} onClick={() => setName(n)}>
            <code>{n}</code>
            <small>UID {u}</small>
          </button>
        ))}
      </div>

      <div className="l6-uidx-line" aria-hidden="true">
        <motion.span className="l6-uidx-marker" animate={{ left: `${spot(uid)}%` }} transition={{ type: 'spring', stiffness: 160, damping: 18 }}>
          <b>{name}</b>
          <i>{uid}</i>
        </motion.span>
        <div className="l6-uidx-zones">
          {zones.map((z) => (
            <span key={z.k} className={`l6-uidx-zone is-${z.k} ${kind === z.k ? 'is-on' : ''}`}>
              <b>{z.range}</b>
              <small>{z.name}</small>
            </span>
          ))}
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.p key={name} className="l6-uidx-say" aria-live="polite" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>
          <code>{name}</code> → UID <strong>{uid}</strong> → {zone.say}
        </motion.p>
      </AnimatePresence>
    </div>
  )
}

/* ---------- 2. Three kinds of users: tap a card to watch ---------- */

function Line({ at, kind = '', children }) {
  return (
    <motion.span className={`l6-rwa-line ${kind}`} initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: at, duration: 0.25 }}>
      {children}
    </motion.span>
  )
}

function Done({ at, tone = '', children }) {
  return (
    <motion.span className={`l6-rwa-done ${tone}`} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: at }}>
      {children}
    </motion.span>
  )
}

function Win({ title, children }) {
  return (
    <motion.span className="l6-rwa-win is-dark" initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.3 }}>
      <span className="l6-rwa-bar">
        <i />
        <i />
        <i />
        <span>{title}</span>
      </span>
      <span className="l6-rwa-body">{children}</span>
    </motion.span>
  )
}

/* root: every locked door opens */
function RootDemo() {
  const doors = ['/etc/shadow', '/home/student', '/home/demo', '/var/www/site']
  return (
    <>
      <Win title="root@laptop: ~">
        {doors.map((d, i) => (
          <span key={d} className="l6-rwa-line l6-kd-door">
            <motion.span className="l6-kd-lock" initial={{ opacity: 1 }} animate={{ opacity: 0 }} transition={{ delay: 0.5 + i * 0.6 }}>
              🔒
            </motion.span>
            <motion.span className="l6-kd-lock" initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.5 + i * 0.6 }}>
              🔓
            </motion.span>
            <span className="l6-kd-path">{d}</span>
            <motion.span className="l6-kd-ok" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 + i * 0.6 }}>
              opened
            </motion.span>
          </span>
        ))}
      </Win>
      <Done at={3.2} tone="is-save">
        👑 Every door opens for root
      </Done>
    </>
  )
}

/* system user: www-data serves the website, but nobody can log in as it */
function SystemDemo() {
  return (
    <>
      <Win title="what www-data does all day">
        <Line at={0.3} kind="is-out">🌐 A visitor opens your website</Line>
        <Line at={1}>⚙️ www-data reads /var/www/site/index.html</Line>
        <Line at={1.7} kind="is-ok">✓ The page is sent to the visitor</Line>
        <Line at={2.6}>
          <span className="l6-rwa-prompt">$</span> su - www-data
        </Line>
        <Line at={3.2} kind="is-err">This account is currently not available.</Line>
      </Win>
      <Done at={3.8} tone="is-run">
        ⚙️ Runs a program, no one logs in
      </Done>
    </>
  )
}

/* regular user: own files yes, everything else no */
function RegularDemo() {
  return (
    <>
      <Win title="student@laptop: ~">
        <Line at={0.3}>
          <span className="l6-rwa-prompt">$</span> cat notes.txt
        </Line>
        <Line at={0.8} kind="is-ok">✓ my own notes</Line>
        <Line at={1.6}>
          <span className="l6-rwa-prompt">$</span> cat /etc/shadow
        </Line>
        <Line at={2.1} kind="is-err">cat: /etc/shadow: Permission denied</Line>
        <Line at={2.9}>
          <span className="l6-rwa-prompt">$</span> ls /home/demo
        </Line>
        <Line at={3.4} kind="is-err">ls: cannot open directory: Permission denied</Line>
      </Win>
      <Done at={4} tone="is-save">
        🧑‍💻 Own files only
      </Done>
    </>
  )
}

const kindCards = [
  { k: 'root', icon: '👑', name: 'root', uid: 'UID 0', line: <>UID <b>0</b> is for <b>root</b>.</>, points: ['The boss of the computer.', 'There is only one.', 'Can open, change or delete anything.'], Demo: RootDemo, idle: ['👑', 'root'], done: 'root opened every locked file and folder.' },
  { k: 'system', icon: '⚙️', name: 'System users', uid: 'UID 1–999', line: <>UID <b>1–999</b> are for <b>system users</b>.</>, points: ['Not people: programs.', 'They work in the background.', 'Example: www-data runs your web server.'], Demo: SystemDemo, idle: ['⚙️', 'www-data'], done: 'www-data served the website, but nobody can log in as it.' },
  { k: 'regular', icon: '🧑‍💻', name: 'Regular users', uid: 'UID 1000+', line: <>UID <b>1000+</b> is for <b>regular users</b>.</>, points: ['Real people, like you.', 'The first person gets 1000.', 'Can use their own files only.'], Demo: RegularDemo, idle: ['🧑‍💻', 'student'], done: 'student read their own notes, but was refused everywhere else.' },
]

export function KindCards() {
  const [pick, setPick] = useState(null)
  const [run, setRun] = useState(0)
  const said = kindCards.find((c) => c.k === pick)
  return (
    <>
      <div className="l6-rwx3">
        {kindCards.map((c) => {
          const on = pick === c.k
          const { Demo } = c
          return (
            <motion.button
              key={c.k}
              type="button"
              className={`l6-rwx-card l6-rwa-card ${on ? 'is-on' : ''}`}
              aria-pressed={on}
              aria-label={`${c.name}, ${c.uid}. ${c.points.join(' ')} Tap to watch.`}
              onClick={() => {
                setPick(c.k)
                setRun((n) => n + 1)
              }}
              whileHover={{ y: -6 }}
              transition={{ type: 'spring', stiffness: 300 }}
            >
              <span aria-hidden="true" className="l6-rwx-emoji">
                {c.icon}
              </span>
              <span className="l6-rwa-title">{c.name}</span>
              <span className="l6-kd-line">{c.line}</span>
              <span className="l6-rwa-desc l6-kd-points">
                {c.points.map((pt) => (
                  <span key={pt}>{pt}</span>
                ))}
              </span>
              <span className="l6-rwa-screen l6-kd-screen" aria-hidden="true">
                {on ? (
                  <Demo key={run} />
                ) : (
                  <span className="l6-rwa-file">
                    <span className="l6-rwa-file-icon">{c.idle[0]}</span>
                    <span>{c.idle[1]}</span>
                  </span>
                )}
              </span>
              <small>{on ? '↺ Tap to watch again' : '👆 Tap to watch it'}</small>
            </motion.button>
          )
        })}
      </div>
      <p className="sr-only" aria-live="polite">
        {said ? said.done : ''}
      </p>
    </>
  )
}

/* ---------- Groups ---------- */

const groups = [
  ['student', 'student’s own group', ['student']],
  ['demo', 'demo’s own group', ['demo']],
  ['sudo', 'may use sudo (admin power)', ['student']],
  ['devs', 'a project team', ['student', 'demo']],
]

// id output, split into tappable parts: [text, explanation]
const idOut = {
  student: [
    ['uid=1000(student)', 'User ID: number 1000, name student.'],
    ['gid=1000(student)', 'Primary group: student. Every new file student makes belongs to this group.'],
    ['1000(student)', 'The primary group again. It’s always listed first in groups=.'],
    ['27(sudo)', 'Secondary group sudo: student may run commands as admin with sudo (Part 10).'],
    ['1002(devs)', 'Secondary group devs: a project team. demo is in it too, so they can share files.'],
  ],
  demo: [
    ['uid=1001(demo)', 'User ID: number 1001, name demo.'],
    ['gid=1001(demo)', 'Primary group: demo. Every new file demo makes belongs to this group.'],
    ['1001(demo)', 'The primary group again. It’s always listed first in groups=.'],
    ['1002(devs)', 'Secondary group devs: the same team as student. demo is NOT in sudo, so no admin power.'],
  ],
}

export function GroupBoard() {
  const [user, setUser] = useState('student')
  const [part, setPart] = useState(0)
  const parts = idOut[user]
  const sel = parts[Math.min(part, parts.length - 1)]
  // the uid part names the user, not a group: only gid and groups= parts light up a team box
  const selGroup = part > 0 ? (sel[0].match(/\((\w+)\)/) || [])[1] : null
  return (
    <div className="l6-gb">
      <div className="l6-seg" role="group" aria-label="Show the groups of">
        {['student', 'demo'].map((u) => (
          <button
            key={u}
            type="button"
            className={user === u ? 'is-on' : ''}
            aria-pressed={user === u}
            onClick={() => {
              setUser(u)
              setPart(0)
            }}
          >
            id {u}
          </button>
        ))}
      </div>
      <div className="l6-gb-teams">
        {groups.map(([g, what, members]) => {
          const isIn = members.includes(user)
          const primary = g === user
          return (
            <motion.div
              key={g}
              className={`l6-gb-team ${isIn ? 'is-in' : ''} ${selGroup === g ? 'is-sel' : ''}`}
              animate={{ opacity: isIn ? 1 : 0.45 }}
            >
              <p className="l6-gb-team-head">
                <code>{g}</code>
                {isIn && <span className="l6-gb-badge">{primary ? 'primary' : 'secondary'}</span>}
              </p>
              <small>{what}</small>
              <p className="l6-gb-members">
                {members.map((m) => (
                  <span key={m} className={m === user ? 'is-me' : ''}>
                    {m === 'student' ? '🧑‍💻' : '🙂'} {m}
                  </span>
                ))}
              </p>
            </motion.div>
          )
        })}
      </div>
      <div className="l6-gb-term">
        <p className="l6-gb-cmd">
          <span className="l6-gb-prompt">student@laptop:~$</span> id {user}
        </p>
        <p className="l6-gb-out" role="group" aria-label={`Parts of id ${user}, tap one`}>
          {parts.map(([t], i) => (
            <span key={t + i}>
              {i === 2 && 'groups='}
              <button type="button" className={part === i ? 'is-on' : ''} aria-pressed={part === i} onClick={() => setPart(i)}>
                {t.replace(/^groups=/, '')}
              </button>
              {i >= 2 && i < parts.length - 1 ? ',' : i < 2 ? ' ' : ''}
            </span>
          ))}
        </p>
        <p className="l6-gb-tap">Tap a part of the output.</p>
      </div>
      <AnimatePresence mode="wait">
        <motion.p key={user + part} className="l6-gb-explain" aria-live="polite" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>
          <code>{sel[0]}</code> {sel[1]}
        </motion.p>
      </AnimatePresence>
    </div>
  )
}
