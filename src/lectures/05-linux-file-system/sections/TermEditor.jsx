import { useEffect, useReducer, useRef } from 'react'
import { nanoBottom, nanoKey, nanoOpen, vimKey, vimOpen } from './editorSim'

/*
 * nano or vim opened from a practice terminal (nano notes.txt / vim todo.txt).
 * onClose(saved): saved is the text written to the file, or null if it was never saved.
 */

const NANO_CLICK = { '^O': '^O', '^X': '^X', '^C': '^C', ' Y': 'Y', ' N': 'N' }

function NanoIn({ name, text, onClose }) {
  const [s, dispatch] = useReducer(nanoKey, text, nanoOpen)
  const box = useRef(null)
  const dirty = s.buf !== (s.saved ?? '')

  useEffect(() => box.current?.focus(), [])
  useEffect(() => {
    if (!s.open) onClose(s.saved)
  }, [s.open, s.saved, onClose])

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
  const prompt = s.stage === 'name' ? `File Name to Write: ${name}` : s.stage === 'ask' ? 'Save modified buffer?' : s.msg || null

  return (
    <div className="l5-te-editor">
      <div
        ref={box}
        className="l5-nano l5-nano-live"
        tabIndex={0}
        onKeyDown={onKeyDown}
        role="textbox"
        aria-label={`nano editing ${name}. Type, then Ctrl + O to save and Ctrl + X to exit.`}
      >
        <p className="l5-nano-top">
          <span>GNU nano 7.2</span>
          <span>{name}</span>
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
      <div className="l5-vim-pad" aria-label="On-screen keys">
        <button type="button" onClick={() => press(['^O'])}>
          Ctrl + O (save)
        </button>
        <button type="button" onClick={() => press(['Enter'])}>
          Enter
        </button>
        <button type="button" onClick={() => press(['^X'])}>
          Ctrl + X (exit)
        </button>
        <button type="button" onClick={() => press(['Y'])}>
          Y
        </button>
        <button type="button" onClick={() => press(['N'])}>
          N
        </button>
      </div>
    </div>
  )
}

function VimIn({ name, text, onClose }) {
  const [s, dispatch] = useReducer(vimKey, { name, text }, vimOpen)
  const box = useRef(null)

  useEffect(() => box.current?.focus(), [])
  useEffect(() => {
    if (s.mode === 'closed') onClose(s.saved)
  }, [s.mode, s.saved, onClose])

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

  return (
    <div className="l5-te-editor">
      <div
        ref={box}
        className={`l5-vim mode-${s.mode} ${s.shake ? `is-shake${s.shake % 2}` : ''}`}
        tabIndex={0}
        onKeyDown={onKeyDown}
        role="textbox"
        aria-label={`vim editing ${name}. i to type, Esc, then :wq to save and quit.`}
      >
        <div className="l5-vim-buf">
          {s.buf.split('\n').map((l, i, a) => (
            <p key={i}>
              {l}
              {i === a.length - 1 && s.mode === 'insert' && <span className="l5-caret" />}
            </p>
          ))}
          {s.mode !== 'insert' && !s.buf && <span className="l5-vim-block" />}
          {[0, 1, 2].map((n) => (
            <p key={'t' + n} className="l5-vim-tilde">
              ~
            </p>
          ))}
        </div>
        <p className="l5-vim-status">
          <span className={`l5-vim-mode l5m-${s.mode}`}>{s.mode === 'insert' ? 'INSERT' : s.mode === 'cmd' ? 'COMMAND' : 'NORMAL'}</span>
          <span>{s.mode === 'cmd' ? `:${s.cmd}` : s.msg}</span>
        </p>
      </div>
      <div className="l5-vim-pad" aria-label="On-screen keys">
        <button type="button" onClick={() => press(['i'])}>
          i (start typing)
        </button>
        <button type="button" onClick={() => press(['Escape'])}>
          Esc
        </button>
        <button type="button" onClick={() => press([':', 'w', 'q', 'Enter'])}>
          :wq ⏎ (save, quit)
        </button>
        <button type="button" onClick={() => press([':', 'q', '!', 'Enter'])}>
          :q! ⏎ (quit, no save)
        </button>
      </div>
    </div>
  )
}

export default function TermEditor({ kind, name, text, onClose }) {
  return kind === 'nano' ? <NanoIn name={name} text={text} onClose={onClose} /> : <VimIn name={name} text={text} onClose={onClose} />
}
