import { motion } from 'framer-motion'
import { useState } from 'react'
import { Callout, Reveal, Section, Step } from '../../../design-system'
import { modeToString, octal } from './permSim'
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
            <button
              key={v}
              type="button"
              className={`l6-chip ${mask === v ? 'is-on' : ''}`}
              onClick={() => setMask(v)}
              aria-pressed={mask === v}
            >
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
        {mask === '000' && (
          <p className="l6-warn">Everyone on the computer may now change your new files. That’s why nobody uses umask 000.</p>
        )}
      </div>
    </div>
  )
}

/* Part 9 opener: umask as masking tape over the permissions of every new file */
const START = 'rw-rw-rw-'
const COVER = '----w--w-' // umask 022 covers w for group and others
function UmaskWhat() {
  const cls = ['l6c-u', 'l6c-u', 'l6c-u', 'l6c-g', 'l6c-g', 'l6c-g', 'l6c-o', 'l6c-o', 'l6c-o']
  return (
    <div className="l6-ow">
      <h4 className="l6-ow-title">What is umask?</h4>

      <div className="l6-ow-row">
        <p className="l6-ow-step">
          <b>1</b> The name: “user mask”
        </p>
        <p className="l6-ow-note">
          Like masking tape when you paint a wall: the tape covers the parts that must not get paint. umask covers permissions so new files
          don’t get them.
        </p>
      </div>

      <div className="l6-ow-row">
        <p className="l6-ow-step">
          <b>2</b> Every new file passes under the tape
        </p>
        <div className="l6-um-grid" aria-label="rw-rw-rw- with umask 022 becomes rw-r--r--">
          <span className="l6-um-lbl">New file starts</span>
          <code className="l6-um-str">
            {[...START].map((ch, k) => (
              <span key={k} className={`${cls[k]} ${COVER[k] !== '-' ? 'is-hit' : ''}`}>
                {ch}
              </span>
            ))}
          </code>
          <span className="l6-um-val">666</span>
          <span className="l6-um-lbl">umask covers</span>
          <code className="l6-um-str">
            {[...COVER].map((ch, k) => (
              <span key={k} className={ch !== '-' ? 'is-tape' : 'is-gap'}>
                {ch !== '-' ? ch : ''}
              </span>
            ))}
          </code>
          <span className="l6-um-val">022</span>
          <span className="l6-um-lbl">File you get</span>
          <code className="l6-um-str">
            {[...START].map((ch, k) => (
              <span key={k} className={`${cls[k]} ${COVER[k] !== '-' ? 'is-gone' : ''}`}>
                {COVER[k] !== '-' ? '-' : ch}
              </span>
            ))}
          </code>
          <span className="l6-um-val">644</span>
        </div>
        <p className="l6-ow-note">Group and others lose w. Only you can change the file.</p>
      </div>

      <div className="l6-ow-row">
        <p className="l6-ow-step">
          <b>3</b> Three rules
        </p>
        <ul className="l6-um-rules">
          <li>✓ It only switches permissions off. It never adds any.</li>
          <li>✓ It only affects new files and folders.</li>
          <li>✗ It never changes files that already exist.</li>
        </ul>
      </div>

      <div className="l6-ow-row">
        <p className="l6-ow-step">
          <b>4</b> 0022 or 022? They mean the same
        </p>
        <div className="l6-um-digits" aria-label="0022: the first 0 is special settings, then user 0, group 2, others 2">
          <span className="l6-um-d is-skip">
            <b>0</b>
            <small>special settings (ignore)</small>
          </span>
          <span className="l6-um-d l6c-u">
            <b>0</b>
            <small>user</small>
          </span>
          <span className="l6-um-d l6c-g">
            <b>2</b>
            <small>group</small>
          </span>
          <span className="l6-um-d l6c-o">
            <b>2</b>
            <small>others</small>
          </span>
        </div>
        <ul className="l6-umask-what">
          <li>
            Typing <code>umask</code> prints four digits, like <code>0022</code> or <code>0002</code>.
          </li>
          <li>The first digit is for rarely used special settings. It’s almost always 0.</li>
          <li>
            The last three are the ones that matter: user, group, others. So <code>0022</code> = <code>022</code> and <code>0002</code> ={' '}
            <code>002</code>.
          </li>
          <li>On this page we write three digits; the terminal shows four.</li>
        </ul>
      </div>
    </div>
  )
}

export default function Umask() {
  return (
    <Section
      id="umask"
      eyebrow="Part 9 · umask"
      title="Where do a new file’s permissions come from?"
      intro="They aren’t random. Linux starts from a base value, then your umask switches some permissions off."
      steps={2}
    >
      <UmaskWhat />
      <p className="l6-main">A new file gets its permissions in two steps: a starting value, then the umask filter.</p>
      <div className="card-grid two">
        <Reveal className="card">
          <h4>Step 1 · The starting point</h4>
          <p>
            Files start at <code>666</code> rw-rw-rw- (never x, for safety). Folders start at <code>777</code> rwxrwxrwx (they need x to be
            entered).
          </p>
        </Reveal>
        <Reveal className="card" delay={0.08}>
          <h4>Step 2 · umask, the filter</h4>
          <p>umask only removes permissions. It never adds any.</p>
        </Reveal>
      </div>
      <Step n={1}>
        <p className="l6-main">Try different umasks and watch which permissions get switched off.</p>
        <UmaskCalc />
        <Callout label="Shortcut">
          People often say “666 minus 022 = 644”. Strictly, umask switches bits off rather than subtracting, but for the common values 022
          and 002 the subtraction gives the right answer.
        </Callout>
        <Callout label="Only for now">
          A umask you set lasts until you close the terminal. A new terminal starts with the default again. To keep it, add the line to
          ~/.bashrc.
        </Callout>
      </Step>
      <Step n={2}>
        <p className="l6-main">Example: what umask 0000 does to a new file.</p>
        <ol className="l6-steps-list l6-ex600">
          <li>
            With umask <code>0002</code>, others lose w: <code>rw-rw-r--</code>.
          </li>
          <li>
            With <code>0000</code> nothing is switched off: others can write to the file too (<code>rw-rw-rw-</code>). Not safe!
          </li>
          <li>The first 0 of a four-digit umask is for rarely used special settings. You can ignore it.</li>
        </ol>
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
      </Step>
    </Section>
  )
}
