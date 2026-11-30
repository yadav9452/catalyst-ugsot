import { AnimatePresence, motion } from 'framer-motion'
import { useState } from 'react'
import { Callout, OsKeys, Reveal, Section, Step } from '../../../design-system'
import TermWin, { Cmd, Out } from './TermWin'

/* ---------- Ask Linux who you are ---------- */

const probes = [
  { cmd: 'whoami', what: 'Username', out: ['student'], mark: 'student', note: 'The user you are logged in as.' },
  {
    cmd: 'id',
    what: 'UID & GID',
    out: ['uid=1000(student) gid=1000(student) groups=1000(student),27(sudo),1002(devs)'],
    mark: 'uid=1000(student)',
    note: 'Linux really tracks users by number. Names are labels for people.',
  },
  { cmd: 'echo $HOME', what: 'Home folder', out: ['/home/student'], mark: '/home/student', note: 'On a Mac this prints /Users/yourname.' },
  {
    cmd: 'echo $SHELL',
    what: 'Default shell',
    out: ['/bin/bash'],
    mark: '/bin/bash',
    note: 'The program that reads your commands. Often /bin/bash, or /bin/zsh on a Mac.',
  },
  {
    cmd: 'groups',
    what: 'Group membership',
    out: ['student sudo devs'],
    mark: 'devs',
    note: 'Every group you belong to. sudo means you may use sudo; devs is a project team.',
  },
]

function Probe() {
  const [i, setI] = useState(0)
  const p = probes[i]
  return (
    <div className="l6-probe">
      <div className="l6-probe-btns" role="tablist" aria-label="Commands">
        {probes.map((x, k) => (
          <button key={x.cmd} type="button" role="tab" aria-selected={i === k} className={`l6-cmdbtn ${i === k ? 'is-on' : ''}`} onClick={() => setI(k)}>
            <b>{x.cmd}</b>
            <small>{x.what}</small>
          </button>
        ))}
      </div>
      <TermWin className="l6-probe-term">
        <AnimatePresence mode="wait">
          <motion.div key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <Cmd>{p.cmd}</Cmd>
            {p.out.map((l) => (
              <Out key={l}>
                {l.split(p.mark).map((part, k, arr) => (
                  <span key={k}>
                    {part}
                    {k < arr.length - 1 && <mark className="l6-mark">{p.mark}</mark>}
                  </span>
                ))}
              </Out>
            ))}
            <Out kind="dim"># {p.note}</Out>
          </motion.div>
        </AnimatePresence>
      </TermWin>
    </div>
  )
}

/* ---------- One line of /etc/passwd ---------- */

const fields = [
  ['demo', 'Username'],
  ['x', 'Password: the real (scrambled) password is kept in /etc/shadow, which only root can read'],
  ['1001', 'UID: the user’s ID number'],
  ['1001', 'GID: the ID of the user’s primary group'],
  ['', 'Comment: full name, often empty'],
  ['/home/demo', 'Home folder'],
  ['/bin/sh', 'Default shell'],
]

function PasswdLine() {
  const [on, setOn] = useState(0)
  return (
    <div className="l6-pw">
      <TermWin compact lines={['$ grep demo /etc/passwd', 'demo:x:1001:1001::/home/demo:/bin/sh']} />
      <p className="small">Tap each part of the line:</p>
      <div className="l6-pw-line" role="group" aria-label="Fields of one /etc/passwd line">
        {fields.map(([t], i) => (
          <span key={i} className="l6-pw-cell">
            <button
              type="button"
              className={`l6-pw-field ${on === i ? 'is-on' : ''} ${t === '' ? 'is-empty' : ''}`}
              onClick={() => setOn(i)}
              aria-pressed={on === i}
            >
              {t || '(empty)'}
            </button>
            {i < fields.length - 1 && <span className="l6-pw-colon">:</span>}
          </span>
        ))}
      </div>
      <AnimatePresence mode="wait">
        <motion.p key={on} className="l6-anat-explain" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>
          <strong>Field {on + 1}.</strong> {fields[on][1]}
        </motion.p>
      </AnimatePresence>
    </div>
  )
}

/* ---------- UID ranges ---------- */

const ranges = [
  { from: 0, to: 0, label: 'root', icon: '👑', text: 'UID 0: can do anything.' },
  { from: 1, to: 999, label: 'System users', icon: '⚙️', text: 'Run services: www-data (web server), mysql, sshd…' },
  { from: 1000, to: 60000, label: 'Regular users', icon: '🧑‍💻', text: 'Real people like you. The first account gets 1000.' },
]

function UidRuler() {
  const [uid, setUid] = useState(1000)
  const r = ranges.find((x) => uid >= x.from && uid <= x.to) ?? ranges[2]
  const stops = [0, 33, 999, 1000, 1001]
  return (
    <div className="l6-uid">
      <div className="l6-uid-btns">
        {stops.map((s) => (
          <button key={s} type="button" className={`l6-chip ${uid === s ? 'is-on' : ''}`} onClick={() => setUid(s)}>
            UID {s}
          </button>
        ))}
      </div>
      <motion.div key={r.label} className="l6-uid-card" initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
        <span aria-hidden="true">{r.icon}</span>
        <div>
          <strong>{r.label}</strong>
          <p>
            {uid === 33 ? 'UID 33 is www-data on Ubuntu: the user a web server runs as. ' : ''}
            {r.text}
          </p>
        </div>
      </motion.div>
    </div>
  )
}

/* ---------- sudo, step by step ---------- */

const sudoSteps = [
  ['You type', 'sudo apt update'],
  ['sudo asks', '[sudo] password for student: (your own password, typed blind)'],
  ['sudo checks', 'Is student in the sudo group?'],
  ['Runs as root', 'apt update runs with admin rights, just this once'],
]

function SudoFlow() {
  const [inGroup, setInGroup] = useState(true)
  const [n, setN] = useState(0)
  return (
    <div className="l6-sudo">
      <div className="l6-sudo-top">
        <button
          type="button"
          className={`l6-toggle ${inGroup ? 'is-on' : ''}`}
          aria-pressed={inGroup}
          onClick={() => {
            setInGroup(!inGroup)
            setN(0)
          }}
        >
          student is in the sudo group {inGroup ? '✓' : '✗'}
        </button>
        <button type="button" className="btn btn-primary btn-sm" onClick={() => setN((x) => (x >= 4 ? 0 : x + 1))}>
          {n >= 4 ? '↺ Again' : 'Next step →'}
        </button>
      </div>
      <ol className="l6-sudo-steps">
        {sudoSteps.map(([t, d], i) => {
          const blocked = !inGroup && i === 3
          const show = i < n
          return (
            <motion.li key={t} className={`${show ? 'is-on' : ''} ${show && blocked ? 'is-bad' : ''}`} animate={{ opacity: show ? 1 : 0.35 }}>
              <b>{i + 1}</b>
              <div>
                <strong>{blocked && show ? 'Refused' : t}</strong>
                <p>{blocked && show ? 'student is not in the sudoers file. This incident will be reported.' : d}</p>
              </div>
            </motion.li>
          )
        })}
      </ol>
    </div>
  )
}

const sudoRows = [
  ['Run one command as admin', 'sudo <command>', 'sudo <command>'],
  ['Which password?', 'Your Linux (Ubuntu) password', 'Your Mac login password'],
  ['Who may use sudo?', 'Users in the sudo group (your WSL user already is)', 'Admin accounts'],
  ['Become root for a while (rarely needed)', 'sudo -i, then exit', 'sudo -i, then exit'],
]

export default function Users() {
  return (
    <>
      <Section
        id="users"
        eyebrow="Part 1 · Who are you?"
        title="Permissions are about who. So: who are you?"
        intro="Every login, every running program and every file belongs to a user. Linux checks who you are before it lets you do anything. Ask it."
        steps={2}
      >
        <p className="l6-main">Run each command to see what Linux knows about you.</p>
        <div className="l6-two l6-two-top">
          <Reveal className="l6-user-cards">
            {[
              ['🔑', 'Log in', 'You type a username and password'],
              ['▶️', 'Run commands', 'Every command runs as some user'],
              ['📁', 'Own files', 'Every file belongs to a user'],
            ].map(([i, t, d]) => (
              <div key={t} className="l6-user-card">
                <span aria-hidden="true">{i}</span>
                <div>
                  <strong>{t}</strong>
                  <small>{d}</small>
                </div>
              </div>
            ))}
          </Reveal>
          <Reveal delay={0.1}>
            <Probe />
          </Reveal>
        </div>
        <Step n={1}>
          <p className="l6-main">Where is all this stored? Tap each part of one line from /etc/passwd.</p>
          <PasswdLine />
        </Step>
        <Step n={2}>
          <p className="l6-main">On a Mac the same commands work, with one difference.</p>
          <Callout label="Mac users">
            /etc/passwd exists on macOS but doesn’t list your own account (macOS keeps users elsewhere). whoami, id and groups work the same.
          </Callout>
        </Step>
      </Section>

      <Section
        id="types"
        eyebrow="Part 2 · Users and groups"
        title="root, system users and regular users"
        intro="The UID tells you what kind of user it is. Tap a number."
        tone="alt"
        steps={1}
      >
        <p className="l6-main">Tap a UID to see which kind of user it belongs to.</p>
        <div className="l6-two l6-two-top">
          <div className="l6-utypes">
            {[
              ['👑', 'root', 'UID 0', 'The administrator. Can do anything, even break the system.'],
              ['⚙️', 'System users', 'UID 1–999', 'Not people: they run services, like www-data for a web server.'],
              ['🧑‍💻', 'Regular users', 'UID 1000+', 'Real people like you, with limited power.'],
            ].map(([i, t, n, d], k) => (
              <Reveal key={t} delay={k * 0.06} className="l6-utype">
                <span aria-hidden="true">{i}</span>
                <div>
                  <strong>
                    {t} <code>{n}</code>
                  </strong>
                  <small>{d}</small>
                </div>
              </Reveal>
            ))}
          </div>
          <Reveal delay={0.1}>
            <UidRuler />
          </Reveal>
        </div>
        <Step n={1}>
          <p className="l6-main">Every user also belongs to groups: exactly one primary group, and any number of secondary ones.</p>
          <p className="l6-lead">A group is a team of users. Linux can give a whole team access to a file at once.</p>
          <div className="card-grid two">
            <div className="card">
              <span className="card-icon" aria-hidden="true">
                🏠
              </span>
              <h4>Primary group (exactly one)</h4>
              <p>Made together with the user, usually with the same name (student → group student). New files you create belong to it.</p>
            </div>
            <div className="card">
              <span className="card-icon" aria-hidden="true">
                🎟
              </span>
              <h4>Secondary groups (any number)</h4>
              <p>Extra memberships that give extra access, like sudo (admin power) or a project team. See yours with groups.</p>
            </div>
          </div>
        </Step>
      </Section>
    </>
  )
}

export function SudoPart() {
  return (
    <Section
      id="sudo"
      eyebrow="Part 11 · sudo"
      title="sudo: superuser do"
      intro="Creating users, changing owners and installing software need root. sudo runs one command as root, after checking it’s really you."
      steps={2}
    >
      <p className="l6-main">Step through what happens when you type sudo, with and without the sudo group.</p>
      <Reveal>
        <SudoFlow />
      </Reveal>
      <Step n={1}>
        <p className="l6-main">sudo on Windows (Ubuntu on WSL) and on Mac.</p>
        <OsKeys rows={sudoRows} title="sudo on your computer" />
      </Step>
      <Step n={2}>
        <p className="l6-main">sudo -l shows what you are allowed to run as root.</p>
        <div className="l6-two">
        <TermWin
          lines={['$ sudo -l', '[sudo] password for student:', 'User student may run the following commands on laptop:', '    (ALL : ALL) ALL']}
        />
        <p className="l6-lead">
          <code>sudo -l</code> lists what you may run with sudo. <code>(ALL : ALL) ALL</code> means: any command, as any user. That’s what being in the sudo group
          gives you.
        </p>
              </div>
</Step>
      <Callout label="Good habit">Use sudo only when a command needs it. Root can delete or break anything, and there is no undo.</Callout>
    </Section>
  )
}
