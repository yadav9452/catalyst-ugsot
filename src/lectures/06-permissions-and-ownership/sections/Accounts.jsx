import { AnimatePresence, motion } from 'framer-motion'
import { useState } from 'react'
import { Callout, Reveal, Section, Step } from '../../../design-system'
import TermWin, { Cmd, Out } from './TermWin'
import InTerminal from './InTerminal'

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
  const nu = s.users.find((u) => u.name === 'newuser')

  const runCmd = (line, change, out = '') =>
    setS((x) => {
      const next = change(x)
      return { ...next, log: [...x.log, { line, out }].slice(-5) }
    })

  const cmds = [
    {
      line: `sudo useradd ${withM ? '-m ' : ''}newuser`,
      ok: !has('newuser'),
      do: () =>
        runCmd(`sudo useradd ${withM ? '-m ' : ''}newuser`, (x) => ({
          ...x,
          users: [...x.users, { name: 'newuser', uid: 1001, groups: ['newuser'], pw: false }],
          groups: [...x.groups, 'newuser'],
          homes: withM ? [...x.homes, 'newuser'] : x.homes,
        })),
      opt: (
        <label className="l6-check">
          <input type="checkbox" checked={withM} onChange={(e) => setWithM(e.target.checked)} /> -m (make the home folder)
        </label>
      ),
    },
    {
      line: 'sudo passwd newuser',
      ok: has('newuser') && !nu?.pw,
      do: () =>
        runCmd(
          'sudo passwd newuser',
          (x) => ({ ...x, users: x.users.map((u) => (u.name === 'newuser' ? { ...u, pw: true } : u)) }),
          'passwd: password updated successfully',
        ),
    },
    {
      line: 'sudo groupadd analytics',
      ok: !s.groups.includes('analytics'),
      do: () => runCmd('sudo groupadd analytics', (x) => ({ ...x, groups: [...x.groups, 'analytics'] })),
    },
    {
      line: 'sudo usermod -aG analytics newuser',
      ok: has('newuser') && s.groups.includes('analytics') && !nu?.groups.includes('analytics'),
      do: () =>
        runCmd('sudo usermod -aG analytics newuser', (x) => ({
          ...x,
          users: x.users.map((u) => (u.name === 'newuser' ? { ...u, groups: [...u.groups, 'analytics'] } : u)),
        })),
    },
    {
      line: `sudo userdel ${withR ? '-r ' : ''}newuser`,
      ok: has('newuser'),
      do: () =>
        runCmd(`sudo userdel ${withR ? '-r ' : ''}newuser`, (x) => ({
          ...x,
          users: x.users.filter((u) => u.name !== 'newuser'),
          groups: x.groups.filter((g) => g !== 'newuser'),
          homes: withR ? x.homes.filter((h) => h !== 'newuser') : x.homes,
        })),
      opt: (
        <label className="l6-check">
          <input type="checkbox" checked={withR} onChange={(e) => setWithR(e.target.checked)} /> -r (also delete the home folder)
        </label>
      ),
    },
  ]

  const orphan = s.homes.includes('newuser') && !has('newuser')
  const noHome = has('newuser') && !s.homes.includes('newuser')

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
                  className={`l6-admin-home ${orphan && h === 'newuser' ? 'is-orphan' : ''}`}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  exit={{ scale: 0 }}
                >
                  📁 {h}/
                </motion.span>
              ))}
            </AnimatePresence>
          </div>
          {noHome && <p className="l6-warn">newuser has no home folder. Next time add -m.</p>}
          {orphan && <p className="l6-warn">The user is gone but /home/newuser is still there. Use -r to remove it too.</p>}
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
  const before = ['newuser', 'sudo', 'analytics']
  const after = flag === '-aG' ? [...before, 'web'] : ['newuser', 'web']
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
        <Cmd>sudo usermod {flag} web newuser</Cmd>
      </TermWin>
      <div className="l6-trap-groups">
        <span className="small">groups newuser →</span>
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
            ? 'Ouch: -G without -a replaced the whole list. newuser lost sudo and analytics!'
            : 'web was appended. newuser kept sudo and analytics.'}
        </motion.p>
      )}
    </div>
  )
}



export default function Accounts() {
  return (
    <>
      <Section
        id="accounts"
        eyebrow="Part 13 · Accounts"
        title="Create, change and delete accounts"
        intro="These commands change the system for everyone, so they all need sudo. Click them in order and watch what happens."
        tone="alt"
        steps={2}
      >
        <p className="l6-main">Click the commands in order and watch users and home folders appear and disappear.</p>
        <Reveal>
          <AdminConsole />
        </Reveal>
        <Step n={1}>
          <p className="l6-main">useradd options let you choose the UID, the home folder and the shell yourself.</p>
          <div className="l6-two">
          <TermWin
            lines={['$ sudo useradd -u 1006 -d /home/newuser -m -s /bin/bash newuser', '$ id newuser', 'uid=1006(newuser) gid=1010(newuser) groups=1010(newuser)']}
          />
          <ul className="l6-forms">
            {[
              ['-u 1006', 'pick the UID yourself'],
              ['-d /home/newuser', 'where the home folder goes'],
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
      </Section>

      <InTerminal part={7} />

      <Section
        id="groups"
        eyebrow="Part 14 · Groups"
        title="Give access to a team, not one person at a time"
        intro="You met groups in Part 2. Now make one and add people to it. (Giving the group a folder comes in Part 15.)"
        steps={1}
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
      </Section>

      <InTerminal part={8} />
    </>
  )
}
