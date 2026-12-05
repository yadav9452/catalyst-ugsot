import { AnimatePresence, motion } from 'framer-motion'
import { useState } from 'react'
import { Callout, Reveal, Section, Step } from '../../../design-system'
import TermWin, { Prompt } from './TermWin'

/* ---------- ls -l anatomy: click a part of the line ---------- */

const parts = [
  ['-', 'type', 'File type. - is a regular file, d a directory, l a link (a shortcut to another file).'],
  ['rw-r--r--', 'perms', 'The nine permission letters: three for the user (owner), three for the group, three for others.'],
  ['1', 'links', 'Number of links. You can ignore it for now.'],
  ['student', 'owner', 'The owner: the user this file belongs to.'],
  ['student', 'group', 'The group this file belongs to. (Often a group with the same name as the user.)'],
  ['25', 'size', 'Size in bytes: 25 characters of text.'],
  ['Nov 29 10:00', 'date', 'When the file was last changed.'],
  ['notes.txt', 'name', 'The file name.'],
]

function Anatomy() {
  const [on, setOn] = useState(1)
  return (
    <div className="l6-anat">
      <div className="l6-anat-line" role="group" aria-label="Parts of one ls -l line">
        <span className="l6-anat-cmd">
          <Prompt /> ls -l notes.txt
        </span>
        <div>
          {parts.map(([t, k], i) => (
            <button
              key={k}
              type="button"
              className={`l6-anat-part l6a-${k} ${on === i ? 'is-on' : ''}`}
              onClick={() => setOn(i)}
              aria-pressed={on === i}
            >
              {t}
            </button>
          ))}
        </div>
      </div>
      <AnimatePresence mode="wait">
        <motion.p
          key={on}
          className="l6-anat-explain"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
        >
          <strong>{parts[on][1]}</strong> {parts[on][2]}
        </motion.p>
      </AnimatePresence>
    </div>
  )
}

// Book Table 9-1. c and b are rare: you'll only meet them in /dev.
const types = [
  ['-', 'Regular file', 'notes.txt, photo.png, deploy.sh', '📄'],
  ['d', 'Directory', 'Documents/, site/, /etc', '📁'],
  ['l', 'Link', 'A shortcut that points to another file', '🔗'],
  ['c', 'Character device', 'Hardware that sends data one character at a time: a terminal, a keyboard', '⌨️'],
  ['b', 'Block device', 'Hardware that stores data in blocks: a hard disk or SSD', '💽'],
]

/* ---------- r, w, x for a file vs a folder ---------- */

const meaning = {
  file: {
    r: ['Read', 'Open it and see what’s inside: cat, less, an editor. Copying needs r too.'],
    w: ['Write', 'Change it: edit, add with >>, or empty it with >.'],
    x: ['Execute', 'Run it as a program: ./deploy.sh. A script needs r as well, so Linux can read it.'],
  },
  dir: {
    r: ['List', 'See the names inside it with ls. Without x you get the names only, no details.'],
    w: ['Create & delete inside', 'Make, rename or delete files in it (needs x as well).'],
    x: ['Enter', 'cd into it, or reach anything inside it.'],
  },
}

function FileVsFolder() {
  const [kind, setKind] = useState('dir')
  return (
    <div className="l6-fvf">
      <div className="l6-seg" role="group" aria-label="Show the meaning for">
        <button type="button" className={kind === 'file' ? 'is-on' : ''} onClick={() => setKind('file')} aria-pressed={kind === 'file'}>
          📄 a file
        </button>
        <button type="button" className={kind === 'dir' ? 'is-on' : ''} onClick={() => setKind('dir')} aria-pressed={kind === 'dir'}>
          📁 a folder
        </button>
      </div>
      <div className="l6-fvf-cards">
        {['r', 'w', 'x'].map((p, k) => (
          <motion.div
            key={kind + p}
            className="l6-fvf-card"
            initial={{ rotateY: 90, opacity: 0 }}
            animate={{ rotateY: 0, opacity: 1 }}
            transition={{ delay: k * 0.08 }}
          >
            <span className="l6-rwx-letter">{p}</span>
            <h3>{meaning[kind][p][0]}</h3>
            <p>{meaning[kind][p][1]}</p>
          </motion.div>
        ))}
      </div>
    </div>
  )
}

/* ---------- Who can delete a file? ---------- */

function DeleteLab() {
  const [fileW, setFileW] = useState(false)
  const [dirW, setDirW] = useState(true)
  const [tried, setTried] = useState(null)
  const ok = dirW
  const reset = () => setTried(null)
  return (
    <div className="l6-del">
      <div className="l6-del-folder">
        <p className="l6-del-label">
          📁 <code>shared/</code>
          <button
            type="button"
            className={`l6-toggle ${dirW ? 'is-on' : ''}`}
            onClick={() => {
              setDirW(!dirW)
              reset()
            }}
            aria-pressed={dirW}
          >
            folder w {dirW ? '✓' : '✗'}
          </button>
        </p>
        <AnimatePresence>
          {tried !== 'gone' && (
            <motion.div className="l6-del-file" exit={{ scale: 0, opacity: 0, rotate: -20 }} transition={{ duration: 0.4 }}>
              📄 <code>old.txt</code>
              <button
                type="button"
                className={`l6-toggle ${fileW ? 'is-on' : ''}`}
                onClick={() => {
                  setFileW(!fileW)
                  reset()
                }}
                aria-pressed={fileW}
              >
                file w {fileW ? '✓' : '✗'}
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <div className="l6-del-side">
        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={() => setTried(ok ? 'gone' : 'denied')}
          disabled={tried === 'gone'}
        >
          rm shared/old.txt
        </button>
        {tried === 'gone' && (
          <button type="button" className="btn btn-ghost btn-sm" onClick={reset}>
            ↺ Bring it back
          </button>
        )}
        <AnimatePresence mode="wait">
          {tried && (
            <motion.p
              key={tried}
              className={`l6-del-msg ${tried === 'denied' ? 'is-bad' : ''}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              {tried === 'denied'
                ? `rm: cannot remove 'shared/old.txt': Permission denied${fileW ? '  (even though the file itself has w!)' : ''}`
                : `Deleted${!fileW ? ', even though the file had no w! Deleting changes the folder’s list, so the folder’s w is what counts.' : '.'}`}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

/* ---------- Who am I to this file? ---------- */

const visitors = [
  { k: 'student', icon: '🧑‍💻', groups: ['student', 'devs'] },
  { k: 'demo', icon: '👩‍🔧', groups: ['demo', 'devs'] },
  { k: 'guest', icon: '🧳', groups: ['guest'] },
]

function WhoAmI() {
  const [v, setV] = useState(visitors[0])
  const [fileGroup, setFileGroup] = useState('devs')
  const cls = v.k === 'student' ? 'u' : v.groups.includes(fileGroup) ? 'g' : 'o'
  const str = 'rw-r-----'
  const set = { u: str.slice(0, 3), g: str.slice(3, 6), o: str.slice(6) }[cls]
  return (
    <div className="l6-who">
      <div className="l6-who-file">
        <code>
          -rw-r----- 1 student{' '}
          <button
            type="button"
            className="l6-who-grp"
            onClick={() => setFileGroup(fileGroup === 'devs' ? 'student' : 'devs')}
            title="Click to change the file’s group"
          >
            {fileGroup}
          </button>{' '}
          plan.txt
        </code>
        <small>Tip: click the group name to change it.</small>
      </div>
      <div className="l6-who-pick" role="group" aria-label="Who is asking?">
        {visitors.map((x) => (
          <button
            key={x.k}
            type="button"
            className={`l6-who-btn ${v.k === x.k ? 'is-on' : ''}`}
            onClick={() => setV(x)}
            aria-pressed={v.k === x.k}
          >
            <span aria-hidden="true">{x.icon}</span> {x.k}
            <small>groups: {x.groups.join(', ')}</small>
          </button>
        ))}
      </div>
      <ol className="l6-who-steps">
        {[
          ['u', `Is ${v.k} the owner (student)?`],
          ['g', `Is ${v.k} in the file’s group (${fileGroup})?`],
          ['o', 'Then they count as others.'],
        ].map(([c, q], k) => {
          const idx = { u: 0, g: 1, o: 2 }[cls]
          const state = k < idx ? 'no' : k === idx ? 'yes' : 'skip'
          return (
            <motion.li
              key={c + v.k + fileGroup}
              className={`is-${state}`}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: k * 0.25 }}
            >
              <span>{state === 'yes' ? '✓' : state === 'no' ? '✗' : '·'}</span> {q}
            </motion.li>
          )
        })}
      </ol>
      <motion.p
        key={cls + v.k}
        className="l6-who-result"
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.6 }}
      >
        {v.k} uses the <strong>{{ u: 'user', g: 'group', o: 'others' }[cls]}</strong> set <code>{set}</code>:{' '}
        {set === '---' ? 'no access at all.' : set === 'r--' ? 'can read, can’t change.' : 'can read and change.'}
      </motion.p>
    </div>
  )
}

export default function Rwx() {
  return (
    <>
      <Section
        id="see"
        eyebrow="Part 3 · Reading ls -l"
        title="ls -l shows who may do what"
        intro="Run ls -l and every line starts with a ten-character code. Click each part of the line below."
        steps={1}
      >
        <p className="l6-main">Tap each part of an ls -l line to see what it means.</p>
        <div className="l6-two l6-two-top">
          <Reveal>
            <Anatomy />
          </Reveal>
          <Reveal delay={0.1}>
            <TermWin
              lines={[
                '$ ls -l',
                'total 16',
                '-rw-rw-r-- 1 student student   18 Nov 29 10:00 .env',
                '-rwxrwxr-x 1 student student   53 Nov 29 10:00 deploy.sh',
                '-rw-rw-r-- 1 student student   25 Nov 29 10:00 notes.txt',
                '-rw-rw-r-- 1 student student    9 Nov 29 10:00 report.txt',
                'drwxrwxr-x 2 student student 4096 Nov 29 10:00 site',
              ]}
            />
            <p className="small">A whole folder: every line starts with its ten-character code.</p>
          </Reveal>
        </div>
        <Step n={1}>
          <p className="l6-main">The very first character tells you what kind of thing it is.</p>
          <div className="l6-types">
            {types.map(([c, t, e, i]) => (
              <div key={c} className="card l6-type">
                <span className="l6-type-char">{c}</span>
                <h4>
                  <span aria-hidden="true">{i}</span> {t}
                </h4>
                <p>{e}</p>
              </div>
            ))}
          </div>
          <TermWin
            compact
            className="l6-types-term"
            lines={[
              '$ ls -l /dev/sda /dev/tty /usr/bin/python3',
              'brw-rw---- 1 root disk 8, 0 Nov 29 10:00 /dev/sda',
              'crw-rw-rw- 1 root tty  5, 0 Nov 29 10:00 /dev/tty',
              'lrwxrwxrwx 1 root root   10 Nov 29 10:00 /usr/bin/python3 -> python3.12',
            ]}
          />
          <p className="small">Look at the first letter of each line: b, c and l. Most days you’ll only see - and d.</p>
        </Step>
      </Section>

      <Section
        id="classes"
        eyebrow="Part 4 · Owner, group, others"
        title="Every file has an owner and a group"
        intro="Permissions are written for three classes of people: the user who owns the file, its group, and everyone else."
        tone="alt"
        steps={1}
      >
        <p className="l6-main">After the type come three sets of letters: one set for each class of people.</p>
        <div className="l6-strip2" role="img" aria-label="- is the file type, rw- is the user, r-- is the group, r-- is others">
          {[
            ['-', 'type', 'l6c-t'],
            ['rw-', 'user (owner)', 'l6c-u'],
            ['r--', 'group', 'l6c-g'],
            ['r--', 'others', 'l6c-o'],
          ].map(([t, l, c]) => (
            <span key={l} className={`l6-strip2-part ${c}`}>
              <code>{t}</code>
              <small>{l}</small>
            </span>
          ))}
        </div>
        <div className="card-grid three">
          {[
            ['u', '🧑‍💻', 'User (owner)', 'Usually whoever created the file. Only the owner (or root) can change its permissions.'],
            ['g', '👥', 'Group', 'A set of users who share access, like everyone on a project team.'],
            ['o', '🌍', 'Others', 'Everyone else on the system: not the owner, not in the group.'],
          ].map(([c, i, t, d], k) => (
            <Reveal key={c} delay={k * 0.08} className={`card l6-class l6c-${c}`}>
              <span className="card-icon" aria-hidden="true">
                {i}
              </span>
              <h4>
                {t} <code>{c}</code>
              </h4>
              <p>{d}</p>
            </Reveal>
          ))}
        </div>
        <Step n={1}>
          <p className="l6-main">Pick a person: Linux asks three questions, in order, to find which letters apply to them.</p>
          <WhoAmI />
        </Step>
        <Callout label="Remember">
          Linux stops at the first class that matches you. If you’re the owner, the group and others letters don’t apply to you at all.
        </Callout>
      </Section>

      <Section
        id="rwx"
        eyebrow="Part 5 · r, w and x"
        title="r, w and x: same letters, two meanings"
        intro="For a file they’re about its contents. For a folder they’re about the list of names inside it."
        steps={1}
      >
        <p className="l6-main">You saw r, w and x on a file in the warm-up. Now switch to a folder: the same letters mean something new.</p>
        <Reveal>
          <FileVsFolder />
        </Reveal>
        <Step n={1}>
          <p className="l6-main">Surprise: try to delete a file. The folder’s w decides, not the file’s.</p>
          <DeleteLab />
        </Step>
      </Section>
    </>
  )
}
