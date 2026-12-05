import { AnimatePresence, motion } from 'framer-motion'
import { useState } from 'react'

/* Part 2 · Concept 3: how users and groups come to be, step by step (Back / Next).
   Diagram: root → users → groups (who made each one, who is in it), the commands of each step,
   and an access table that shows how every user's access changes as the computer is set up. */

const UIDS = { root: 0, student: 1000, demo: 1001, riya: 1002 }
const FACE = { root: '👑', student: '🧑‍💻', demo: '🙂', riya: '👩‍🎨' }

// Each step adds to the one before. Group: [name, made by, members]
const steps = [
  {
    t: 'A fresh computer: only root',
    say: ['root is there from the start.', 'root can do everything.'],
    cmds: [],
    add: {},
  },
  {
    t: 'root creates a user',
    say: [
      'root adds a person: student, and gives them a password.',
      'Linux also makes a group called student, automatically.',
      'That’s student’s primary group.',
    ],
    cmds: [
      {
        u: 'root',
        c: 'useradd -m student',
        parts: [
          ['useradd', 'add a new user'],
          ['-m', 'also make their home folder, /home/student'],
          ['student', 'the new user’s name'],
        ],
      },
      {
        u: 'root',
        c: 'passwd student',
        out: ['New password:', 'Retype new password:', 'passwd: password updated successfully'],
        parts: [
          ['passwd', 'set a password, so the user can log in'],
          ['student', 'whose password to set'],
        ],
      },
    ],
    add: { users: ['student'], groups: [['student', 'automatic', ['student']]] },
  },
  {
    t: 'root creates more users',
    say: ['demo and riya join the computer.', 'Each one gets their own primary group too.'],
    cmds: [
      {
        u: 'root',
        c: 'useradd -m demo',
        parts: [
          ['useradd', 'add a new user'],
          ['-m', 'make the home folder /home/demo'],
          ['demo', 'the name'],
        ],
      },
      {
        u: 'root',
        c: 'useradd -m riya',
        parts: [
          ['useradd', 'add a new user'],
          ['-m', 'make the home folder /home/riya'],
          ['riya', 'the name'],
        ],
      },
    ],
    add: {
      users: ['demo', 'riya'],
      groups: [
        ['demo', 'automatic', ['demo']],
        ['riya', 'automatic', ['riya']],
      ],
    },
  },
  {
    t: 'root makes student a helper admin',
    say: ['root puts student in the sudo group.', 'Now student can run admin commands with sudo.', 'demo and riya still can’t.'],
    cmds: [
      {
        u: 'root',
        c: 'usermod -aG sudo student',
        parts: [
          ['usermod', 'change (modify) a user'],
          ['-a', 'add: keep the groups they already have'],
          ['-G', 'the change is to their secondary groups'],
          ['sudo', 'the group to join'],
          ['student', 'the user to change'],
        ],
      },
    ],
    add: { groups: [['sudo', 'built in', ['student']]], admins: ['student'] },
  },
  {
    t: 'New groups are created',
    say: [
      'root creates devs.',
      'student creates design with sudo, so root really makes it.',
      'Groups have no owner: student doesn’t control design.',
      'demo tries too, but demo isn’t an admin: refused.',
    ],
    cmds: [
      {
        u: 'root',
        c: 'groupadd devs',
        parts: [
          ['groupadd', 'make a new group'],
          ['devs', 'the group’s name'],
        ],
      },
      {
        u: 'student',
        c: 'sudo groupadd design',
        parts: [
          ['sudo', 'run the next command as admin (student is in sudo)'],
          ['groupadd', 'make a new group'],
          ['design', 'the group’s name'],
        ],
      },
      {
        u: 'demo',
        c: 'groupadd testers',
        err: 'groupadd: Permission denied.',
        parts: [
          ['groupadd', 'make a new group'],
          ['testers', 'the group’s name'],
          ['✗ refused', 'only root (or sudo) may make groups, and demo is not in sudo'],
        ],
      },
    ],
    add: {
      groups: [
        ['devs', 'root', []],
        ['design', 'student', []],
      ],
    },
  },
  {
    t: 'Users join the groups',
    say: ['student and demo join devs: one group, many users.', 'riya joins design.'],
    cmds: [
      {
        u: 'root',
        c: 'usermod -aG devs student',
        parts: [
          ['usermod', 'change a user'],
          ['-a', 'add, don’t replace (keeps sudo!)'],
          ['-G', 'secondary groups'],
          ['devs', 'the group to join'],
          ['student', 'the user'],
        ],
      },
      {
        u: 'root',
        c: 'usermod -aG devs demo',
        parts: [
          ['usermod', 'change a user'],
          ['-a', 'add, don’t replace'],
          ['-G', 'secondary groups'],
          ['devs', 'the group to join'],
          ['demo', 'the user'],
        ],
      },
      {
        u: 'student',
        c: 'sudo usermod -aG design riya',
        parts: [
          ['sudo', 'run as admin'],
          ['usermod', 'change a user'],
          ['-aG', '-a and -G together: add to a secondary group'],
          ['design', 'the group'],
          ['riya', 'the user'],
        ],
      },
    ],
    add: {
      join: [
        ['devs', 'student'],
        ['devs', 'demo'],
        ['design', 'riya'],
      ],
    },
  },
  {
    t: 'The team gets a shared folder',
    say: ['The folder /srv/project now belongs to the group devs.', 'Everyone in devs can use it.', 'Everyone else is locked out.'],
    cmds: [
      {
        u: 'root',
        c: 'chgrp devs /srv/project',
        parts: [
          ['chgrp', 'change the group of a file or folder'],
          ['devs', 'the new group'],
          ['/srv/project', 'the folder'],
        ],
      },
      {
        u: 'root',
        c: 'chmod 770 /srv/project',
        parts: [
          ['chmod', 'change the permissions'],
          ['7', 'owner: read, write, enter'],
          ['7', 'group devs: read, write, enter'],
          ['0', 'everyone else: nothing'],
          ['/srv/project', 'the folder'],
        ],
      },
    ],
    add: { project: true },
  },
]

/** The computer after steps 0…n, plus what is new in step n. */
function stateAt(n) {
  const st = { users: ['root'], groups: [['root', 'built in', ['root']]], admins: [], project: false }
  const fresh = { users: [], groups: [], joins: [] }
  steps.slice(0, n + 1).forEach((s, i) => {
    const a = s.add
    const isNow = i === n
    a.users?.forEach((u) => {
      st.users.push(u)
      if (isNow) fresh.users.push(u)
    })
    a.groups?.forEach((g) => {
      st.groups.push([g[0], g[1], [...g[2]]])
      if (isNow) fresh.groups.push(g[0])
    })
    a.admins?.forEach((u) => st.admins.push(u))
    a.join?.forEach(([g, u]) => {
      st.groups.find((x) => x[0] === g)[2].push(u)
      if (isNow) fresh.joins.push(g + ':' + u)
    })
    if (a.project) st.project = true
  })
  return { st, fresh }
}

function access(st, u) {
  const inDevs = st.groups.find((g) => g[0] === 'devs')?.[2].includes(u)
  return [
    u === 'root' ? ['yes', 'Every file'] : ['yes', `/home/${u}`],
    u === 'root' ? ['yes', 'Yes'] : st.admins.includes(u) ? ['yes', 'Yes, with sudo'] : ['no', 'No'],
    !st.project
      ? ['none', 'Not made yet']
      : u === 'root'
        ? ['yes', 'Yes (root opens all)']
        : inDevs
          ? ['yes', 'Yes (in devs)']
          : ['no', 'No (not in devs)'],
  ]
}

const prompt = (u) => (
  <span className="l6-gs-prompt">
    {u}@server:~{u === 'root' ? '#' : '$'}
  </span>
)

export default function GroupStory() {
  const [n, setN] = useState(0)
  const { st, fresh } = stateAt(n)
  const before = n > 0 ? stateAt(n - 1).st : null
  const s = steps[n]
  return (
    <div className="l6-gs">
      <div className="l6-gs-nav">
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => setN((x) => x - 1)} disabled={n === 0}>
          ← Back
        </button>
        <span className="l6-gs-dots" aria-hidden="true">
          {steps.map((_, i) => (
            <i key={i} className={i === n ? 'is-on' : i < n ? 'is-done' : ''} />
          ))}
        </span>
        <span className="l6-gs-count">
          Step {n + 1} of {steps.length}
        </span>
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={() => setN(0)}
          disabled={n === 0}
          aria-label="Reset: back to step 1"
        >
          ↺ Reset
        </button>
        <button type="button" className="btn btn-primary btn-sm" onClick={() => setN((x) => x + 1)} disabled={n === steps.length - 1}>
          Next →
        </button>
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={n} className="l6-gs-head" aria-live="polite" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>
          <h4>{s.t}</h4>
          <ul>
            {s.say.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        </motion.div>
      </AnimatePresence>

      <div className="l6-gs-grid">
        {/* the diagram */}
        <div className="l6-gs-map" aria-label="Diagram of users and groups">
          <p className="l6-gs-row-label">The boss</p>
          <div className="l6-gs-row">
            <span className="l6-gs-node is-root">
              <span className="l6-gs-face">{FACE.root}</span>
              <b>root</b>
              <small>UID 0</small>
            </span>
          </div>
          <p className="l6-gs-row-label">Users {st.users.length > 1 ? `· made by root` : ''}</p>
          <div className="l6-gs-row">
            {st.users.length === 1 && <span className="l6-gs-empty">No users yet</span>}
            {st.users
              .filter((u) => u !== 'root')
              .map((u) => (
                <motion.span
                  key={u}
                  layout
                  className={`l6-gs-node ${fresh.users.includes(u) ? 'is-new' : ''}`}
                  initial={{ opacity: 0, scale: 0.7 }}
                  animate={{ opacity: 1, scale: 1 }}
                >
                  <span className="l6-gs-face">{FACE[u]}</span>
                  <b>{u}</b>
                  <small>UID {UIDS[u]}</small>
                  {st.admins.includes(u) && <em className="l6-gs-badge">sudo</em>}
                </motion.span>
              ))}
          </div>
          <p className="l6-gs-row-label">Groups</p>
          <div className="l6-gs-row is-groups">
            {st.groups.map(([g, by, members]) => (
              <motion.span
                key={g}
                layout
                className={`l6-gs-group ${fresh.groups.includes(g) ? 'is-new' : ''} ${by === 'automatic' || g === 'root' ? 'is-own' : ''}`}
                initial={{ opacity: 0, scale: 0.7 }}
                animate={{ opacity: 1, scale: 1 }}
              >
                <code>{g}</code>
                <small>{by === 'automatic' ? 'auto' : by === 'built in' ? 'built in' : by === 'root' ? 'by root' : 'via sudo'}</small>
                <span className="l6-gs-members">
                  {members.length === 0 && <i className="l6-gs-nobody">empty</i>}
                  {members.map((m) => (
                    <motion.span
                      key={m}
                      className={fresh.joins.includes(g + ':' + m) ? 'is-new' : ''}
                      initial={{ opacity: 0, y: -8 }}
                      animate={{ opacity: 1, y: 0 }}
                    >
                      {FACE[m]} {m}
                    </motion.span>
                  ))}
                </span>
                {st.project && g === 'devs' && <span className="l6-gs-folder">📁 /srv/project</span>}
              </motion.span>
            ))}
          </div>
        </div>

        {/* the commands of this step, each one explained right under it */}
        <div className="l6-gs-cmds">
          <p className="l6-gs-cmds-title">What was typed, and what it means</p>
          {s.cmds.length === 0 && <p className="l6-gs-none">Nothing yet. Linux was just installed. Press Next →</p>}
          {s.cmds.map((c, i) => (
            <motion.div
              key={n + '-' + i}
              className="l6-gs-cmd"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + i * 0.15 }}
            >
              <div className="l6-gs-term">
                <p>
                  {prompt(c.u)} {c.c}
                </p>
                {c.out?.map((o) => (
                  <p key={o} className="l6-gs-out">
                    {o}
                  </p>
                ))}
                {c.err && <p className="l6-gs-err">{c.err}</p>}
              </div>
              <dl className="l6-gs-parts">
                {c.parts.map(([tok, mean], k) => (
                  <div key={k} className={`l6-gs-part ${tok.startsWith('-') ? 'is-opt' : ''} ${tok.startsWith('✗') ? 'is-bad' : ''}`}>
                    <dt>{tok}</dt>
                    <dd>{mean}</dd>
                  </div>
                ))}
              </dl>
            </motion.div>
          ))}
          {s.cmds.length > 0 && <p className="l6-gs-later">You’ll type these yourself in Parts 12–13.</p>}
        </div>
      </div>

      {/* access table */}
      <div className="l6-gs-table-wrap">
        <table className="l6-gs-table">
          <caption>Who can do what, right now? (what changed in this step is marked)</caption>
          <thead>
            <tr>
              <th scope="col">User</th>
              <th scope="col">Own files</th>
              <th scope="col">Create users and groups</th>
              <th scope="col">Team folder /srv/project</th>
            </tr>
          </thead>
          <tbody>
            {st.users.map((u) => (
              <tr key={u}>
                <th scope="row">
                  {FACE[u]} {u}
                </th>
                {access(st, u).map(([kind, text], i) => {
                  // light up what changed in this step (a new user's whole row, or one cell)
                  const was = before && (before.users.includes(u) ? access(before, u)[i][1] : null)
                  const changed = before && was !== text
                  return (
                    <td key={i} className={`is-${kind} ${changed ? 'is-changed' : ''}`}>
                      {kind === 'yes' ? '✓ ' : kind === 'no' ? '✗ ' : ''}
                      {text}
                      {changed && <span className="l6-gs-new">{was === null ? 'new user' : 'changed'}</span>}
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
