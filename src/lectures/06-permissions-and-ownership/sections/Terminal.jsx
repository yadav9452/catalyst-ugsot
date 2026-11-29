import { motion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { complete, makeState, promptParts, run } from './permSim'

const fresh = (welcome, setup) => ({
  ...makeState(setup),
  lines: welcome.map((t) => ({ t, k: 'dim' })),
  history: [],
  events: [],
})

/** The coloured Ubuntu prompt for an echoed command line. */
function EchoPrompt({ p }) {
  return (
    <span className="l6-tw-prompt">
      <span className="u">{p.user}</span>:<span className="d">{p.dir}</span>
      {p.sign}
    </span>
  )
}

/**
 * A practice terminal (pretend Ubuntu) with a checklist that ticks itself.
 * tasks: [{ label, hint, done: (state) => boolean }]. state has fs, users, groups, user, sgroups, cwd, umask
 *   and events: every command run so far, as { line, user, ok } (user = who ran it).
 * setup(state): change the starting machine (add files, users, groups…).
 */
export default function Terminal({
  tasks = [],
  welcome = ['Type help to see the commands. Tab completes names, ↑ repeats.'],
  setup,
  label,
  win = '🎉 All done!',
}) {
  const [st, setSt] = useState(() => fresh(welcome, setup))
  const [input, setInput] = useState('')
  const [hist, setHist] = useState(-1)
  const [shown, setShown] = useState([])
  const body = useRef(null)
  const field = useRef(null)

  useEffect(() => {
    if (body.current) body.current.scrollTop = body.current.scrollHeight
  }, [st.lines])

  function submit(e) {
    e.preventDefault()
    const line = input
    const r = run(line, st)
    const echo = { k: 'cmd', p: promptParts(st), t: line }
    const ev = { line: line.trim(), user: st.user, ok: !r.out.some((x) => x.k === 'err') }
    const next = {
      ...r.state,
      lines: r.clear ? [] : [...st.lines, echo, ...r.out].slice(-200),
      history: line.trim() ? [...st.history, line] : st.history,
      events: line.trim() ? [...st.events, ev] : st.events,
    }
    // Ticks stay ticked, even if a later step changes things again.
    next.ticked = tasks.map((t, i) => st.ticked?.[i] || !!t.done(next))
    setSt(next)
    setInput('')
    setHist(-1)
  }

  function onKey(e) {
    if (e.key === 'Tab') {
      e.preventDefault()
      setInput((v) => complete(v, st))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      const n = hist < 0 ? st.history.length - 1 : Math.max(hist - 1, 0)
      if (st.history[n] !== undefined) {
        setHist(n)
        setInput(st.history[n])
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      const n = hist + 1
      if (hist >= 0 && n < st.history.length) {
        setHist(n)
        setInput(st.history[n])
      } else {
        setHist(-1)
        setInput('')
      }
    } else if (e.key === 'l' && e.ctrlKey) {
      e.preventDefault()
      setSt((s) => ({ ...s, lines: [] }))
    }
  }

  const p = promptParts(st)
  const done = tasks.map((_, i) => !!st.ticked?.[i])
  const count = done.filter(Boolean).length

  return (
    <div className={`l6-term ${tasks.length ? 'has-tasks' : ''}`}>
      <div className="l6-tty" onClick={() => field.current?.focus()}>
        <div className="l6-tty-bar">
          <span className="l6-dots" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <span>
            {p.user}: {p.dir}
          </span>
          <button
            type="button"
            className="l6-tty-reset"
            onClick={(e) => {
              e.stopPropagation()
              setSt(fresh(welcome, setup))
              setShown([])
            }}
          >
            ↺ Reset
          </button>
        </div>
        <div className="l6-tty-body" ref={body} aria-live="polite">
          {st.lines.map((l, i) =>
            l.k === 'cmd' ? (
              <p key={i} className="l6k-cmd">
                <EchoPrompt p={l.p} /> {l.t}
              </p>
            ) : (
              <p key={i} className={`l6k-${l.k}`}>
                {l.t || ' '}
              </p>
            ),
          )}
          <form className="l6-tty-input" onSubmit={submit}>
            <EchoPrompt p={p} />
            <input
              ref={field}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={onKey}
              aria-label={label ?? 'Type a command'}
              autoComplete="off"
              autoCapitalize="off"
              autoCorrect="off"
              spellCheck="false"
            />
          </form>
        </div>
      </div>
      {tasks.length > 0 && (
        <div className="l6-tasks">
          <p className="l6-tasks-head">
            <strong>
              {count} / {tasks.length}
            </strong>{' '}
            done
            <span className="l6-tasks-bar">
              <motion.i animate={{ width: `${(count / tasks.length) * 100}%` }} />
            </span>
          </p>
          <ol>
            {tasks.map((t, i) => (
              <li key={t.label} className={done[i] ? 'is-done' : ''}>
                <span className="l6-tick" aria-hidden="true">
                  {done[i] ? '✓' : i + 1}
                </span>
                <span>
                  {t.label}
                  {t.hint && !done[i] && (
                    <>
                      {' '}
                      {shown.includes(i) ? (
                        <code className="l6-hint">{t.hint}</code>
                      ) : (
                        <button type="button" className="l6-hint-btn" onClick={() => setShown((s) => [...s, i])}>
                          hint
                        </button>
                      )}
                    </>
                  )}
                </span>
              </li>
            ))}
          </ol>
          {count === tasks.length && (
            <motion.p className="l6-tasks-win" initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
              {win}
            </motion.p>
          )}
        </div>
      )}
    </div>
  )
}
