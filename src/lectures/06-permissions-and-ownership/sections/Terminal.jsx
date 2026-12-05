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

/*
 * After each command, run every question's tests.
 * A test is [label, (state) => boolean]. Its status is live, so undoing something shows ✗ again.
 * A question ticks once all its tests pass at the same time, and stays ticked.
 * Old-style tasks ({ label, hint, done }) tick on done(state).
 */
const tickWith = (tasks, next, prev) => {
  const passed = tasks.map((t) => (t.tests ? t.tests.map(([, f]) => !!f(next)) : null))
  const ticked = tasks.map((t, i) => prev.ticked?.[i] || (t.tests ? passed[i].every(Boolean) : !!t.done(next)))
  return { ...next, passed, ticked }
}

/** The test cases of one question. They stay grey until the student starts THIS question (one test passes). */
function Tests({ tests, passed, started }) {
  const n = passed ? passed.filter(Boolean).length : 0
  return (
    <div className="l6-tests" aria-live="polite">
      <p className="l6-tests-head">
        <span>Tests</span>
        <strong className={!started ? '' : n === tests.length ? 'is-pass' : 'is-fail'}>{started ? `${n} / ${tests.length} passed` : 'not run yet'}</strong>
      </p>
      <ul>
        {tests.map(([label], j) => {
          const state = !started ? 'wait' : passed?.[j] ? 'pass' : 'fail'
          return (
            <li key={label} className={`is-${state}`}>
              <span className="l6-test-icon" aria-hidden="true">
                {state === 'pass' ? '✓' : state === 'fail' ? '✗' : '○'}
              </span>
              <span>{label}</span>
              <span className="l6-sr">{state === 'pass' ? 'passed' : state === 'fail' ? 'failed' : 'not run'}</span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

/** A practice question: title, use case, steps, tests and a step-by-step answer behind a button. */
function Question({ t, i, number, done, passed, open, onToggle }) {
  return (
    <div className="l6-q">
      <p className="l6-q-title">
        Question {number + i} · {t.title}
        {/* always rendered (hidden until solved) so the title never re-wraps */}
        <span className={`l6-q-solved ${done ? '' : 'is-hidden'}`} aria-hidden={!done}>
          ✓ Solved
        </span>
      </p>
      <p className="l6-q-text">{t.label}</p>
      {t.steps && (
        <ol className="l6-q-steps">
          {t.steps.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ol>
      )}
      {t.see && (
        <p className="l6-q-see">
          <strong>You should see:</strong> {t.see}
        </p>
      )}
      <Tests tests={t.tests} passed={passed} started={done || !!passed?.some(Boolean)} />
      {t.hint && (
        <p className="l6-q-hint">
          <button type="button" className="l6-hint-btn" aria-expanded={open} onClick={onToggle}>
            {open ? 'Hide the answer' : 'Show the answer step by step'}
          </button>
        </p>
      )}
      {t.hint && open && (
        <div className="l6-q-answer">
          <p className="l6-q-answer-head">The answer, step by step</p>
          <ol>
            {t.hint.map(([c, why], k) => (
              <li key={k}>
                <code>{c}</code>
                <span>{why}</span>
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  )
}

/**
 * A practice terminal (pretend Ubuntu).
 * quick: [[command, what it does], …] buttons that type and run a command, so the instructor can teach without a real terminal.
 * tasks: questions { title, label, steps, see, hint: [[command, why]…], tests: [[label, (state) => boolean]…] }
 *   or old-style checklist items { label, hint, done: (state) => boolean }.
 * state has fs, users, groups, user, sgroups, cwd, umask and events: every command run so far,
 *   as { line, user, cwd, ok } (user = who ran it, cwd = where).
 * setup(state): change the starting machine (add files, users, groups…).
 */
export default function Terminal({
  tasks = [],
  quick = [],
  welcome = ['Type help to see the commands. Tab completes names, ↑ repeats.'],
  setup,
  label,
  win = '🎉 All done!',
  number = 1,
}) {
  const [st, setSt] = useState(() => fresh(welcome, setup))
  const [input, setInput] = useState('')
  const [hist, setHist] = useState(-1)
  const [shown, setShown] = useState([])
  const body = useRef(null)
  const field = useRef(null)
  const questions = tasks.length > 0 && tasks.every((t) => t.tests)

  useEffect(() => {
    if (body.current) body.current.scrollTop = body.current.scrollHeight
  }, [st.lines])

  function exec(line) {
    setSt((cur) => {
      const r = run(line, cur)
      const echo = { k: 'cmd', p: promptParts(cur), t: line }
      const ev = { line: line.trim(), user: cur.user, cwd: cur.cwd, ok: !r.out.some((x) => x.k === 'err') }
      const next = {
        ...r.state,
        lines: r.clear ? [] : [...cur.lines, echo, ...r.out].slice(-200),
        history: line.trim() ? [...cur.history, line] : cur.history,
        events: line.trim() ? [...cur.events, ev] : cur.events,
      }
      return tickWith(tasks, next, cur)
    })
  }

  function submit(e) {
    e.preventDefault()
    exec(input)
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
  const toggle = (i) => setShown((s) => (s.includes(i) ? s.filter((x) => x !== i) : [...s, i]))

  return (
    <div className={`l6-term ${tasks.length ? 'has-tasks' : ''} ${questions && tasks.length === 1 ? 'is-one' : ''}`}>
      {quick.length > 0 && (
        <div className="l6-quick" role="group" aria-label="Click a command to type and run it">
          {quick.map(([c, say], i) => (
            <button key={i} type="button" className="l6-quick-btn" onClick={() => exec(c)}>
              <code>{c}</code>
              <small>{say}</small>
            </button>
          ))}
        </div>
      )}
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
      {questions && (
        <div className="l6-tasks l6-qs">
          <ol>
            {tasks.map((t, i) => (
              <li key={t.title} className={done[i] ? 'is-done' : ''}>
                <Question t={t} i={i} number={number} done={done[i]} passed={st.passed?.[i]} open={shown.includes(i)} onToggle={() => toggle(i)} />
              </li>
            ))}
          </ol>
        </div>
      )}
      {tasks.length > 0 && !questions && (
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
