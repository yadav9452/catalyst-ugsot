import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { highlight } from './highlightHtml'
import { suggest } from './htmlHints'

/*
 * The HTML editor used in every HTML/CSS lecture (the HTML twin of the Linux lectures' practice terminal).
 * Left: a code editor (line numbers, colours, Tab indents, tags close themselves, Enter keeps the indent,
 *       and VS Code–style suggestions for tags, attributes, closing tags and the “!” boilerplate: see htmlHints.js).
 * Right: the page as a browser shows it, live. The tab shows <title>, or the file name if there is none.
 *
 * Props
 *   initial   starting code
 *   file      name on the editor tab (default index.html)
 *   examples  [[label, code, what it shows]…] buttons that load an example into the editor (like the terminal's quick-run buttons)
 *   question  { title, label, steps, see, answer (full code), hint: [[code, why]…] (the why notes show under the answer),
 *               tests: [[label, (doc, src) => boolean]…] }
 *             doc = the parsed page (DOM Document), src = the raw text. Tests run when “Check solution” is pressed,
 *             and go grey again as soon as the code changes.
 *   number    question number shown in the card
 * The preview runs no scripts (sandbox), so student code can't run JavaScript.
 */

const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr'])

/**
 * Insert text at the caret through the browser, so Ctrl/Cmd+Z still undoes it, then put the caret at `caret`
 * (default: after the text). Falls back to setting the value if the browser refuses.
 */
function insert(ta, text, set, caret) {
  const at = ta.selectionStart
  const to = at + (caret ?? text.length)
  ta.focus()
  if (document.execCommand?.('insertText', false, text)) {
    ta.setSelectionRange(to, to)
    return
  }
  const { selectionEnd: b, value } = ta
  set(value.slice(0, at) + text + value.slice(b))
  requestAnimationFrame(() => ta.setSelectionRange(to, to))
}

let charW = 0
/** Where the caret is, in pixels inside the text area (no wrapping, fixed-width font), so the suggestion list sits under it. */
function caretBox(ta) {
  const cs = getComputedStyle(ta)
  if (!charW) {
    const ctx = document.createElement('canvas').getContext('2d')
    ctx.font = `${cs.fontSize} ${cs.fontFamily}`
    charW = ctx.measureText('M'.repeat(20)).width / 20
  }
  const lh = parseFloat(cs.lineHeight)
  const before = ta.value.slice(0, ta.selectionStart).split('\n')
  const x = parseFloat(cs.paddingLeft) + before.at(-1).length * charW - ta.scrollLeft
  const top = parseFloat(cs.paddingTop) + (before.length - 1) * lh - ta.scrollTop
  // Open on the side of the caret with more room, and never taller than that room (the editor's edge would cut it off).
  const below = ta.clientHeight - top - lh - 6
  const down = below >= 150 || below >= top
  const pos = down ? { top: top + lh } : { bottom: ta.clientHeight - top }
  return { left: Math.max(4, Math.min(x, ta.clientWidth - 260)), maxHeight: Math.max(60, Math.min(220, down ? below : top - 6)), ...pos }
}

export default function HtmlEditor({ initial = '', file = 'index.html', examples, question, number = 1, rows = 12, label }) {
  const [src, setSrc] = useState(initial)
  const [start, setStart] = useState(initial)
  const [note, setNote] = useState(null)
  const [open, setOpen] = useState(false)
  const [reloads, setReloads] = useState(0)
  const [checked, setChecked] = useState(null) // the code as it was when “Check solution” was pressed
  const [sug, setSug] = useState(null) // open suggestion list: { from, items, i, box }
  const listId = useId()
  const listRef = useRef(null)
  const ta = useRef(null)
  const helpId = useId()
  const under = useRef(null)
  const gutter = useRef(null)
  const doc = useMemo(() => new DOMParser().parseFromString(src, 'text/html'), [src])
  const tab = doc.querySelector('title')?.textContent.trim() || file
  const started = checked !== null && checked === src
  const passed = question && started ? question.tests.map(([, f]) => !!f(doc, src)) : []
  const n = passed.filter(Boolean).length
  const solved = question && n === question.tests.length
  const lines = src.split('\n').length

  useEffect(() => {
    // Keep the chosen suggestion visible by scrolling the list only (scrollIntoView would also scroll the page).
    const ul = listRef.current
    const li = ul?.children[sug?.i ?? 0]
    if (li) ul.scrollTop = Math.min(Math.max(ul.scrollTop, li.offsetTop + li.offsetHeight - ul.clientHeight), li.offsetTop)
  }, [sug])

  /** Look at the text before the caret and open, update or close the suggestion list. */
  function hint(t) {
    const r = t.selectionStart === t.selectionEnd && suggest(t.value.slice(0, t.selectionStart))
    setSug(r ? { ...r, i: 0, box: caretBox(t) } : null)
  }

  function accept(item) {
    const t = ta.current
    t.setSelectionRange(sug.from, t.selectionStart)
    insert(t, item.text, setSrc, item.caret)
    setSug(null)
  }

  function onKey(e) {
    const t = e.currentTarget
    if (sug) {
      const n = sug.items.length
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault()
        return setSug({ ...sug, i: (sug.i + (e.key === 'ArrowDown' ? 1 : n - 1)) % n })
      }
      if ((e.key === 'Enter' || e.key === 'Tab') && !e.shiftKey) {
        e.preventDefault()
        return accept(sug.items[sug.i])
      }
      if (e.key === 'Escape') {
        e.preventDefault()
        return setSug(null)
      }
    }
    const { selectionStart: a, selectionEnd: b, value } = t
    const before = value.slice(0, a)
    if (e.key === 'Tab' && !e.shiftKey) {
      // Tab indents. Shift+Tab is left alone, so keyboard users can always leave the editor.
      e.preventDefault()
      insert(t, '  ', setSrc)
    } else if (e.key === 'Enter' && a === b) {
      const indent = before.slice(before.lastIndexOf('\n') + 1).match(/^ */)[0]
      const between = /<([a-zA-Z][\w-]*)[^<>]*>$/.test(before) && value.slice(a).startsWith('</')
      e.preventDefault()
      if (between) {
        insert(t, `\n${indent}  \n${indent}`, setSrc, indent.length + 3)
      } else insert(t, `\n${indent}`, setSrc)
    } else if (e.key === '>' && a === b) {
      const m = before.match(/<([a-zA-Z][\w-]*)(\s[^<>]*)?$/)
      if (m && !VOID.has(m[1].toLowerCase()) && !(m[2] ?? '').trim().endsWith('/')) {
        e.preventDefault()
        insert(t, `></${m[1]}>`, setSrc, 1)
      }
    }
  }

  function sync(e) {
    if (sug) setSug({ ...sug, box: caretBox(e.target) })
    if (under.current) {
      under.current.scrollTop = e.target.scrollTop
      under.current.scrollLeft = e.target.scrollLeft
    }
    if (gutter.current) gutter.current.scrollTop = e.target.scrollTop
  }

  function load([lbl, code, what]) {
    setSrc(code)
    setStart(code)
    setNote({ lbl, what })
    ta.current?.focus()
  }

  return (
    <div className={`pg ${question ? 'has-q' : ''}`}>
      {question && (
        <div className={`pg-q ${question.answer ? 'has-answer' : ''}`}>
          {/* Left: the question and its tests. Right: the answer. */}
          <div className="pg-q-main">
            <p className="pg-q-title">
              Question {number} · {question.title}
              {solved && <span className="pg-q-solved">✓ Solved</span>}
            </p>
            <p className="pg-q-text">{question.label}</p>
            {question.steps && (
              <ol className="pg-q-steps">
                {question.steps.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ol>
            )}
            {question.see && (
              <p className="pg-q-see">
                <strong>You should see:</strong> {question.see}
              </p>
            )}
            <div className="pg-tests" aria-live="polite">
              <p className="pg-tests-head">
                <span>Tests</span>
                <strong className={!started ? '' : solved ? 'is-pass' : 'is-fail'}>
                  {started ? `${n} / ${question.tests.length} passed` : checked === null ? 'not run yet' : 'code changed: check again'}
                </strong>
              </p>
              <ul>
                {question.tests.map(([t], j) => {
                  const state = !started ? 'wait' : passed[j] ? 'pass' : 'fail'
                  return (
                    <li key={t} className={`is-${state}`}>
                      <span aria-hidden="true">{state === 'pass' ? '✓' : state === 'fail' ? '✗' : '○'}</span>
                      <span>{t}</span>
                      <span className="pg-sr">{state === 'pass' ? 'passed' : state === 'fail' ? 'failed' : 'not run'}</span>
                    </li>
                  )
                })}
              </ul>
            </div>
          </div>
          {question.answer && (
            <div className="pg-q-answer">
              <button type="button" className="pg-hint-btn" aria-expanded={open} onClick={() => setOpen(!open)}>
                {open ? 'Hide the answer' : 'Show the answer'}
              </button>
              {open && (
                <>
                  {/* The whole answer in one window, drawn like the editor. */}
                  <div className="pg-answer-win">
                    <div className="pg-bar">
                      <span className="pg-file">Answer · {file}</span>
                    </div>
                    <div className="pg-answer-code">
                      <div className="pg-gutter" aria-hidden="true">
                        {question.answer
                          .trimEnd()
                          .split('\n')
                          .map((_, i) => (
                            <span key={i}>{i + 1}</span>
                          ))}
                      </div>
                      <pre>{highlight(question.answer.trimEnd())}</pre>
                    </div>
                  </div>
                  {question.hint && (
                    <ul className="pg-answer-notes">
                      {question.hint.map(([, why]) => (
                        <li key={why}>{why}</li>
                      ))}
                    </ul>
                  )}
                </>
              )}
            </div>
          )}
        </div>
      )}

      {examples && (
        <div className="pg-examples">
          <p className="pg-examples-head">Click an example to load it into the editor, then change it:</p>
          <div className="pg-quick" role="group" aria-label="Examples">
            {examples.map((x) => (
              <button key={x[0]} type="button" className={`pg-quick-btn ${note?.lbl === x[0] ? 'is-on' : ''}`} aria-pressed={note?.lbl === x[0]} onClick={() => load(x)}>
                <code>{x[0]}</code>
                <small>{x[2]}</small>
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="pg-panes">
        <div className="pg-editor">
          <div className="pg-bar">
            <span className="pg-file">{file}</span>
            <button
              type="button"
              className="pg-reset"
              title="Put the starting code back"
              onClick={() => {
                setSrc(examples ? start : initial)
                ta.current?.focus()
              }}
              disabled={src === (examples ? start : initial)}
            >
              ↺ Reset
            </button>
          </div>
          <div className="pg-code">
            <div className="pg-gutter" ref={gutter} aria-hidden="true">
              {Array.from({ length: lines }, (_, i) => (
                <span key={i}>{i + 1}</span>
              ))}
            </div>
            <div className="pg-area">
              {/* Coloured copy of the code under a see-through textarea, so typing stays a normal textarea. */}
              <pre ref={under} aria-hidden="true">
                {highlight(src)}
                {'\n'}
              </pre>
              <textarea
                ref={ta}
                value={src}
                onChange={(e) => {
                  setSrc(e.target.value)
                  hint(e.target)
                }}
                onKeyDown={onKey}
                onKeyUp={(e) => ['ArrowLeft', 'ArrowRight', 'Home', 'End', 'PageUp', 'PageDown'].includes(e.key) && setSug(null)}
                onClick={() => setSug(null)}
                onBlur={() => setSug(null)}
                aria-autocomplete="list"
                aria-controls={sug ? listId : undefined}
                aria-activedescendant={sug ? `${listId}-${sug.i}` : undefined}
                onScroll={sync}
                rows={rows}
                spellCheck={false}
                autoCapitalize="off"
                autoCorrect="off"
                aria-label={label ?? `Edit the HTML in ${file}`}
                aria-describedby={helpId}
              />
              {sug && (
                <ul ref={listRef} className="pg-sug" id={listId} role="listbox" aria-label="Suggestions" style={sug.box}>
                  {sug.items.map((it, k) => (
                    <li
                      key={it.label}
                      id={`${listId}-${k}`}
                      role="option"
                      aria-selected={k === sug.i}
                      className={k === sug.i ? 'is-on' : ''}
                      onMouseDown={(e) => {
                        e.preventDefault() // keep the cursor in the editor
                        accept(it)
                      }}
                    >
                      <code>{it.label}</code>
                      <small>{it.detail}</small>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
          {/* Hidden on screen (user), still read out so keyboard users know how to leave the editor. */}
          <p className="pg-sr" id={helpId}>
            Tab adds 2 spaces · tags close themselves · suggestions: arrow keys to choose, Enter or Tab to accept, Escape to close · Shift + Tab leaves the editor
          </p>
        </div>
        <div className="pg-browser">
          <div className="pg-bar pg-tabbar">
            <span className="pg-dots" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            <span className="pg-tab" title="The text from <title>, or the file name if there is none">
              {tab}
            </span>
            <button type="button" className="pg-reload" onClick={() => setReloads((r) => r + 1)} aria-label="Reload the page" title="Reload the page">
              ↻ Reload
            </button>
          </div>
          {/* A new key remounts the iframe, so the page loads again from the current code. */}
          <iframe key={reloads} title={`Preview of ${file}`} srcDoc={src} sandbox="" />
        </div>
      </div>
      {question && (
        <div className="pg-check">
          <button type="button" className="pg-check-btn" onClick={() => setChecked(src)}>
            ▶ Check solution
          </button>
          <span className={`pg-check-result ${!started ? '' : solved ? 'is-pass' : 'is-fail'}`} aria-live="polite">
            {!started
              ? checked === null
                ? 'Write your code, then check it.'
                : 'Code changed: check again.'
              : solved
                ? `✓ All ${question.tests.length} tests passed`
                : `${n} / ${question.tests.length} passed: fix the ✗ tests`}
          </span>
        </div>
      )}
    </div>
  )
}
