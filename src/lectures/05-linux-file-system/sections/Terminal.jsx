import { motion } from 'framer-motion'
import { useCallback, useEffect, useRef, useState } from 'react'
import { complete, HOME, makeFs, now, run, shortPath } from './fsSim'
import TermEditor from './TermEditor'
import { Prompt } from './TermWin'

const fresh = (welcome, setup) => ({
  cwd: HOME,
  prev: HOME,
  fs: setup ? setup(makeFs()) : makeFs(),
  lines: welcome.map((t) => ({ t, k: 'dim' })),
  history: [],
  events: [],
  saves: [],
  editor: null,
  catIn: null,
})

/*
 * Run every question's test cases after each command.
 * A test is [label, (state) => boolean]; its status is live, so breaking something later shows ✗ again.
 * A question is ticked once all its tests pass at the same time, and stays ticked.
 */
const tickWith = (tasks, next, prev) => {
  const passed = tasks.map((t) => (t.tests ? t.tests.map(([, f]) => !!f(next)) : null))
  const ticked = tasks.map((t, i) => prev.ticked?.[i] || (t.tests ? passed[i].every(Boolean) : !!t.done(next)))
  return { ...next, passed, ticked }
}

/**
 * The test cases of one question, with their live status.
 * started: the student has begun THIS question (one of its tests passed). Until then every test stays grey,
 * so commands typed for another question never turn this one red.
 */
function Tests({ tests, passed, started }) {
  const ran = started
  const n = passed ? passed.filter(Boolean).length : 0
  return (
    <div className="l5-tests" aria-live="polite">
      <p className="l5-tests-head">
        <span>Tests</span>
        <strong className={!ran ? '' : n === tests.length ? 'is-pass' : 'is-fail'}>
          {ran ? `${n} / ${tests.length} passed` : 'not run yet'}
        </strong>
      </p>
      <ul>
        {tests.map(([label], j) => {
          const state = !ran ? 'wait' : passed?.[j] ? 'pass' : 'fail'
          return (
            <li key={label} className={`is-${state}`}>
              <span className="l5-test-icon" aria-hidden="true">
                {state === 'pass' ? '✓' : state === 'fail' ? '✗' : '○'}
              </span>
              <span>{label}</span>
              <span className="l5-sr">{state === 'pass' ? 'passed' : state === 'fail' ? 'failed' : 'not run'}</span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

/** One output line. ls lines come in parts so folder names can be blue, like on Ubuntu. */
function Line({ l }) {
  if (l.k === 'cmd')
    return (
      <p className="l5k-cmd">
        <Prompt cwd={l.cwd} /> {l.t}
      </p>
    )
  return (
    <p className={`l5k-${l.k}`}>
      {l.parts
        ? l.parts.map((x, i) =>
            x.dir ? (
              <span key={i} className="l5k-dir">
                {x.t}
              </span>
            ) : (
              <span key={i}>{x.t}</span>
            ),
          )
        : l.t || ' '}
    </p>
  )
}

/**
 * A practice terminal (pretend Ubuntu).
 * quick: [[command, what it does], …] buttons that type and run a command (for teaching without a real terminal).
 * tasks: [{ label, hint, done: (state) => boolean }] a checklist that ticks itself.
 * setup: (fs) => fs to add starting files. win: message when every task is done.
 * state.events: every command run so far, as { line, cmd, flags, args, cwdBefore, cwdAfter, ok }.
 */
export default function Terminal({
  tasks = [],
  quick = [],
  welcome = ['Type help to see the commands. Tab completes names, ↑ repeats.'],
  title = 'student@laptop: ~',
  label,
  setup,
  win = '🎉 All done!',
  number = 1,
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

  function exec(line) {
    setSt((cur) => {
      const r = run(line, { ...cur })
      const words = line.trim().split(/\s+/)
      const ev = {
        line: line.trim(),
        cmd: words[0] ?? '',
        flags: words
          .filter((w) => /^-[a-zA-Z]+$/.test(w))
          .join('')
          .replace(/-/g, ''),
        args: words.slice(1).filter((w) => !/^-[a-zA-Z]+$/.test(w)),
        cwdBefore: cur.cwd,
        cwdAfter: r.cwd,
        ok: !r.out.some((x) => x.k === 'err'),
      }
      const echo = { t: line, cwd: shortPath(cur.cwd), k: 'cmd' }
      const next = {
        ...cur,
        cwd: r.cwd,
        prev: r.prev ?? cur.prev,
        fs: r.fs,
        editor: r.editor ?? null,
        catIn: r.catInput ? { ...r.catInput, lines: [] } : null,
        lines: r.clear ? [] : [...cur.lines, echo, ...r.out].slice(-200),
        history: line.trim() ? [...cur.history, line] : cur.history,
        events: line.trim() ? [...cur.events, ev] : cur.events,
      }
      return tickWith(tasks, next, cur)
    })
  }

  // The editor closed: write the saved text back into the file.
  const closeEditor = useCallback(
    (saved) => {
      setSt((cur) => {
        if (!cur.editor) return cur
        const { path, text, kind } = cur.editor
        const fs = saved !== null && saved !== text ? { ...cur.fs, [path]: { text: saved, ...now() } } : cur.fs
        // changed: the file on disk is different now (vim's :q! or nano's N leave it as it was).
        const saves = [...cur.saves, { kind, path, changed: saved !== null && saved !== text }]
        return tickWith(tasks, { ...cur, fs, saves, editor: null }, cur)
      })
      setTimeout(() => field.current?.focus(), 0)
    },
    [tasks],
  )

  // cat > file: each Enter adds a line; Ctrl + D writes the file and brings the prompt back.
  function catLine(line) {
    setSt((cur) => ({ ...cur, catIn: { ...cur.catIn, lines: [...cur.catIn.lines, line] }, lines: [...cur.lines, { t: line, k: 'typed' }] }))
  }
  function catDone() {
    setSt((cur) => {
      if (!cur.catIn) return cur
      const { path, append, lines } = cur.catIn
      const typed = input ? [...lines, input] : lines
      const old = cur.fs[path]?.text
      const text = append && old ? old + '\n' + typed.join('\n') : typed.join('\n')
      const next = { ...cur, catIn: null, fs: { ...cur.fs, [path]: { text, ...now() } }, lines: [...cur.lines, ...(input ? [{ t: input, k: 'typed' }] : []), { t: '^D', k: 'dim' }] }
      return tickWith(tasks, next, cur)
    })
    setInput('')
    setTimeout(() => field.current?.focus(), 0)
  }

  function submit(e) {
    e.preventDefault()
    if (st.catIn) {
      catLine(input)
      setInput('')
      return
    }
    exec(input)
    setInput('')
    setHist(-1)
  }

  function onKey(e) {
    if (st.catIn && e.ctrlKey && e.key.toLowerCase() === 'd') {
      e.preventDefault()
      catDone()
      return
    }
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

  const done = tasks.map((_, i) => !!st.ticked?.[i])
  const count = done.filter(Boolean).length

  return (
    <div className={`l5-term ${tasks.length ? 'has-tasks' : ''} ${tasks.length === 1 ? 'is-one' : ''} ${quick.length ? 'has-quick' : ''}`}>
      {quick.length > 0 && (
        <div className="l5-quick" role="group" aria-label="Click a command to type and run it">
          {quick.map(([c, say], i) => (
            <button key={i} type="button" className="l5-quick-btn" onClick={() => exec(c)} disabled={!!st.editor || !!st.catIn}>
              <code>{c}</code>
              <small>{say}</small>
            </button>
          ))}
        </div>
      )}
      <div className="l5-tty" onClick={() => !st.editor && field.current?.focus()}>
        <div className="l5-tty-bar">
          <span className="l5-dots" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <span>{title.replace('~', shortPath(st.cwd))}</span>
          <button
            type="button"
            className="l5-tty-reset"
            onClick={(e) => {
              e.stopPropagation()
              setSt(fresh(welcome, setup))
              setShown([])
            }}
          >
            ↺ Reset
          </button>
        </div>
        {st.editor ? (
          <TermEditor key={st.events.length} kind={st.editor.kind} name={st.editor.name} text={st.editor.text} onClose={closeEditor} />
        ) : (
          <div className="l5-tty-body" ref={body} aria-live="polite">
            {st.lines.map((l, i) => (
              <Line key={i} l={l} />
            ))}
            <form className="l5-tty-input" onSubmit={submit}>
              {!st.catIn && <Prompt cwd={shortPath(st.cwd)} />}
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
              {st.catIn && (
                <button type="button" className="l5-tty-reset l5-ctrl-d" onClick={catDone}>
                  Ctrl + D (finish)
                </button>
              )}
            </form>
          </div>
        )}
      </div>
      {tasks.length > 0 && (
        <div className="l5-tasks">
          {tasks.length > 1 && (
            <p className="l5-tasks-head">
              <strong>
                {count} / {tasks.length}
              </strong>{' '}
              done
              <span className="l5-tasks-bar">
                <motion.i animate={{ width: `${(count / tasks.length) * 100}%` }} />
              </span>
            </p>
          )}
          <ol>
            {tasks.map((t, i) => (
              <li key={t.title ?? t.label} className={done[i] ? 'is-done' : ''}>
                <span className="l5-tick" aria-hidden="true">
                  {done[i] ? '✓' : number + i}
                </span>
                <div className="l5-q">
                  {t.title && (
                    <p className="l5-q-title">
                      Question {number + i} · {t.title}
                      {done[i] && <span className="l5-q-solved">✓ Solved</span>}
                    </p>
                  )}
                  <p className="l5-q-text">{t.label}</p>
                  {t.pre && <pre className="l5-q-pre">{t.pre}</pre>}
                  {t.steps && (
                    <ol className="l5-q-steps">
                      {t.steps.map((x) => (
                        <li key={x}>{x}</li>
                      ))}
                    </ol>
                  )}
                  {t.see && (
                    <p className="l5-q-see">
                      <strong>You should see:</strong> {t.see}
                    </p>
                  )}
                  {t.tests && <Tests tests={t.tests} passed={st.passed?.[i]} started={done[i] || !!st.passed?.[i]?.some(Boolean)} />}
                  {t.hint && (
                    <>
                      <p className="l5-q-hint">
                        <button
                          type="button"
                          className="l5-hint-btn"
                          aria-expanded={shown.includes(i)}
                          onClick={() => setShown((s) => (s.includes(i) ? s.filter((x) => x !== i) : [...s, i]))}
                        >
                          {shown.includes(i) ? 'Hide the answer' : Array.isArray(t.hint) ? 'Show the answer step by step' : 'Show a hint'}
                        </button>
                      </p>
                      {shown.includes(i) &&
                        (Array.isArray(t.hint) ? (
                          <div className="l5-q-answer">
                            <p className="l5-q-answer-head">The answer, step by step</p>
                            <ol>
                              {t.hint.map(([c, why], k) => (
                                <li key={k}>
                                  <code>{c}</code>
                                  <span>{why}</span>
                                </li>
                              ))}
                            </ol>
                          </div>
                        ) : (
                          <p className="l5-q-hint">
                            <code className="l5-hint">{t.hint}</code>
                          </p>
                        ))}
                    </>
                  )}
                </div>
              </li>
            ))}
          </ol>
          {win && count === tasks.length && (
            <motion.p className="l5-tasks-win" initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
              {win}
            </motion.p>
          )}
        </div>
      )}
    </div>
  )
}
