import { AnimatePresence, motion } from 'framer-motion'
import { useState } from 'react'
import { Reveal, Section, Step } from '../../../design-system'
import { HOME, makeFs, run } from './fsSim'
import TermWin, { Cmd, Out, Prompt } from './TermWin'
import { LiveTerminal } from './InTerminal'
import CmdSyntax from './CmdSyntax'

/* ---------- The book’s classic rm trap: rm *.html vs rm * .html ---------- */

const site = ['about.html', 'app.js', 'index.html', 'logo.png', 'style.css']
const trapCmds = [
  ['rm *.html', 'what you meant'],
  ['rm * .html', 'one extra space'],
  ['ls *.html', 'check first'],
]

function SpaceTrap() {
  const [cmd, setCmd] = useState(null)
  const gone = cmd === 'rm *.html' ? site.filter((f) => f.endsWith('.html')) : cmd === 'rm * .html' ? site : []
  const shown = cmd === 'ls *.html' ? site.filter((f) => f.endsWith('.html')) : []
  return (
    <div className="l5-trap">
      <div className="l5-trap-btns" role="group" aria-label="Pick a command">
        {trapCmds.map(([c, d]) => (
          <button key={c} type="button" aria-pressed={cmd === c} className={`l5-cmdbtn ${cmd === c ? 'is-on' : ''}`} onClick={() => setCmd(c)}>
            <span>
              {c.split(' ').map((w, i) => (
                <span key={i}>
                  {i > 0 && <b className={c === 'rm * .html' && i === 2 ? 'l5-trap-space' : ''}> </b>}
                  {w}
                </span>
              ))}
            </span>
            <small>{d}</small>
          </button>
        ))}
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => setCmd(null)} disabled={!cmd}>
          ↺ Reset
        </button>
      </div>
      <TermWin cwd="~/site" className="l5-trap-term">
        {cmd && <Cmd cwd="~/site">{cmd}</Cmd>}
        {cmd === 'ls *.html' && <Out>about.html index.html</Out>}
        {cmd === 'rm * .html' && <Out kind="err">rm: cannot remove &apos;.html&apos;: No such file or directory</Out>}
        {cmd === 'rm *.html' && <Out kind="dim"># no message: the 2 .html files are deleted</Out>}
        {cmd && cmd.startsWith('rm') && <Cmd cwd="~/site">ls</Cmd>}
        {cmd &&
          cmd.startsWith('rm') &&
          (gone.length === site.length ? (
            <Out kind="dim"># nothing left: every file is gone</Out>
          ) : (
            <Out>{site.filter((f) => !gone.includes(f)).join('  ')}</Out>
          ))}
        <Cmd cwd="~/site" cursor />
      </TermWin>
      <ul className="l5-trap-files" aria-label="Files in the folder">
        {site.map((f) => (
          <motion.li
            key={f}
            className={`${gone.includes(f) ? 'is-gone' : ''} ${shown.includes(f) ? 'is-shown' : ''}`}
            animate={{ opacity: gone.includes(f) ? 0.25 : 1, scale: gone.includes(f) ? 0.92 : 1 }}
          >
            {gone.includes(f) ? '🗑 ' : '📄 '}
            {f}
          </motion.li>
        ))}
      </ul>
      <p className={`l5-trap-say ${cmd === 'rm * .html' ? 'is-bad' : ''}`} aria-live="polite">
        {cmd === 'rm *.html' && 'Deleted the 2 .html files. Exactly what you wanted.'}
        {cmd === 'rm * .html' && (
          <>
            The space split it in two: <code>*</code> (every file) and <code>.html</code>. All 5 files are gone, then:{' '}
            <code>rm: cannot remove '.html': No such file or directory</code>
          </>
        )}
        {cmd === 'ls *.html' && 'ls shows what would be deleted. Looks right? Press ↑, change ls to rm, press Enter.'}
        {!cmd && 'Pick a command. Look closely at the second one.'}
      </p>
    </div>
  )
}

/* ---------- Practice terminal: one story, one task per command ---------- */

const f = (text, v) => ({ text, ...(v ? { v } : {}) })
const at = (n) => `${HOME}/${n}`
// Start every exercise from a tidy home folder: only the files the exercise needs.
const homeOnly = (fs) => Object.fromEntries(Object.entries(fs).filter(([p]) => !p.startsWith(HOME + '/') || p === `${HOME}/.bashrc`))

// “How to type them”: each row runs in its own little terminal. before/after = commands shown around it.
const syntax = [
  {
    c: 'cp source destination',
    d: 'Copy: the original stays.',
    files: { 'notes.txt': f('Buy milk'), backup: { dir: true } },
    before: ['ls', 'ls backup'],
    cmd: 'cp notes.txt backup/',
    after: ['ls', 'ls backup'],
    note: 'notes.txt is now in two places: home and backup/.',
  },
  {
    c: 'cp -r folder destination',
    d: 'Copy a folder and everything in it (-r = recursive).',
    files: { project: { dir: true }, 'project/index.html': f('<h1>Hi</h1>'), 'project/style.css': f('body {}') },
    before: ['ls'],
    cmd: 'cp -r project project-backup',
    after: ['ls', 'ls project-backup'],
    note: 'A whole new folder with the same files inside. Without -r, cp says: “-r not specified; omitting directory”.',
  },
  {
    c: 'cp -u source destination',
    d: 'Copy only files that are new or newer. Skips the rest.',
    files: {
      'index.html': f('<h1>New homepage</h1>', 2),
      'about.html': f('<h1>About</h1>', 1),
      backup: { dir: true },
      'backup/index.html': f('<h1>Old homepage</h1>', 1),
      'backup/about.html': f('<h1>About</h1>', 1),
    },
    before: ['ls', 'ls backup'],
    cmd: 'cp -u -v *.html backup/',
    after: [],
    note: 'You edited index.html, so it is newer and gets copied. about.html didn’t change, so cp skips it. (-v was added so you can see what was copied.)',
  },
  {
    c: 'cp -v source destination',
    d: 'Say what was copied (-v = verbose). mv and rm have -v too.',
    files: { 'notes.txt': f('Buy milk'), backup: { dir: true } },
    before: ['ls backup'],
    cmd: 'cp -v notes.txt backup/',
    after: ['ls backup'],
    note: 'Normally cp prints nothing. With -v it tells you each copy it made.',
  },
  {
    c: 'mv source destination',
    d: 'Move: the original disappears from its old place.',
    files: { 'notes.txt': f('Buy milk'), archive: { dir: true } },
    before: ['ls', 'ls archive'],
    cmd: 'mv notes.txt archive/',
    after: ['ls', 'ls archive'],
    note: 'notes.txt has left home and now lives only in archive/.',
  },
  {
    c: 'mv old-name new-name',
    d: 'Rename: just “move” it to a new name. Folders too, no -r needed.',
    files: { 'draft.txt': f('My essay'), 'notes.txt': f('Buy milk') },
    before: ['ls'],
    cmd: 'mv draft.txt final.txt',
    after: ['ls'],
    note: 'Same file, same content, new name.',
  },
  {
    c: 'mv -i source destination',
    d: 'Ask before replacing a file that’s already there (-i = interactive).',
    files: { 'report.txt': f('New report'), archive: { dir: true }, 'archive/report.txt': f('Old report') },
    before: ['ls archive', 'cat archive/report.txt'],
    cmd: 'mv -i report.txt archive/',
    after: ['cat archive/report.txt'],
    note: 'archive/ already has a report.txt, so mv asks first. Answer n and the old one is safe. cp -i works the same way.',
  },
  {
    c: 'mv -n source destination',
    d: 'Never replace a file that’s already there (-n = no-clobber).',
    files: { 'report.txt': f('New report'), archive: { dir: true }, 'archive/report.txt': f('Old report') },
    before: ['ls archive'],
    cmd: 'mv -n report.txt archive/',
    after: ['ls', 'cat archive/report.txt'],
    note: 'Nothing happens and nothing is asked: archive/report.txt already exists, so mv -n leaves both files alone. cp -n works the same way.',
  },
  {
    c: 'rm file',
    d: 'Delete a file. Several at once: rm a.log b.log',
    files: { 'notes.txt': f('Buy milk'), 'old.log': f('old') },
    before: ['ls'],
    cmd: 'rm old.log',
    after: ['ls'],
    note: 'old.log is gone for good. No Recycle Bin, no undo.',
  },
  {
    c: 'rm -r folder',
    d: 'Delete a folder with everything inside. Careful!',
    files: { 'notes.txt': f('Buy milk'), 'old-project': { dir: true }, 'old-project/app.js': f('x'), 'old-project/README.md': f('x') },
    before: ['ls', 'ls old-project'],
    cmd: 'rm -r old-project',
    after: ['ls'],
    note: 'The folder and both files inside it are deleted in one go.',
  },
  {
    c: 'rmdir folder',
    d: 'Delete a folder only if it’s empty. The safe choice.',
    files: { temp: { dir: true }, site: { dir: true }, 'site/index.html': f('x') },
    before: ['ls'],
    cmd: 'rmdir temp site',
    after: ['ls'],
    note: 'temp/ was empty, so it’s removed. site/ still has a file, so rmdir refuses and keeps it safe.',
  },
]

const sceneFs = (files) => ({ ...homeOnly(makeFs()), ...Object.fromEntries(Object.entries(files).map(([n, v]) => [at(n), v])) })
const words = (out) => out.flatMap((l) => l.t.split(/\s{2,}/)).filter(Boolean)

/** Run a scene with the pretend shell and return the transcript lines. */
function transcript(x, ran) {
  let st = { cwd: HOME, prev: HOME, fs: sceneFs(x.files) }
  const lines = []
  const seen = {}
  const exec = (cmd) => {
    const r = run(cmd, st)
    st = { ...st, cwd: r.cwd, fs: r.fs, prev: r.prev }
    return r.out
  }
  for (const c of x.before) {
    const out = exec(c)
    seen[c] = words(out)
    lines.push({ cmd: c, out })
  }
  lines.push({ cmd: x.cmd, main: true, pending: !ran })
  if (!ran) return lines
  lines.push({ out: exec(x.cmd), fromMain: true })
  for (const c of x.after) lines.push({ cmd: c, out: exec(c), old: seen[c] })
  return lines
}

function OutLine({ l, old }) {
  if (l.k === 'err') return <span className="l5-te-err">{l.t}</span>
  if (!old) return <span>{l.t}</span>
  // ls output: mark names that weren't there before.
  return l.t.split(/(\s{2,})/).map((w, i) => (w.trim() && !old.includes(w) ? <mark key={i}>{w}</mark> : <span key={i}>{w}</span>))
}

function TryEach() {
  const [on, setOn] = useState(0)
  const [ran, setRan] = useState(false)
  const x = syntax[on]
  const lines = transcript(x, ran)
  return (
    <div className="l5-te">
      <div className="l5-te-list" role="tablist" aria-label="Pick a command to run">
        {syntax.map((r, i) => (
          <button
            key={r.c}
            type="button"
            role="tab"
            aria-selected={on === i}
            className={`l5-te-row ${on === i ? 'is-on' : ''}`}
            onClick={() => {
              setOn(i)
              setRan(false)
            }}
          >
            <code>{r.c}</code>
            <span>{r.d}</span>
          </button>
        ))}
      </div>
      <div className="l5-te-side" role="tabpanel">
        <div className="l5-te-term">
          <p className="l5-te-bar">
            <span className="l5-dots" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            student@laptop: ~
          </p>
          <div className="l5-te-body" aria-live="polite">
            {lines.map((ln, i) => (
              <div key={i} className={ln.main ? 'l5-te-main' : ''}>
                {ln.cmd !== undefined && (
                  <p>
                    <Prompt /> {ln.cmd}
                    {ln.pending && <span className="l5-caret" />}
                  </p>
                )}
                {ln.out?.map((l, k) => (
                  <p key={k}>
                    <OutLine l={l} old={ln.old} />
                  </p>
                ))}
                {ln.out && !ln.out.length && ln.cmd?.startsWith('ls') && <p className="l5-te-dim"># empty folder: ls prints nothing</p>}
                {ln.fromMain && !ln.out.length && <p className="l5-te-dim"># no message means it worked</p>}
              </div>
            ))}
          </div>
        </div>
        <div className="l5-te-act">
          {ran ? (
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setRan(false)}>
              ↺ Run it again
            </button>
          ) : (
            <button type="button" className="btn btn-primary btn-sm" onClick={() => setRan(true)}>
              ▶ Run <code>{x.cmd}</code>
            </button>
          )}
        </div>
        <AnimatePresence>
          {ran && (
            <motion.p className="l5-te-note" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              {x.note}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

// One line per command: what it does, with a tiny before → after picture.
const whatEach = [
  ['cp', 'copy', 'Makes a second copy. The original stays.', '📄', '📄 📄'],
  ['mv', 'move', 'Moves a file to a new place, or gives it a new name.', '📄', '📁'],
  ['rm', 'remove', 'Deletes files for good (folders need -r).', '📄', '✖'],
  ['rmdir', 'remove directory', 'Deletes a folder, but only if it’s empty.', '📁', '✖'],
]

export default function FileOps() {
  return (
    <>
      <Section
        id="file-ops"
        eyebrow="Part 11 · Copy, move, rename, delete"
        title="cp, mv and rm"
        intro="Source first, destination last. That’s the whole pattern for cp and mv."
        tone="alt"
        steps={2}
      >
        <CmdSyntax
          rows={[
            ['cp index.html backup/', 'Copies a file into a folder. The original stays where it was.'],
            ['cp -r site backup', '-r copies a whole folder, with everything inside it.'],
            ['mv draft.html about.html', 'Moves a file, or renames it when you give a new name.'],
            ['rm old.log', 'Deletes a file for good. There is no Recycle Bin, so check first.'],
          ]}
        />
        <LiveTerminal part={11} />
        <div className="l5-what4">
          {whatEach.map(([c, word, d, from, to], i) => (
            <Reveal key={c} className="l5-what4-card" delay={i * 0.08}>
              <code className="l5-big">{c}</code>
              <small>= {word}</small>
              <span className="l5-what4-pic" aria-hidden="true">
                {from} <b>→</b> {to}
              </span>
              <p>{d}</p>
            </Reveal>
          ))}
        </div>
        <h3 className="sub">How to type them</h3>
        <p>Tap a command, then press Run. New names are highlighted.</p>
        <TryEach />
        <Step n={1}>
          <div className="l5-norm">
            <span className="l5-norm-icon" aria-hidden="true">
              ⚠
            </span>
            <div>
              <h3>Before you rm: there is no undo</h3>
              <ul>
                <li>No Recycle Bin, no Trash. Deleted means deleted.</li>
                <li>
                  Use <code>rm -i</code> to be asked before each file.
                </li>
                <li>
                  Check a wildcard with ls first: <code>ls *.log</code>, then <code>rm *.log</code>.
                </li>
                <li>
                  Never run <code>rm -rf</code> on <code>/</code> or <code>~</code>.
                </li>
              </ul>
            </div>
          </div>
        </Step>
        <Step n={2}>
          <h3 className="sub">One space can delete everything</h3>
          <SpaceTrap />
        </Step>
      </Section>
    </>
  )
}
