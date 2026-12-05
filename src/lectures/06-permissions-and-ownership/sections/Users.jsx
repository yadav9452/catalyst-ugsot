import { AnimatePresence, motion } from 'framer-motion'
import { useState } from 'react'
import { Callout, OsKeys, Reveal, Section, Step } from '../../../design-system'
import TermWin, { Cmd, Out } from './TermWin'
import GroupStory from './GroupStory'
import { GroupBoard, KindCards, UidExplain } from './UserKinds'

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
          <button
            key={x.cmd}
            type="button"
            role="tab"
            aria-selected={i === k}
            className={`l6-cmdbtn ${i === k ? 'is-on' : ''}`}
            onClick={() => setI(k)}
          >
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

// [value, short name, plain meaning, the command above that shows the same part for your own account (student)]
const fields = [
  ['demo', 'Username', 'The name this user logs in with.', 'whoami → student'],
  [
    'x',
    'Password',
    'Not the real password! The x means “look in /etc/shadow”. The password is kept there, scrambled, in a file only root can read.',
    null,
  ],
  [
    '1001',
    'User ID (UID)',
    'Linux remembers users by number, not by name. 1000 is the first person’s account, so 1001 is the second.',
    'id → uid=1000(student)',
  ],
  [
    '1001',
    'Group ID (GID)',
    'The number of the user’s main group. Ubuntu makes a group with the same name as the user, so the number is often the same as the UID.',
    'id → gid=1000(student)',
  ],
  [
    '',
    'Comment',
    'Space for a full name, like “Demo User”. It’s often left empty, which is why you see two colons side by side (::).',
    null,
  ],
  ['/home/demo', 'Home folder', 'The user’s own folder. This is where they land when they log in.', 'echo $HOME → /home/student'],
  [
    '/bin/sh',
    'Login shell',
    'The program that reads this user’s commands. Most people on Ubuntu get /bin/bash.',
    'echo $SHELL → /bin/bash',
  ],
]

/* grep, met here for the first time: search inside a file, print only the matching lines. */
const PASSWD = [
  'root:x:0:0:root:/root:/bin/bash',
  'daemon:x:1:1:daemon:/usr/sbin:/usr/sbin/nologin',
  'bin:x:2:2:bin:/bin:/usr/sbin/nologin',
  'sys:x:3:3:sys:/dev:/usr/sbin/nologin',
  'www-data:x:33:33:www-data:/var/www:/usr/sbin/nologin',
  'sshd:x:110:65534::/run/sshd:/usr/sbin/nologin',
  'student:x:1000:1000:Student:/home/student:/bin/bash',
  'demo:x:1001:1001::/home/demo:/bin/sh',
]
const grepParts = [
  ['grep', 'search', 'Find lines that contain a word.'],
  ['demo', 'the word', 'What to look for.'],
  ['/etc/passwd', 'the file', 'Where to look.'],
]

function GrepIntro() {
  const [mode, setMode] = useState('cat')
  const isGrep = mode === 'grep'
  return (
    <div className="l6-grep">
      <p className="l6-grep-say">
        The file has a line for <strong>every</strong> user, so it’s long. To see just one user’s line, we use <code>grep</code>: it
        searches inside a file and shows <strong>only the lines that contain your word</strong>.
      </p>
      <div className="l6-grep-parts" aria-label="The three parts of grep demo /etc/passwd">
        {grepParts.map(([t, name, d]) => (
          <span key={t} className="l6-grep-part">
            <code>{t}</code>
            <b>{name}</b>
            <small>{d}</small>
          </span>
        ))}
      </div>
      <div className="l6-seg sm l6-grep-seg" role="group" aria-label="Show the file">
        <button type="button" className={!isGrep ? 'is-on' : ''} aria-pressed={!isGrep} onClick={() => setMode('cat')}>
          cat /etc/passwd <small>(whole file)</small>
        </button>
        <button type="button" className={isGrep ? 'is-on' : ''} aria-pressed={isGrep} onClick={() => setMode('grep')}>
          grep demo /etc/passwd <small>(only demo)</small>
        </button>
      </div>
      <TermWin compact>
        <Cmd>{isGrep ? 'grep demo /etc/passwd' : 'cat /etc/passwd'}</Cmd>
        {(isGrep ? PASSWD.filter((l) => l.includes('demo')) : PASSWD).map((l) => (
          <p key={l} className={`l6-tw-out is-out ${isGrep ? 'l6-grep-hit' : ''}`}>
            {l}
          </p>
        ))}
        {!isGrep && <Out kind="dim"># …and more lines on a real computer. Can you spot demo?</Out>}
      </TermWin>
      <p className="l6-grep-result" aria-live="polite">
        {isGrep
          ? '✓ 1 line: only the line with “demo” in it. That’s the line we’ll read below.'
          : 'Lots of lines, one per user. Now switch to grep.'}
      </p>
    </div>
  )
}

function PasswdLine() {
  const [on, setOn] = useState(0)
  const [value, name, plain, cmd] = fields[on]
  return (
    <div className="l6-pw">
      <GrepIntro />
      <p className="l6-pw-how">
        Here’s demo’s line again: <code>demo:x:1001:1001::/home/demo:/bin/sh</code>. The colons <code>:</code> split it into{' '}
        <strong>7 parts</strong>. Tap a part:
      </p>
      <div className="l6-pw-line" role="group" aria-label="The 7 parts of one /etc/passwd line">
        {fields.map(([t, label], i) => (
          <span key={i} className="l6-pw-cell">
            <button
              type="button"
              className={`l6-pw-field ${on === i ? 'is-on' : ''} ${t === '' ? 'is-empty' : ''}`}
              onClick={() => setOn(i)}
              aria-pressed={on === i}
            >
              <span className="l6-pw-val">{t || '(empty)'}</span>
              <span className="l6-pw-name">{label}</span>
            </button>
            {i < fields.length - 1 && <span className="l6-pw-colon">:</span>}
          </span>
        ))}
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={on} className="l6-pw-explain" aria-live="polite" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>
          <p className="l6-pw-head">
            Part {on + 1} of 7 · <strong>{name}</strong> <code>{value || '(empty)'}</code>
          </p>
          <p>{plain}</p>
          {cmd && (
            <p className="l6-pw-cmd">
              For your own account, the command above shows it: <code>{cmd}</code>
            </p>
          )}
        </motion.div>
      </AnimatePresence>
      <p className="l6-pw-note">
        <span aria-hidden="true">💡</span> Why “passwd” if there’s no password in it? Long ago the passwords really were kept here. They
        moved to /etc/shadow for safety, but the name stayed.
      </p>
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
            <motion.li
              key={t}
              className={`${show ? 'is-on' : ''} ${show && blocked ? 'is-bad' : ''}`}
              animate={{ opacity: show ? 1 : 0.35 }}
            >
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
  ['Asks again next time?', 'Not for about 15 minutes', 'Not for about 5 minutes'],
  ['Who may use sudo?', 'Users in the sudo group (your WSL user already is)', 'Admin accounts'],
  ['Become root for a while (rarely needed)', 'sudo -i, then exit', 'sudo -i, then exit'],
]

/* A numbered heading that opens each concept inside a part: number, title, then one line or a few pointers. */
function Concept({ n, title, sub, children }) {
  return (
    <div className="l6-concept">
      <h3>
        <span className="l6-concept-num" aria-hidden="true">
          {n}
        </span>
        {title}
      </h3>
      {sub && <p className="l6-concept-sub">{sub}</p>}
      {children && <ul className="l6-concept-points">{children}</ul>}
    </div>
  )
}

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
        <p className="l6-main">Linux always knows who you are, in three ways.</p>
        <div className="l6-uc-grid">
          {[
            [
              '🔑',
              'Log in',
              'You type your username and password.',
              [
                ['login: ', ''],
                ['student', 'hl'],
              ],
            ],
            [
              '▶️',
              'Run commands',
              'Every command works as you, with your permissions.',
              [
                ['ls ', ''],
                ['→ runs as ', 'dim'],
                ['student', 'hl'],
              ],
            ],
            [
              '📁',
              'Own files',
              'Every file has an owner: the user who made it.',
              [
                ['notes.txt ', ''],
                ['→ owner ', 'dim'],
                ['student', 'hl'],
              ],
            ],
          ].map(([icon, t, d, ex], k) => (
            <Reveal key={t} delay={k * 0.08} className="l6-uc">
              <span className="l6-uc-top">
                <span className="l6-uc-icon" aria-hidden="true">
                  {icon}
                </span>
                <span className="l6-uc-num">{k + 1}</span>
              </span>
              <h3>{t}</h3>
              <p>{d}</p>
              <code className="l6-uc-ex">
                {ex.map(([txt, kind]) => (
                  <span key={txt} className={kind ? `is-${kind}` : undefined}>
                    {txt}
                  </span>
                ))}
              </code>
            </Reveal>
          ))}
        </div>
        <p className="l6-main">Run each command to see what Linux knows about you.</p>
        <Reveal delay={0.1}>
          <Probe />
        </Reveal>
        <Step n={1}>
          <p className="l6-main">Where does Linux keep all this? In one file, /etc/passwd, with one line for every user.</p>
          <PasswdLine />
        </Step>
        <Step n={2}>
          <p className="l6-main">On a Mac the same commands work, with one difference.</p>
          <Callout label="Mac users">
            /etc/passwd exists on macOS but doesn’t list your own account (macOS keeps users elsewhere). whoami, id and groups work the
            same.
          </Callout>
        </Step>
      </Section>

      <Section
        id="types"
        eyebrow="Part 2 · Users and groups"
        title="UIDs, three kinds of users, and groups"
        intro="You’re not the only user on your computer. Every user has a number, and that number tells you what kind of user it is."
        tone="alt"
        steps={4}
      >
        <Concept n={1} title="What is a UID?" sub="Every user has a number. Tap a user to see it." />
        <Reveal>
          <UidExplain />
        </Reveal>
        <Step n={1}>
          <Concept
            n={2}
            title="Three kinds of users"
            sub="The UID puts every user into one of three kinds. Tap a card to watch each one."
          />
          <KindCards />
        </Step>
        <Step n={2}>
          <Concept n={3} title="Groups: teams of users" sub="Why do we need groups? A real example:">
            <li>
              You write <code>app.js</code> for a project. You are its owner.
            </li>
            <li>Your teammates demo and riya need to edit it too.</li>
            <li className="l6-why-bad">
              <strong>✗ Open it to everyone?</strong>
              <ul>
                <li>“Everyone” means every account on the server, not just your team.</li>
                <li>Any of them could read, change or delete your code.</li>
              </ul>
            </li>
            <li className="l6-why-bad">
              <strong>✗ Add your teammates one by one?</strong>
              <ul>
                <li>Linux has no “extra people” list on a file.</li>
                <li>Each file has just one owner and one group.</li>
              </ul>
            </li>
            <li className="l6-why-good">
              <strong>✓ Use that one group for your team.</strong>
              <ul>
                <li>Make a group, put demo and riya in it.</li>
                <li>Give the group access to the file.</li>
              </ul>
            </li>
            <li>Now only the team gets in. Everyone else is still locked out.</li>
            <li>Someone joins or leaves? Change the group. The file stays the same.</li>
          </Concept>
        </Step>
        <Step n={3}>
          <Concept n={4} title="Primary or secondary group?" sub="Every user has one primary group. Secondary groups are extra." />
          <div className="card-grid two">
            <div className="card">
              <span className="card-icon" aria-hidden="true">
                🏠
              </span>
              <h4>Primary group: exactly one</h4>
              <ul className="l6-concept-points">
                <li>Made together with the user.</li>
                <li>Same name: student → group student.</li>
                <li>Every new file you create belongs to it.</li>
              </ul>
            </div>
            <div className="card">
              <span className="card-icon" aria-hidden="true">
                🎟️
              </span>
              <h4>Secondary groups: any number</h4>
              <ul className="l6-concept-points">
                <li>Extra teams that give extra access.</li>
                <li>sudo: admin power.</li>
                <li>devs: a shared project.</li>
                <li>The groups command lists them all.</li>
              </ul>
            </div>
          </div>
        </Step>
        <Step n={4}>
          <p className="l6-gs-lead">Watch a computer get set up, step by step. Look at how each user’s access changes.</p>
          <GroupStory />
          <p className="l6-gs-lead">
            Now check it yourself: every user has <strong>one primary group</strong> (same name as the user) and{' '}
            <strong>any number of secondary groups</strong>. Switch between student and demo, and tap the parts of the <code>id</code> line.
          </p>
          <GroupBoard />
        </Step>
      </Section>
    </>
  )
}

export function SudoPart() {
  return (
    <Section
      id="sudo"
      eyebrow="Part 10 · sudo"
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
            lines={[
              '$ sudo -l',
              '[sudo] password for student:',
              'User student may run the following commands on laptop:',
              '    (ALL : ALL) ALL',
            ]}
          />
          <p className="l6-lead">
            <code>sudo -l</code> lists what you may run with sudo. <code>(ALL : ALL) ALL</code> means: any command, as any user. That’s what
            being in the sudo group gives you.
          </p>
        </div>
      </Step>
      <Callout label="Good habit">Use sudo only when a command needs it. Root can delete or break anything, and there is no undo.</Callout>
    </Section>
  )
}
