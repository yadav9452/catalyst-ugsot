import { motion } from 'framer-motion'
import { useState } from 'react'
import { Callout, OsKeys, Reveal, Section, Step } from '../../../design-system'
import { HOME, modeToString, node, octal, ran } from './permSim'
import Terminal from './Terminal'
import TermWin, { Prompt } from './TermWin'

const masks = [
  ['022', 'servers, root, WSL and Mac often'],
  ['002', 'normal users on Ubuntu'],
  ['077', 'very private: nobody else gets anything'],
  ['027', 'group may read, others nothing'],
  ['000', 'nothing switched off: dangerous!'],
]

function Bits({ label, mode, kind, mask }) {
  const s = modeToString(mode)
  return (
    <div className={`l6-bits l6-bits-${kind}`}>
      <span className="l6-bits-label">{label}</span>
      <span className="l6-bits-row">
        {s.split('').map((ch, i) => {
          const masked = mask !== undefined && ((mask >> (8 - i)) & 1) === 1
          return (
            <motion.span
              key={i + ch + kind}
              className={`l6-bitcell ${ch !== '-' ? 'is-on' : ''} ${masked ? 'is-masked' : ''} ${i % 3 === 2 ? 'is-gap' : ''}`}
              initial={kind === 'result' ? { y: -12, opacity: 0 } : false}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: i * 0.04 }}
            >
              {ch}
            </motion.span>
          )
        })}
      </span>
      <code>{octal(mode)}</code>
    </div>
  )
}

function UmaskCalc() {
  const [mask, setMask] = useState('022')
  const [kind, setKind] = useState('file')
  const base = kind === 'file' ? 0o666 : 0o777
  const m = parseInt(mask, 8)
  const result = base & ~m
  return (
    <div className="l6-umask">
      <div className="l6-umask-pick">
        <div className="l6-seg" role="group" aria-label="New file or folder">
          <button type="button" className={kind === 'file' ? 'is-on' : ''} onClick={() => setKind('file')} aria-pressed={kind === 'file'}>
            📄 touch new.txt
          </button>
          <button type="button" className={kind === 'dir' ? 'is-on' : ''} onClick={() => setKind('dir')} aria-pressed={kind === 'dir'}>
            📁 mkdir newdir
          </button>
        </div>
        <div>
          {masks.map(([v, t]) => (
            <button key={v} type="button" className={`l6-chip ${mask === v ? 'is-on' : ''}`} onClick={() => setMask(v)} aria-pressed={mask === v}>
              umask {v}
              <small>{t}</small>
            </button>
          ))}
        </div>
      </div>
      <div className="l6-umask-calc">
        <Bits label={`Start (${kind === 'file' ? 'files' : 'folders'})`} mode={base} kind="base" />
        <Bits label="umask switches off" mode={m} kind="mask" />
        <Bits label="New permissions" mode={result} kind="result" mask={m & base} />
        <p className="l6-umask-out">
          <Prompt /> ls -l{kind === 'dir' ? 'd' : ''} → {kind === 'dir' ? 'd' : '-'}
          {modeToString(result)} … {kind === 'file' ? 'new.txt' : 'newdir'}
        </p>
        {mask === '000' && <p className="l6-warn">Everyone on the computer may now change your new files. That’s why nobody uses umask 000.</p>}
      </div>
    </div>
  )
}

const umaskRows = [
  ['See your umask', 'umask (Ubuntu usually prints 0002, WSL often 0022)', 'umask (usually 0022)'],
  ['New file you create', '664 rw-rw-r-- (with 002) or 644 (with 022)', '644 rw-r--r--'],
  ['Change it for this terminal only', 'umask 077', 'umask 077'],
]

const umaskTasks = [
  { label: 'See your umask', hint: 'umask', done: (st) => ran(st, /^umask$/) },
  { label: 'Make a file a.txt and look at its permissions', hint: 'touch a.txt   then   ls -l a.txt', done: (st) => !!node(st, `${HOME}/a.txt`) && ran(st, /^ls\s+-l\s+a\.txt$/) },
  { label: 'Switch to the server default umask 0022', hint: 'umask 0022', done: (st) => st.umask === '0022' },
  {
    label: 'Make b.txt: it should be rw-r--r-- (644)',
    hint: 'touch b.txt   then   ls -l b.txt',
    done: (st) => node(st, `${HOME}/b.txt`)?.mode === 0o644 && ran(st, /^ls\s+-l\s+b\.txt$/),
  },
  { label: 'Go very private: umask 0077', hint: 'umask 0077', done: (st) => st.umask === '0077' },
  { label: 'Make a folder secret: it should be drwx------ (700)', hint: 'mkdir secret   then   ls -ld secret', done: (st) => node(st, `${HOME}/secret`)?.mode === 0o700 },
]

export default function Umask() {
  return (
    <Section
      id="umask"
      eyebrow="Part 5 · umask"
      title="Where do a new file’s permissions come from?"
      intro="They aren’t random. Linux starts from a base value, then your umask switches some permissions off."
      steps={4}
    >
      <p className="l6-main">A new file gets its permissions in two steps: a starting value, then the umask filter.</p>
      <div className="card-grid two">
        <Reveal className="card">
          <h4>Step 1 · The starting point</h4>
          <p>
            Files start at <code>666</code> rw-rw-rw- (never x, for safety). Folders start at <code>777</code> rwxrwxrwx (they need x to be entered).
          </p>
        </Reveal>
        <Reveal className="card" delay={0.08}>
          <h4>Step 2 · umask, the filter</h4>
          <p>umask only removes permissions. It never adds any. Type umask to see yours.</p>
        </Reveal>
      </div>
      <Step n={1}>
        <p className="l6-main">Try different umasks and watch which permissions get switched off.</p>
        <UmaskCalc />
        <Callout label="Shortcut">
          People often say “666 minus 022 = 644”. Strictly, umask switches bits off rather than subtracting, but for the common values 022 and 002 the
          subtraction gives the right answer.
        </Callout>
      </Step>
      <Step n={2}>
        <p className="l6-main">The book’s example: what umask 0000 does to a new file.</p>
        <div className="l6-two l6-two-top">
          <TermWin
            lines={[
              '$ umask',
              '0002',
              '$ > foo.txt',
              '$ ls -l foo.txt',
              '-rw-rw-r-- 1 student student 0 Nov 29 14:53 foo.txt',
              '$ rm foo.txt',
              '$ umask 0000',
              '$ > foo.txt',
              '$ ls -l foo.txt',
              '-rw-rw-rw- 1 student student 0 Nov 29 14:58 foo.txt',
            ]}
          />
          <ol className="l6-steps-list">
            <li>
              With umask <code>0002</code>, others lose w: <code>rw-rw-r--</code>.
            </li>
            <li>
              With <code>0000</code> nothing is switched off: others can write to the file too (<code>rw-rw-rw-</code>). Not safe!
            </li>
            <li>
              The first 0 of a four-digit umask is for the special bits (Part 10). You can ignore it.
            </li>
          </ol>
        </div>
      </Step>
      <Step n={3}>
        <p className="l6-main">umask on Windows (Ubuntu on WSL) and on Mac.</p>
        <OsKeys rows={umaskRows} title="umask on your computer" />
      </Step>
      <Step n={4}>
        <p className="l6-main">Try it: change the umask and watch the next new file change.</p>
        <Terminal
          tasks={umaskTasks}
          welcome={['You are student. A new umask only lasts until you close this terminal.', 'Start with: umask']}
          label="umask practice terminal: type a command"
          win="🎉 You control the defaults now!"
        />
      </Step>
    </Section>
  )
}
