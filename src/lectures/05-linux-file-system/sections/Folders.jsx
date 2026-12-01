import { AnimatePresence, motion } from 'framer-motion'
import { useState } from 'react'
import { Reveal, Section } from '../../../design-system'
import { expandBraces } from './fsSim'
import TermWin, { Cmd, Out } from './TermWin'
import { LiveTerminal } from './InTerminal'
import CmdSyntax from './CmdSyntax'

/* ---------- mkdir and mkdir -p ---------- */

const tries = [
  { c: 'mkdir newdir', note: 'One new folder.' },
  { c: 'mkdir ai-project/src', note: 'Fails if ai-project doesn’t exist yet.' },
  { c: 'mkdir ai-project', note: 'Step by step: the parent first…' },
  { c: 'mkdir ai-project/src ai-project/docs ai-project/logs', note: '…then the folders inside it.' },
  { c: 'mkdir -p web/css/themes', note: '-p creates every missing folder on the way, in one go.' },
  { c: 'mkdir -p project/{src,docs,tests}', note: 'Bonus: {a,b,c} expands to three paths before mkdir runs.' },
]

function Mkdir() {
  const [dirs, setDirs] = useState([])
  const [log, setLog] = useState([])

  function runIt({ c }) {
    const words = c.split(' ').slice(1)
    const p = words.includes('-p')
    const raw = words.filter((w) => w !== '-p')
    const args = raw.flatMap(expandBraces)
    const out = [{ t: c, k: 'cmd' }]
    if (args.length !== raw.length) out.push({ t: '# bash expands it to: mkdir -p ' + args.join(' '), k: 'dim' })
    let next = [...dirs]
    for (const a of args) {
      if (next.includes(a)) {
        if (!p) out.push({ t: `mkdir: cannot create directory '${a}': File exists`, k: 'err' })
        continue
      }
      const parts = a.split('/')
      const parent = parts.slice(0, -1).join('/')
      if (parent && !next.includes(parent) && !p) {
        out.push({ t: `mkdir: cannot create directory '${a}': No such file or directory`, k: 'err' })
        continue
      }
      parts.forEach((_, i) => {
        const sub = parts.slice(0, i + 1).join('/')
        if (!next.includes(sub)) next.push(sub)
      })
    }
    setDirs(next)
    setLog((l) => [...l, ...out].slice(-14))
  }

  const sorted = [...dirs].sort()
  return (
    <div className="l5-mk">
      <div className="l5-mk-cmds">
        {tries.map((t) => (
          <button key={t.c} type="button" className="l5-cmdbtn" onClick={() => runIt(t)}>
            {t.c}
            <small>{t.note}</small>
          </button>
        ))}
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={() => {
            setDirs([])
            setLog([])
          }}
        >
          ↺ Reset
        </button>
      </div>
      <div className="l5-mk-right">
        <TermWin className="l5-mk-term" aria-live="polite">
          {log.map((l, i) =>
            l.k === 'cmd' ? (
              <Cmd key={i}>{l.t}</Cmd>
            ) : (
              <Out key={i} kind={l.k}>
                {l.t}
              </Out>
            ),
          )}
          <Cmd cursor />
          {!log.length && <Out kind="dim"># Click a command on the left.</Out>}
        </TermWin>
        <ul className="l5-mk-tree" aria-label="Folders in ~">
          <li className="l5-mk-root">~/</li>
          <AnimatePresence initial={false}>
            {sorted.map((d) => (
              <motion.li
                key={d}
                style={{ '--depth': d.split('/').length }}
                initial={{ opacity: 0, x: -16, backgroundColor: 'rgba(224,12,22,0.18)' }}
                animate={{ opacity: 1, x: 0, backgroundColor: 'rgba(224,12,22,0)' }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.6 }}
              >
                📁 {d.split('/').pop()}/
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      </div>
    </div>
  )
}

export default function Folders() {
  return (
    <>
      <Section
        id="mkdir"
        eyebrow="Part 7 · Creating folders and files"
        title="First the folders: mkdir, and the magic of -p"
        intro="Click the commands from top to bottom. Watch which ones fail, and why."
        tone="alt"
      >
        <CmdSyntax
          rows={[
            ['mkdir website', 'Makes a new, empty folder.'],
            ['mkdir -p website/css/img', '-p makes the folders inside folders too, all in one go.'],
            ['touch index.html', 'Makes a new, empty file.'],
            ['echo "Hello" > hello.txt', 'Writes text into a file. > replaces what was there; >> adds to the end.'],
          ]}
        />
        <LiveTerminal part={7} />
        <Reveal>
          <Mkdir />
        </Reveal>
      </Section>
    </>
  )
}
