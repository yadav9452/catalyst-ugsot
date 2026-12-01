import { useReducer, useRef } from 'react'
import { Callout, OsKeys, Reveal, Section, Step } from '../../../design-system'
import { editorKeys } from '../../../course/shortcuts'
import { nano0, nanoBottom, nanoKey, vim0, vimKey } from './editorSim'
import { Cmd } from './TermWin'
import { LiveTerminal } from './InTerminal'
import CmdSyntax from './CmdSyntax'

/* ---------- nano: type, save, exit (messages as in GNU nano 7.2 on Ubuntu 24.04) ---------- */

const nanoGoals = [
  ['typed', 'Type a line of text'],
  ['save', 'Ctrl + O to save (“Write Out”)'],
  ['enter', 'Enter to keep the name notes.txt'],
  ['exit', 'Ctrl + X to exit'],
]

const NANO_CLICK = { '^O': '^O', '^X': '^X', '^C': '^C', ' Y': 'Y', ' N': 'N' }

function Nano() {
  const [s, dispatch] = useReducer(nanoKey, nano0)
  const box = useRef(null)
  const dirty = s.buf !== (s.saved ?? '')

  function onKeyDown(e) {
    if (e.ctrlKey && ['o', 'x', 'c'].includes(e.key.toLowerCase())) {
      e.preventDefault()
      e.stopPropagation()
      dispatch('^' + e.key.toUpperCase())
      return
    }
    if (e.metaKey || e.ctrlKey || e.altKey || e.key === 'Tab') return
    if (['Enter', 'Backspace'].includes(e.key) || e.key.length === 1) {
      e.preventDefault()
      e.stopPropagation()
      dispatch(e.key)
    }
  }
  const press = (keys) => {
    keys.forEach(dispatch)
    box.current?.focus()
  }
  const prompt = s.stage === 'name' ? 'File Name to Write: notes.txt' : s.stage === 'ask' ? 'Save modified buffer?' : s.msg ? s.msg : null

  return (
    <div className="l5-ed">
      <div>
        {!s.open ? (
          <div className="l5-nano l5-nano-done">
            <Cmd>nano notes.txt</Cmd>
            <Cmd>cat notes.txt</Cmd>
            {s.saved !== null ? (
              s.saved.split('\n').map((l, i) => <p key={i}>{l || ' '}</p>)
            ) : (
              <p className="l5k-err">cat: notes.txt: No such file or directory</p>
            )}
            <p className="l5k-dim">{s.saved !== null ? 'Saved and closed. ✓' : 'You left without saving, so no file was made.'}</p>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => press(['reopen'])}>
              Open nano again
            </button>
          </div>
        ) : (
          <div
            ref={box}
            className="l5-nano l5-nano-live"
            tabIndex={0}
            onKeyDown={onKeyDown}
            role="textbox"
            aria-label="nano trainer. Click here, then type. Ctrl + O saves, Ctrl + X exits."
          >
            <p className="l5-nano-top">
              <span>GNU nano 7.2</span>
              <span>notes.txt</span>
              <span>{dirty ? 'Modified' : ' '}</span>
            </p>
            <div className="l5-nano-body">
              {s.buf.split('\n').map((l, i, arr) => (
                <p key={i}>
                  {l}
                  {i === arr.length - 1 && s.stage === 'edit' && <span className="l5-caret" />}
                </p>
              ))}
            </div>
            <p className={`l5-nano-msg ${prompt ? 'on' : ''} ${s.stage !== 'edit' ? 'is-prompt' : ''}`}>{prompt ?? ' '}</p>
            <div className="l5-nano-keys">
              {nanoBottom[s.stage].map(([k, label]) =>
                NANO_CLICK[k] ? (
                  <button key={k} type="button" onClick={() => press([NANO_CLICK[k]])}>
                    <b>{k}</b> {label}
                  </button>
                ) : (
                  <span key={k}>
                    <b>{k}</b> {label}
                  </span>
                ),
              )}
            </div>
          </div>
        )}
        <div className="l5-vim-pad" aria-label="On-screen keys">
          <button type="button" onClick={() => press('Buy milk'.split(''))}>
            type “Buy milk”
          </button>
          <button type="button" onClick={() => press(['^O'])}>
            Ctrl + O
          </button>
          <button type="button" onClick={() => press(['Enter'])}>
            Enter
          </button>
          <button type="button" onClick={() => press(['^X'])}>
            Ctrl + X
          </button>
          <button type="button" onClick={() => press(['Y'])}>
            Y
          </button>
          <button type="button" onClick={() => press(['N'])}>
            N
          </button>
          <button type="button" className="l5-pad-reset" onClick={() => dispatch('reset')}>
            ↺ Reset
          </button>
        </div>
      </div>
      <div className="l5-ed-side">
        <p className="l5-muted">Click the dark box and use your keyboard (or the buttons).</p>
        <ol className="l5-ed-steps">
          {nanoGoals.map(([g, t]) => (
            <li key={g} className={s.done.includes(g) ? 'is-done' : ''}>
              {t}
            </li>
          ))}
        </ol>
        <p className="l5-muted">
          ^ means Ctrl. On a Mac press Control, not Cmd. Try Ctrl + X before saving: nano asks “Save modified buffer?” (Y = yes, N = no). nano always lists its
          keys at the bottom, so you never get stuck. (On newer Macs, nano opens its twin, pico: same keys.)
        </p>
      </div>
    </div>
  )
}

/* ---------- vim: modes trainer ---------- */

const vimGoals = [
  ['insert', 'Press i to enter INSERT mode'],
  ['typed', 'Type some text'],
  ['esc', 'Press Esc to go back to NORMAL mode'],
  ['saved', 'Type :wq and Enter to save and quit'],
]

function Vim() {
  const [s, dispatch] = useReducer(vimKey, vim0)
  const { mode, buf, cmd, msg, saved, done, shake } = s
  const box = useRef(null)

  function onKeyDown(e) {
    if (e.metaKey || e.ctrlKey || e.altKey || e.key === 'Tab') return
    if (['Escape', 'Enter', 'Backspace'].includes(e.key) || e.key.length === 1) {
      e.preventDefault()
      e.stopPropagation()
      dispatch(e.key)
    }
  }
  const press = (keys) => {
    keys.forEach(dispatch)
    box.current?.focus()
  }
  const reopen = () => dispatch('reopen')

  return (
    <div className="l5-ed">
      <div>
        {mode === 'closed' ? (
          <div className="l5-vim l5-vim-closed">
            <Cmd>vim text.txt</Cmd>
            <p className="l5k-dim">{msg}</p>
            <Cmd>cat text.txt</Cmd>
            {saved !== null ? saved.split('\n').map((l, i) => <p key={i}>{l || ' '}</p>) : <p className="l5k-err">cat: text.txt: No such file or directory</p>}
            <button type="button" className="btn btn-ghost btn-sm" onClick={reopen}>
              Open vim again
            </button>
          </div>
        ) : (
          <div
            ref={box}
            className={`l5-vim mode-${mode} ${shake ? `is-shake${shake % 2}` : ''}`}
            tabIndex={0}
            onKeyDown={onKeyDown}
            role="textbox"
            aria-label="vim trainer. Click here, then use the keyboard: i, Esc, :wq"
          >
            <div className="l5-vim-buf">
              {buf.split('\n').map((l, i, a) => (
                <p key={i}>
                  {l}
                  {i === a.length - 1 && mode === 'insert' && <span className="l5-caret" />}
                </p>
              ))}
              {mode !== 'insert' && !buf && <span className="l5-vim-block" />}
              {[0, 1, 2, 3].map((n) => (
                <p key={'t' + n} className="l5-vim-tilde">
                  ~
                </p>
              ))}
            </div>
            <p className="l5-vim-status">
              <span className={`l5-vim-mode l5m-${mode}`}>{mode === 'insert' ? 'INSERT' : mode === 'cmd' ? 'COMMAND' : 'NORMAL'}</span>
              <span>{mode === 'cmd' ? `:${cmd}` : msg}</span>
            </p>
          </div>
        )}
        <div className="l5-vim-pad" aria-label="On-screen keys">
          <button type="button" onClick={() => press(['i'])}>
            i
          </button>
          <button type="button" onClick={() => press('Hello Linux'.split(''))}>
            type “Hello Linux”
          </button>
          <button type="button" onClick={() => press(['Escape'])}>
            Esc
          </button>
          <button type="button" onClick={() => press([':', 'w', 'q', 'Enter'])}>
            :wq ⏎
          </button>
          <button type="button" onClick={() => press([':', 'q', '!', 'Enter'])}>
            :q! ⏎
          </button>
          <button type="button" className="l5-pad-reset" onClick={() => dispatch('reset')}>
            ↺ Reset
          </button>
        </div>
      </div>
      <div className="l5-ed-side">
        <p className="l5-muted">Click the black box and use your keyboard (or the buttons).</p>
        <ol className="l5-ed-steps">
          {vimGoals.map(([g, t]) => (
            <li key={g} className={done.includes(g) ? 'is-done' : ''}>
              {t}
            </li>
          ))}
        </ol>
        <div className="l5-vim-modes">
          <p>
            <span className="l5-vim-mode l5m-normal">NORMAL</span> keys are commands
          </p>
          <p>
            <span className="l5-vim-mode l5m-insert">INSERT</span> keys type text
          </p>
          <p>
            <span className="l5-vim-mode l5m-cmd">:</span> commands like :wq and :q!
          </p>
        </div>
      </div>
    </div>
  )
}

export default function Editors() {
  return (
    <>
      <Section
        id="editors"
        eyebrow="Part 9 · Editing files"
        title="nano first, then vim"
        intro="For more than one line, open a real editor inside the terminal. nano is the friendliest; vim is on every server, so it’s worth knowing the basics."
        steps={1}
      >
        <CmdSyntax
          rows={[
            ['nano notes.txt', 'Opens notes.txt in nano, inside the terminal. If the file doesn’t exist yet, nano creates it when you save.'],
            ['vim notes.txt', 'Opens the same file in vim. Same rule: a new file is created when you save.'],
            ['nano site/config.txt', 'The file name can be a path, so you can edit a file inside a folder without going there first.'],
          ]}
        />
        <LiveTerminal part={9} />
        <h3 className="sub">
          nano: <code>nano notes.txt</code>
        </h3>
        <Reveal>
          <Nano />
        </Reveal>
        <Step n={1}>
          <h3 className="sub">
            vim: <code>vim text.txt</code>
          </h3>
          <Vim />
          <Callout label="Stuck in vim?">Press Esc, then type :q! and Enter. You leave without saving. Every developer has needed this at least once.</Callout>
        </Step>
      </Section>
      <Section id="editors-try" eyebrow="Part 9 · Editor keys" title="Editor keys on Windows and Mac" tone="alt">
        <OsKeys rows={editorKeys} />
        <Callout label="On your laptop">nano and vim are already installed in Ubuntu on WSL and on every Mac.</Callout>
      </Section>
    </>
  )
}
