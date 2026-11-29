import { AnimatePresence, motion } from 'framer-motion'
import { useState } from 'react'
import { Callout, Reveal, Section, Step } from '../../../design-system'
import { HOME, modeToStringFull, node, octal4, ran } from './permSim'
import Terminal from './Terminal'
import TermWin, { Cmd } from './TermWin'

/* ---------- The three special permissions (book p. 104) ---------- */

const bits = [
  {
    k: 'suid',
    name: 'setuid',
    num: '4000',
    letters: 'u+s',
    where: 'the owner’s x spot → s',
    icon: '🪪',
    say: 'A program with setuid runs as its owner, not as you.',
    example: ['$ ls -l /usr/bin/passwd', '-rwsr-xr-x 1 root root 68208 Nov 29 10:00 /usr/bin/passwd'],
    why: 'passwd must change /etc/shadow, which only root may write. Thanks to setuid, passwd runs as root for everyone, but it only lets you change your own password.',
  },
  {
    k: 'sgid',
    name: 'setgid',
    num: '2000',
    letters: 'g+s',
    where: 'the group’s x spot → s',
    icon: '👥',
    say: 'On a folder: every new file inside gets the folder’s group, not yours.',
    example: ['$ ls -ld /var/www/site', 'drwxrwsr-x 2 root webdev 4096 Nov 29 10:00 /var/www/site'],
    why: 'Perfect for a team folder: whoever creates a file, it belongs to the team group, so the whole team can work on it.',
  },
  {
    k: 'sticky',
    name: 'sticky bit',
    num: '1000',
    letters: '+t',
    where: 'the others’ x spot → t',
    icon: '📌',
    say: 'On a folder: everyone may add files, but only a file’s owner may delete or rename it.',
    example: ['$ ls -ld /tmp', 'drwxrwxrwt 2 root root 4096 Nov 29 10:00 /tmp'],
    why: '/tmp is shared by every user and program. The sticky bit stops people from deleting each other’s files there.',
  },
]

function BitCards() {
  const [on, setOn] = useState(0)
  const b = bits[on]
  return (
    <div className="l6-sbits">
      <div className="l6-sbits-tabs" role="tablist" aria-label="Special permissions">
        {bits.map((x, i) => (
          <button key={x.k} type="button" role="tab" aria-selected={on === i} className={`l6-sbits-tab ${on === i ? 'is-on' : ''}`} onClick={() => setOn(i)}>
            <span aria-hidden="true">{x.icon}</span>
            <strong>{x.name}</strong>
            <small>
              {x.num} · {x.letters}
            </small>
          </button>
        ))}
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={b.k} className="l6-sbits-body" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
          <p className="l6-lead">
            <strong>{b.say}</strong>
          </p>
          <TermWin lines={b.example} />
          <p>
            Where you see it: <strong>{b.where}</strong>. {b.why}
          </p>
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

/* ---------- Build a 4-digit mode ---------- */

const bases = [
  ['755', 0o755],
  ['775', 0o775],
  ['777', 0o777],
  ['644', 0o644],
]
const specials = [
  ['suid', 0o4000, 'setuid', 'u+s'],
  ['sgid', 0o2000, 'setgid', 'g+s'],
  ['sticky', 0o1000, 'sticky', '+t'],
]

function SpecialBuilder() {
  const [base, setBase] = useState(0o775)
  const [extra, setExtra] = useState(0o2000)
  const [dir, setDir] = useState(true)
  const mode = base | extra
  const str = modeToStringFull(mode)
  const capital = /[ST]/.test(str)
  const letters = specials.filter(([, v]) => extra & v).map(([, , , l]) => l)
  return (
    <div className="l6-sbuild">
      <div className="l6-sbuild-pick">
        <div>
          <p className="l6-pick-label">1 · File or folder?</p>
          <div className="l6-seg" role="group" aria-label="File or folder">
            <button type="button" className={dir ? 'is-on' : ''} onClick={() => setDir(true)} aria-pressed={dir}>
              📁 folder
            </button>
            <button type="button" className={!dir ? 'is-on' : ''} onClick={() => setDir(false)} aria-pressed={!dir}>
              📄 file
            </button>
          </div>
        </div>
        <div>
          <p className="l6-pick-label">2 · Normal permissions</p>
          {bases.map(([t, v]) => (
            <button key={t} type="button" className={`l6-chip ${base === v ? 'is-on' : ''}`} onClick={() => setBase(v)} aria-pressed={base === v}>
              {t}
            </button>
          ))}
        </div>
        <div>
          <p className="l6-pick-label">3 · Special switches (the extra first digit)</p>
          {specials.map(([k, v, name]) => (
            <button
              key={k}
              type="button"
              className={`l6-chip ${extra & v ? 'is-on' : ''}`}
              onClick={() => setExtra(extra ^ v)}
              aria-pressed={(extra & v) !== 0}
            >
              {name}
              <small>+{v.toString(8)}</small>
            </button>
          ))}
        </div>
      </div>
      <div className="l6-sbuild-out">
        <code className="l6-oct-big">{octal4(mode)}</code>
        <code className="l6-sbuild-str" aria-label={`Permission string ${dir ? 'd' : '-'}${str}`}>
          {dir ? 'd' : '-'}
          {str.split('').map((ch, i) => (
            <motion.span key={i + ch} className={/[stST]/.test(ch) ? 'is-special' : ''} initial={{ y: /[stST]/.test(ch) ? -10 : 0 }} animate={{ y: 0 }}>
              {ch}
            </motion.span>
          ))}
        </code>
        <TermWin compact className="l6-cmdwin">
          <Cmd>
            chmod {octal4(mode)} {dir ? 'team' : 'tool'}
          </Cmd>
          {letters.length > 0 && <Cmd>chmod {letters.join(',')} {dir ? 'team' : 'tool'}</Cmd>}
        </TermWin>
        {capital && (
          <p className="l6-warn">
            A capital S or T means the special switch is on but the x under it is off. It usually means a mistake: add the x too.
          </p>
        )}
        {!dir && extra & 0o3000 ? <p className="small">setgid and sticky are mostly used on folders.</p> : null}
        {dir && extra & 0o4000 ? <p className="small">setuid does nothing useful on a folder: it’s for programs.</p> : null}
      </div>
    </div>
  )
}

const tasks = [
  { label: 'Spot setuid: look at the passwd program', hint: 'ls -l /usr/bin/passwd', done: (st) => ran(st, /^ls\s+-l\s+\/usr\/bin\/passwd$/) },
  { label: 'Spot the sticky bit on /tmp (-d shows the folder itself)', hint: 'ls -ld /tmp', done: (st) => ran(st, /^ls\s+-(ld|dl)\s+\/tmp\/?$/) },
  { label: 'Try to delete demo’s file in /tmp', hint: 'rm /tmp/demo-notes.txt', done: (st) => ran(st, /^rm\s+\/tmp\/demo-notes\.txt$/, false) },
  { label: 'Make a folder called team', hint: 'mkdir team', done: (st) => !!node(st, `${HOME}/team`) },
  { label: 'Turn on setgid for team (letters)', hint: 'chmod g+s team', done: (st) => (node(st, `${HOME}/team`)?.mode & 0o2000) !== 0 },
  { label: 'Add the sticky bit too (letters)', hint: 'chmod +t team', done: (st) => (node(st, `${HOME}/team`)?.mode & 0o1000) !== 0 },
  { label: 'Now set it with numbers: setgid on, sticky off, rwxrwxr-x', hint: 'chmod 2775 team', done: (st) => node(st, `${HOME}/team`)?.mode === 0o2775 },
  { label: 'Check: you should see drwxrwsr-x', hint: 'ls -ld team', done: (st) => ran(st, /^ls\s+-(ld|dl)\s+team\/?$/) && node(st, `${HOME}/team`)?.mode === 0o2775 },
]

export default function Special() {
  return (
    <Section
      id="special"
      eyebrow="Part 10 · Special permissions"
      title="s and t: three special switches"
      intro="Besides r, w and x, Linux has three special switches. You’ll spot them as an s or a t where an x would normally be."
      steps={3}
    >
      <p className="l6-main">Tap each special permission to see what it does and where you’ll meet it.</p>
      <Reveal>
        <BitCards />
      </Reveal>
      <Step n={1}>
        <p className="l6-main">With numbers they’re an extra first digit. Build one and watch the s and t appear.</p>
        <p className="l6-lead">
          setuid = 4, setgid = 2, sticky = 1, added up into a digit in front: <code>2775</code> = setgid + rwxrwxr-x. In letters: <code>u+s</code>,{' '}
          <code>g+s</code>, <code>+t</code>.
        </p>
        <SpecialBuilder />
      </Step>
      <Step n={2}>
        <p className="l6-main">Where you’ll use them as a developer.</p>
        <Callout label="As a developer">
          You’ll use setgid on shared folders (like a team’s website folder in Part 11) and you’ll see the sticky bit on /tmp. Don’t put setuid on your own
          programs: a bug in a program that runs as root is a door into the whole server. (Linux even ignores setuid on scripts.)
        </Callout>
      </Step>
      <Step n={3}>
        <p className="l6-main">Try it: find them on real files, then set them on your own folder.</p>
        <Terminal
          tasks={tasks}
          welcome={['You are student, in your home folder. Start with: ls -l /usr/bin/passwd']}
          label="Special permissions practice terminal: type a command"
          win="🎉 You can read and set special permissions!"
        />
      </Step>
    </Section>
  )
}
