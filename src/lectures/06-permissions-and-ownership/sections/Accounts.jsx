import { AnimatePresence, motion } from 'framer-motion'
import { useState } from 'react'
import { Callout, Reveal, Section, Step } from '../../../design-system'
import { node, ran } from './permSim'
import Terminal from './Terminal'
import TermWin, { Cmd, Out } from './TermWin'

/* ---------- A tiny admin console: run account commands, watch the system change ---------- */

const start = () => ({
  users: [{ name: 'student', uid: 1000, groups: ['student', 'sudo'], pw: true }],
  homes: ['student'],
  groups: ['student', 'sudo'],
  log: [],
})

function AdminConsole() {
  const [s, setS] = useState(start)
  const [withM, setWithM] = useState(true)
  const [withR, setWithR] = useState(true)
  const has = (n) => s.users.some((u) => u.name === n)
  const nu = s.users.find((u) => u.name === 'newUser')

  const runCmd = (line, change, out = '') =>
    setS((x) => {
      const next = change(x)
      return { ...next, log: [...x.log, { line, out }].slice(-5) }
    })

  const cmds = [
    {
      line: `sudo useradd ${withM ? '-m ' : ''}newUser`,
      ok: !has('newUser'),
      do: () =>
        runCmd(`sudo useradd ${withM ? '-m ' : ''}newUser`, (x) => ({
          ...x,
          users: [...x.users, { name: 'newUser', uid: 1001, groups: ['newUser'], pw: false }],
          groups: [...x.groups, 'newUser'],
          homes: withM ? [...x.homes, 'newUser'] : x.homes,
        })),
      opt: (
        <label className="l6-check">
          <input type="checkbox" checked={withM} onChange={(e) => setWithM(e.target.checked)} /> -m (make the home folder)
        </label>
      ),
    },
    {
      line: 'sudo passwd newUser',
      ok: has('newUser') && !nu?.pw,
      do: () =>
        runCmd(
          'sudo passwd newUser',
          (x) => ({ ...x, users: x.users.map((u) => (u.name === 'newUser' ? { ...u, pw: true } : u)) }),
          'passwd: password updated successfully',
        ),
    },
    {
      line: 'sudo groupadd analytics',
      ok: !s.groups.includes('analytics'),
      do: () => runCmd('sudo groupadd analytics', (x) => ({ ...x, groups: [...x.groups, 'analytics'] })),
    },
    {
      line: 'sudo usermod -aG analytics newUser',
      ok: has('newUser') && s.groups.includes('analytics') && !nu?.groups.includes('analytics'),
      do: () =>
        runCmd('sudo usermod -aG analytics newUser', (x) => ({
          ...x,
          users: x.users.map((u) => (u.name === 'newUser' ? { ...u, groups: [...u.groups, 'analytics'] } : u)),
        })),
    },
    {
      line: `sudo userdel ${withR ? '-r ' : ''}newUser`,
      ok: has('newUser'),
      do: () =>
        runCmd(`sudo userdel ${withR ? '-r ' : ''}newUser`, (x) => ({
          ...x,
          users: x.users.filter((u) => u.name !== 'newUser'),
          groups: x.groups.filter((g) => g !== 'newUser'),
          homes: withR ? x.homes.filter((h) => h !== 'newUser') : x.homes,
        })),
      opt: (
        <label className="l6-check">
          <input type="checkbox" checked={withR} onChange={(e) => setWithR(e.target.checked)} /> -r (also delete the home folder)
        </label>
      ),
    },
  ]

  const orphan = s.homes.includes('newUser') && !has('newUser')
  const noHome = has('newUser') && !s.homes.includes('newUser')

  return (
    <div className="l6-admin">
      <div className="l6-admin-cmds">
        {cmds.map((c, i) => (
          <div key={i} className="l6-admin-cmd">
            <button type="button" className="l6-cmdbtn" onClick={c.do} disabled={!c.ok}>
              <b>{c.line}</b>
            </button>
            {c.opt}
          </div>
        ))}
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => setS(start())}>
          ↺ Reset the system
        </button>
      </div>
      <div className="l6-admin-state">
        <div className="l6-admin-box">
          <p className="l6-pick-label">Users (/etc/passwd)</p>
          <AnimatePresence>
            {s.users.map((u) => (
              <motion.div
                key={u.name}
                className="l6-admin-user"
                layout
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
              >
                <strong>{u.name}</strong> <span className="small">UID {u.uid}</span>
                <span className={`l6-pill ${u.pw ? 'is-ok' : 'is-warn'}`}>{u.pw ? 'password set' : 'no password yet'}</span>
                <span className="l6-admin-groups">
                  {u.groups.map((g) => (
                    <motion.code key={g} initial={{ scale: 0 }} animate={{ scale: 1 }}>
                      {g}
                    </motion.code>
                  ))}
                </span>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
        <div className="l6-admin-box">
          <p className="l6-pick-label">Home folders (/home)</p>
          <div className="l6-admin-homes">
            <AnimatePresence>
              {s.homes.map((h) => (
                <motion.span
                  key={h}
                  className={`l6-admin-home ${orphan && h === 'newUser' ? 'is-orphan' : ''}`}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  exit={{ scale: 0 }}
                >
                  📁 {h}/
                </motion.span>
              ))}
            </AnimatePresence>
          </div>
          {noHome && <p className="l6-warn">newUser has no home folder. Next time add -m.</p>}
          {orphan && <p className="l6-warn">The user is gone but /home/newUser is still there. Use -r to remove it too.</p>}
        </div>
        <TermWin compact className="l6-admin-log">
          {s.log.length === 0 && <Out kind="dim"># Click a command on the left. Most of these print nothing when they work.</Out>}
          {s.log.map((l, i) => (
            <div key={i}>
              <Cmd>{l.line}</Cmd>
              {l.out && <Out>{l.out}</Out>}
            </div>
          ))}
        </TermWin>
      </div>
    </div>
  )
}

/* ---------- The -G trap ---------- */

function GTrap() {
  const [flag, setFlag] = useState('-aG')
  const [done, setDone] = useState(false)
  const before = ['newUser', 'sudo', 'analytics']
  const after = flag === '-aG' ? [...before, 'web'] : ['newUser', 'web']
  const list = done ? after : before
  return (
    <div className="l6-trap">
      <div className="l6-seg" role="group" aria-label="Option">
        {['-aG', '-G'].map((f) => (
          <button
            key={f}
            type="button"
            className={flag === f ? 'is-on' : ''}
            onClick={() => {
              setFlag(f)
              setDone(false)
            }}
            aria-pressed={flag === f}
          >
            {f}
          </button>
        ))}
      </div>
      <TermWin compact className="l6-cmdwin">
        <Cmd>sudo usermod {flag} web newUser</Cmd>
      </TermWin>
      <div className="l6-trap-groups">
        <span className="small">groups newUser →</span>
        <AnimatePresence mode="popLayout">
          {list.map((g) => (
            <motion.code
              key={g}
              layout
              className={g === 'web' ? 'is-new' : g === 'sudo' ? 'is-sudo' : ''}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0, y: 20 }}
            >
              {g}
            </motion.code>
          ))}
        </AnimatePresence>
      </div>
      <div className="l6-sym-btns">
        <button type="button" className="btn btn-primary btn-sm" onClick={() => setDone(true)} disabled={done}>
          Run it
        </button>
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => setDone(false)}>
          ↺ Undo
        </button>
      </div>
      {done && (
        <motion.p className={`l6-del-msg ${flag === '-G' ? 'is-bad' : ''}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          {flag === '-G'
            ? 'Ouch: -G without -a replaced the whole list. newUser lost sudo and analytics!'
            : 'web was appended. newUser kept sudo and analytics.'}
        </motion.p>
      )}
    </div>
  )
}

const accountTasks = [
  { label: 'Try to add a user without sudo', hint: 'useradd -m john', done: (st) => ran(st, /^useradd\b/, false) },
  { label: 'Now add john properly, with a home folder', hint: 'sudo useradd -m john', done: (st) => !!st.users.john && !!node(st, '/home/john') },
  { label: 'Give john a password', hint: 'sudo passwd john', done: (st) => !!st.users.john?.pw },
  { label: 'Check john’s UID and groups', hint: 'id john', done: (st) => ran(st, /^id\s+john$/) },
  { label: 'Look at john’s new home folder', hint: 'ls -ld /home/john', done: (st) => ran(st, /^ls\s+-l?d\S*\s+\/home\/john\/?$/) },
  { label: 'Delete john, and his home folder too', hint: 'sudo userdel -r john', done: (st) => !st.users.john && !node(st, '/home/john') && ran(st, /userdel/, false) },
]

const groupTasks = [
  { label: 'Create a group called design', hint: 'sudo groupadd design', done: (st) => 'design' in st.groups },
  { label: 'Add demo to it (keep demo’s other groups!)', hint: 'sudo usermod -aG design demo', done: (st) => st.users.demo?.groups.includes('design') },
  { label: 'Check demo’s groups', hint: 'groups demo', done: (st) => ran(st, /^groups\s+demo$/) },
  { label: 'Add yourself too', hint: 'sudo usermod -aG design student', done: (st) => st.users.student?.groups.includes('design') },
  {
    label: 'Compare id with id student: which one shows design?',
    hint: 'id   then   id student',
    done: (st) => ran(st, /^id$/) && ran(st, /^id\s+student$/) && st.users.student?.groups.includes('design'),
  },
  { label: 'Find the design line in /etc/group', hint: 'grep design /etc/group', done: (st) => ran(st, /^(grep\s+design\s+\/etc\/group|cat\s+\/etc\/group\s*\|\s*grep\s+design)$/) },
]

export default function Accounts() {
  return (
    <>
      <Section
        id="accounts"
        eyebrow="Part 7 · Accounts"
        title="Create, change and delete accounts"
        intro="These four commands change the system for everyone, so they all need sudo. Click them in order and watch what happens."
        tone="alt"
        steps={3}
      >
        <p className="l6-main">Click the commands in order and watch users and home folders appear and disappear.</p>
        <Reveal>
          <AdminConsole />
        </Reveal>
        <Step n={1}>
          <p className="l6-main">useradd options let you choose the UID, the home folder and the shell yourself.</p>
          <div className="l6-two">
          <TermWin
            lines={['$ sudo useradd -u 1006 -d /home/newUser -m -s /bin/bash newUser', '$ id newUser', 'uid=1006(newUser) gid=1010(newUser) groups=1010(newUser)']}
          />
          <ul className="l6-forms">
            {[
              ['-u 1006', 'pick the UID yourself'],
              ['-d /home/newUser', 'where the home folder goes'],
              ['-m', 'actually make that home folder'],
              ['-s /bin/bash', 'which shell the user gets'],
            ].map(([o, t]) => (
              <li key={o}>
                <code>{o}</code>
                <span>{t}</span>
              </li>
            ))}
          </ul>
                  </div>
</Step>
        <Step n={2}>
          <p className="l6-main">Two easier commands: adduser and passwd.</p>
          <Callout label="Good to know">
            On Ubuntu, sudo adduser john is a friendlier version that asks questions and creates the home folder and password for you. To change your own
            password, just type passwd (no sudo). Mac: these commands don’t exist on macOS; use an Ubuntu VM or watch.
          </Callout>
        </Step>
        <Step n={3}>
          <p className="l6-main">Try it: create one account, set it up, then delete it.</p>
          <p className="small">userdel -r also says “mail spool not found”. That’s normal: john never got any mail.</p>
          <Terminal
            tasks={accountTasks}
            welcome={['You are student, and you’re in the sudo group. Start with: useradd -m john (without sudo, to see what happens)']}
            label="Accounts practice terminal: type a command"
            win="🎉 You created, set up and removed a user!"
          />
        </Step>
      </Section>

      <Section
        id="groups"
        eyebrow="Part 8 · Groups"
        title="Give access to a team, not one person at a time"
        intro="You met groups in Part 1. Now make one: give the group access to a folder, then add people to the group."
        steps={2}
      >
        <p className="l6-main">Make a group, then read its line in /etc/group.</p>
        <Reveal className="l6-two">
          <TermWin lines={['$ sudo groupadd new_group', '$ cat /etc/group | grep new_group', 'new_group:x:1004:']} />
          <ul className="l6-forms">
            <li>
              <code>new_group</code>
              <span>the group’s name</span>
            </li>
            <li>
              <code>x</code>
              <span>an old password field, not used</span>
            </li>
            <li>
              <code>1004</code>
              <span>the GID: the group’s ID number</span>
            </li>
            <li>
              <code>(empty)</code>
              <span>the members. Nobody yet!</span>
            </li>
          </ul>
        </Reveal>
        <Step n={1}>
          <p className="l6-main">Add a user to a group with -aG. Switch to -G and see what goes wrong.</p>
          <GTrap />
          <Callout label="After joining a group">Log out and back in (on WSL: close and reopen Ubuntu) before the new group takes effect for you.</Callout>
        </Step>
        <Step n={2}>
          <p className="l6-main">Try it: make a design team and add people to it.</p>
          <Terminal
            tasks={groupTasks}
            welcome={['You are student. Let’s make a design team. Start with: sudo groupadd design']}
            label="Groups practice terminal: type a command"
            win="🎉 Team made! Notice: id still showed your old groups until a new login."
          />
        </Step>
      </Section>
    </>
  )
}
