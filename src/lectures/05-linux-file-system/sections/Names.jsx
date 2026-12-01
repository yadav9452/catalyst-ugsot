import { AnimatePresence, motion } from 'framer-motion'
import { useRef, useState } from 'react'
import { Callout, Reveal, Section, Step } from '../../../design-system'
import { globToRegex } from './fsSim'
import TermWin, { Cmd, Out, Prompt } from './TermWin'
import { LiveTerminal } from './InTerminal'
import CmdSyntax from './CmdSyntax'

/* ---------- Name checker ---------- */

const SPECIAL = /[<>|:&;*?"'\\!$#(){}[\]`]/g

function suggest(n) {
  const dot = n.lastIndexOf('.')
  const ext = dot > 0 ? n.slice(dot).toLowerCase() : ''
  const base = (dot > 0 ? n.slice(0, dot) : n).replace(SPECIAL, '').trim().replace(/\s+/g, '_').replace(/^-+/, '').toLowerCase()
  return (base || 'file') + ext.replace(SPECIAL, '')
}

function Checker() {
  const [n, setN] = useState('My Project Final Version.txt')
  const specials = [...new Set(n.match(SPECIAL) ?? [])]
  const words = n.trim().split(/\s+/).filter(Boolean)
  const checks = [
    { ok: !/\s/.test(n), t: 'No spaces', bad: 'Has spaces: the shell splits the name into separate words' },
    { ok: !specials.length, t: 'No special characters', bad: `Special characters: ${specials.join(' ')} mean something to the shell` },
    { ok: !n.startsWith('-'), t: 'Doesn’t start with -', bad: 'Starts with -, so commands think it’s an option' },
    { ok: n.length > 0 && n.length <= 255, t: 'Not empty, not huge', bad: 'Names must be 1 to 255 characters' },
  ]
  const good = checks.every((c) => c.ok)
  return (
    <div className="l5-check">
      <label className="l5-check-in">
        <span className="eyebrow">Type a file name</span>
        <input value={n} onChange={(e) => setN(e.target.value)} spellCheck="false" maxLength={80} />
      </label>
      <div className="l5-check-presets">
        {['My Project Final Version.txt', 'project_final_v2.txt', 'report:2026?.pdf', '-notes.txt', 'Photo.JPG'].map((p) => (
          <button key={p} type="button" className="l5-chip" onClick={() => setN(p)}>
            {p}
          </button>
        ))}
      </div>
      <ul className="l5-check-list">
        {checks.map((c) => (
          <li key={c.t} className={c.ok ? 'ok' : 'bad'}>
            <span aria-hidden="true">{c.ok ? '✓' : '✗'}</span> {c.ok ? c.t : c.bad}
          </li>
        ))}
        {/[A-Z]/.test(n) && (
          <li className="info">
            <span aria-hidden="true">i</span> Capitals are allowed, but Linux is case-sensitive: {n} and {n.toLowerCase()} are two different files.
          </li>
        )}
      </ul>
      <motion.div key={good ? 'g' : 'b'} className={`l5-check-verdict ${good ? 'good' : 'bad'}`} initial={{ scale: 0.95 }} animate={{ scale: 1 }}>
        {good ? (
          <strong>✓ Good name</strong>
        ) : (
          <>
            <strong>✗ Risky name.</strong> Better: <code>{suggest(n)}</code>
          </>
        )}
      </motion.div>
      {words.length > 1 && (
        <div className="l5-check-split">
          <p>
            <code>rm {n}</code> is read by the shell as <strong>{words.length} separate files</strong>:
          </p>
          <div>
            {words.map((w, i) => (
              <span key={i} className="l5-check-word">
                {w}
              </span>
            ))}
          </div>
          <p className="l5-muted">
            It would try to delete each of them! You’d have to write <code>rm &quot;{n}&quot;</code>. Easier to never use spaces.
          </p>
        </div>
      )}
    </div>
  )
}

/* ---------- Wildcard playground ---------- */

const files = [
  'app.log',
  'error.log',
  'debug.log',
  'a.txt',
  'notes.txt',
  'file0.txt',
  'file1.txt',
  'file2.txt',
  'file3.txt',
  'file10.txt',
  'fileA.txt',
  'filea.txt',
  'fileb.txt',
  'filec.txt',
  'photo.png',
  'report.pdf',
  'README.md',
  'BACKUP.001',
  'BACKUP.002',
  'BACKUP.17',
]

// Presets grouped by the kind of wildcard they use. Book examples from TLCL chapter 4.
const presetGroups = [
  {
    head: '*  and  ?',
    items: [
      ['*.log', 'every .log file'],
      ['*.txt', 'every .txt file'],
      ['file?.txt', 'file + exactly one character'],
      ['*', 'everything'],
    ],
  },
  {
    head: '[ ]  a list or a range',
    items: [
      ['file[123].txt', 'one of 1, 2, 3'],
      ['file[a-c].txt', 'one of a to c'],
      ['file[0-9].txt', 'one digit'],
      ['[abc]*', 'starts with a, b or c'],
      ['BACKUP.[0-9][0-9][0-9]', 'BACKUP. + three digits'],
    ],
  },
  {
    head: '[! ]  not in the list',
    items: [
      ['[!f]*', 'does NOT start with f'],
      ['[![:digit:]]*', 'does NOT start with a digit'],
    ],
  },
  {
    head: '[[:class:]]  a ready-made group',
    items: [
      ['[[:upper:]]*', 'starts with a capital'],
      ['*[[:lower:]123]', 'ends in a small letter, 1, 2 or 3'],
    ],
  },
]

const CWD = '~/playground'

function Wildcards() {
  const [pat, setPat] = useState('*.log')
  const field = useRef(null)
  let re = null
  try {
    re = globToRegex(pat.trim())
  } catch {
    re = null
  }
  const hits = re && pat.trim() ? files.filter((f) => re.test(f)) : []
  const sorted = [...hits].sort((a, b) => a.localeCompare(b, 'en', { sensitivity: 'base' }))
  return (
    <div className="l5-wild">
      <TermWin cwd={CWD} className="l5-wild-term" onClick={() => field.current?.focus()} onReset={() => setPat('*.log')}>
        <p className="l5-tw-cmd">
          <Prompt cwd={CWD} /> ls{' '}
          <input
            ref={field}
            value={pat}
            onChange={(e) => setPat(e.target.value)}
            aria-label="Wildcard pattern to try with ls"
            spellCheck="false"
            autoCapitalize="off"
            autoComplete="off"
            maxLength={30}
            style={{ width: `${Math.max(pat.length, 3) + 1}ch` }}
          />
        </p>
        {pat.trim() &&
          (sorted.length ? (
            <div className="l5-wild-ls" aria-live="polite">
              {sorted.map((f) => (
                <span key={f}>{f}</span>
              ))}
            </div>
          ) : (
            <Out kind="err">ls: cannot access &apos;{pat.trim()}&apos;: No such file or directory</Out>
          ))}
        <Cmd cwd={CWD} cursor />
      </TermWin>
      <p className="l5-wild-count" aria-live="polite">
        <strong>{hits.length}</strong> of {files.length} files match <code>{pat.trim() || '…'}</code>
      </p>
      <div className="l5-wild-groups">
        {presetGroups.map((g) => (
          <div key={g.head} className="l5-wild-group">
            <p className="l5-wild-ghead">{g.head}</p>
            <div className="l5-wild-presets">
              {g.items.map(([p, d]) => (
                <button key={p} type="button" aria-pressed={pat === p} className={`l5-wild-chip ${pat === p ? 'is-on' : ''}`} onClick={() => setPat(p)}>
                  <code>{p}</code>
                  <small>{d}</small>
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
      <p className="eyebrow l5-wild-flabel">
        All {files.length} files in {CWD}: the lit ones match
      </p>
      <ul className="l5-wild-files">
        {files.map((f) => {
          const on = hits.includes(f)
          return (
            <motion.li
              key={f}
              className={on ? 'is-on' : ''}
              animate={{ scale: on ? 1.04 : 1, opacity: on || !hits.length ? 1 : 0.35 }}
              transition={{ duration: 0.2 }}
            >
              {f}
            </motion.li>
          )
        })}
      </ul>
      <AnimatePresence>
        {hits.length > 0 && pat.includes('*') && (
          <motion.p className="l5-wild-warn" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            ⚠ <code>rm {pat}</code> would delete these {hits.length} file{hits.length === 1 ? '' : 's'}. That’s why you check with ls first.
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  )
}

/* ---------- What is a wildcard? One symbol at a time ---------- */

// Each match is [before, the part the wildcard fills, after].
const wilds = [
  {
    sym: '*',
    name: 'Star',
    say: 'Any letters, as many as you like (even none).',
    pat: '*.log',
    yes: [
      ['', 'app', '.log'],
      ['', 'error', '.log'],
      ['', 'debug', '.log'],
    ],
    no: ['notes.txt', 'doesn’t end in .log'],
  },
  {
    sym: '?',
    name: 'Question mark',
    say: 'Exactly one letter or digit. No more, no less.',
    pat: 'file?.txt',
    yes: [
      ['file', '1', '.txt'],
      ['file', '2', '.txt'],
      ['file', 'A', '.txt'],
    ],
    no: ['file10.txt', '10 is two characters, not one'],
  },
  {
    sym: '[ ]',
    name: 'Square brackets',
    say: 'One character, picked from the list inside.',
    pat: 'file[123].txt',
    yes: [
      ['file', '1', '.txt'],
      ['file', '2', '.txt'],
      ['file', '3', '.txt'],
    ],
    no: ['file4.txt', '4 isn’t in the list'],
  },
  {
    sym: '[! ]',
    name: 'Not in the list',
    say: 'One character that is NOT in the list. The ! means “not”.',
    pat: '[!f]*',
    yes: [
      ['', 'a', 'pp.log'],
      ['', 'n', 'otes.txt'],
      ['', 'R', 'EADME.md'],
    ],
    no: ['file1.txt', 'starts with f'],
  },
  {
    sym: '[[:class:]]',
    name: 'Character class',
    say: 'One character from a ready-made group, like “any capital letter”.',
    pat: '[[:upper:]]*',
    yes: [
      ['', 'R', 'EADME.md'],
      ['', 'B', 'ACKUP.001'],
    ],
    no: ['notes.txt', 'n is not a capital'],
    classes: [
      ['[:alnum:]', 'any letter or digit'],
      ['[:alpha:]', 'any letter'],
      ['[:digit:]', 'any digit 0–9'],
      ['[:lower:]', 'any small letter'],
      ['[:upper:]', 'any capital letter'],
    ],
  },
]

function WildIdea() {
  const [on, setOn] = useState(0)
  const w = wilds[on]
  return (
    <div className="l5-wi">
      <div className="l5-wi-why">
        <p>
          <span>Without a wildcard</span>
          <code>cat app.log error.log debug.log</code>
        </p>
        <p>
          <span>With a wildcard</span>
          <code>cat *.log</code>
        </p>
      </div>
      <div className="l5-wi-tabs" role="group" aria-label="Pick a wildcard">
        {wilds.map((x, i) => (
          <button key={x.sym} type="button" aria-pressed={on === i} className={on === i ? 'is-on' : ''} onClick={() => setOn(i)}>
            <code>{x.sym}</code>
            <span>{x.name}</span>
          </button>
        ))}
      </div>
      <AnimatePresence mode="wait">
        <motion.div
          key={w.sym}
          className="l5-wi-panel"
          aria-live="polite"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.2 }}
        >
          <p className="l5-wi-say">
            <code>{w.sym}</code> means: {w.say}
          </p>
          <p className="l5-wi-pat">
            Pattern <code>{w.pat}</code> finds:
          </p>
          <ul className="l5-wi-list">
            {w.yes.map(([a, b, c]) => (
              <li key={a + b + c}>
                ✓ {a}
                <mark>{b}</mark>
                {c}
              </li>
            ))}
            <li className="is-no">
              ✗ {w.no[0]} <small>({w.no[1]})</small>
            </li>
          </ul>
          {w.classes && (
            <div className="l5-wi-classes">
              <p>The five classes you’ll use most (always inside a second pair of brackets):</p>
              <ul>
                {w.classes.map(([c, d]) => (
                  <li key={c}>
                    <code>[{c}]</code> {d}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

const table = [
  ['*', 'any characters, any number (even none)', 'ls *.txt', 'a.txt, notes.txt'],
  ['?', 'exactly one character', 'ls file?.txt', 'file1.txt, fileA.txt (not file10.txt)'],
  ['[characters]', 'one character from the list', 'ls file[123].txt', 'file1.txt, file2.txt, file3.txt'],
  ['[a-z]  [0-9]', 'one character from a range', 'ls file[a-c].txt', 'filea.txt, fileb.txt, filec.txt'],
  ['[!characters]', 'one character NOT in the list', 'ls [!f]*', 'every name that doesn’t start with f'],
  ['[[:alnum:]]', 'one letter or digit', 'ls [[:alnum:]]*', 'names starting with a letter or digit'],
  ['[[:alpha:]]', 'one letter', 'ls [[:alpha:]]*', 'names starting with a letter'],
  ['[[:digit:]]', 'one digit', 'ls *[[:digit:]]', 'BACKUP.001, BACKUP.17 …'],
  ['[[:lower:]]', 'one small letter', 'ls [[:lower:]]*', 'app.log, notes.txt …'],
  ['[[:upper:]]', 'one capital letter', 'ls [[:upper:]]*', 'BACKUP.001, README.md …'],
]

export default function Names() {
  return (
    <>
      <Section
        id="names"
        eyebrow="Part 8 · Naming rules"
        title="Good names save you trouble"
        intro="Linux allows almost any name, but some names fight the shell. Type a name and see."
        steps={1}
      >
        <div className="l5-rules">
          {[
            'Case-sensitive: File.txt ≠ file.txt',
            'Prefer small letters: my-site, not My-Site',
            'Avoid spaces',
            'Join words with _ or -',
            'Avoid > < | : & ; * ? and friends',
          ].map((r, i) => (
            <Reveal key={r} className="l5-rule" delay={i * 0.08}>
              {r}
            </Reveal>
          ))}
        </div>
        <Step n={1}>
          <Checker />
        </Step>
      </Section>
    </>
  )
}

export function WildcardsPart() {
  return (
    <Section
      id="wildcards"
      eyebrow="Part 10 · Wildcards"
      title="Match many files at once"
      intro="A wildcard is a symbol that stands in for other letters, like a joker in a card game that can be any card. Instead of typing every file name, you type one pattern. Here are all the core wildcards: tap each one."
      steps={2}
    >
      <CmdSyntax
        rows={[
          ['ls *.log', '* means any letters, any number of them: every file ending in .log.'],
          ['ls file?.txt', '? means exactly one character: file1.txt, fileA.txt, but not file10.txt.'],
          ['ls file[0-9].txt', '[ ] means one character from the list: here one digit, 0 to 9.'],
          ['cat *.log', 'Patterns work with any command, not only ls.'],
        ]}
      />
      <LiveTerminal part={10} />
      <Reveal>
        <WildIdea />
      </Reveal>
      <Step n={1}>
        <h3 className="sub">Now try them with ls</h3>
        <p>Tap a pattern, or click the terminal and type your own after ls.</p>
        <Wildcards />
      </Step>
      <Step n={2} className="l5-table-wrap">
        <h3 className="sub">All the core wildcards in one table</h3>
        <table className="l5-table">
          <thead>
            <tr>
              <th>Wildcard</th>
              <th>Matches</th>
              <th>Example</th>
              <th>Finds</th>
            </tr>
          </thead>
          <tbody>
            {table.map(([w, m, e, f]) => (
              <tr key={w}>
                <td>
                  <code>{w}</code>
                </td>
                <td>{m}</td>
                <td>
                  <code>{e}</code>
                </td>
                <td className="l5-muted">{f}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Step>
      <Callout>Wildcards show up in developer tools too: .gitignore lines like *.log, and build tools matching src/**/*.js.</Callout>
    </Section>
  )
}
