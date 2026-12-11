import { AnimatePresence, motion } from 'framer-motion'
import { useState } from 'react'
import { Callout, HtmlCode, HtmlEditor, Reveal, Section, Step, useStep } from '../../../design-system'

const HELLO = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>My First Page</title>
</head>
<body>
  <h1>Hello World</h1>
  <p>This is my first web page.</p>
</body>
</html>`

/* ---------- Part 4: three steps to a first page ---------- */

const steps3 = [
  ['📄', 'Create a file called index.html', ['Open VS Code and choose File → New File.', 'Save it as index.html in a new folder, for example my-site.', 'The .html ending tells the computer it’s a web page.']],
  ['📋', 'Type or paste the code, then save', ['Copy the code below into the file.', 'Save with Ctrl + S (Windows) or Cmd + S (Mac).']],
  ['🌐', 'Open it in a browser', ['Double-click index.html, or drag it into Chrome or Edge.', 'Your page appears. You just made a website!']],
]

/* ---------- Part 5: walk through the code, one stop at a time ---------- */

const MOJI = 'â‚¹500 | cafÃ© | ðŸ˜€'
const NICE = '₹500 | café | 😀'

const CODE = HELLO.split('\n')

// lines = the lines this stop is about; inside = lines between its opening and closing tag.
// pieces = [code, what it means] for the “Pieces of this line” chips. area = what lights up in the browser.
const stops = [
  {
    short: 'DOCTYPE',
    title: 'Line 1: the DOCTYPE',
    lines: [0],
    area: 'none',
    pieces: [['<!DOCTYPE', 'says which kind of document this is'], ['html', 'the kind: modern HTML5'], ['>', 'end of the line']],
    points: ['Always the very first line of the file.', 'It’s a declaration, not a tag: it never closes.', 'Without it, browsers switch to an old mode and some layouts break.'],
    note: 'Nothing on the page changes: this line is only for the browser.',
  },
  {
    short: 'html',
    title: 'The root: <html>',
    lines: [1, 10],
    inside: [2, 3, 4, 5, 6, 7, 8, 9],
    area: 'all',
    pieces: [['<html', 'opens the root tag'], ['lang="en"', 'an extra setting, called an attribute: the language is English'], ['>', 'end of the opening tag'], ['</html>', 'closing tag: the very last line']],
    points: ['Every other tag sits inside <html> … </html>.', 'lang="en" helps screen readers pronounce words and lets browsers offer translation.', 'The / in </html> marks a closing tag.'],
    note: 'The whole page is inside <html>.',
  },
  {
    short: 'head',
    title: 'The head: information about the page',
    lines: [2, 5],
    inside: [3, 4],
    area: 'head',
    pieces: [['<head>', 'opens the head'], ['…', 'information about the page'], ['</head>', 'closes the head']],
    points: ['The head holds information about the page, not content.', 'Nothing inside <head> shows on the page itself. Only the tab uses it.', 'Lines inside are indented 2 spaces, so you can see what sits inside what.'],
    note: 'Only the tab changes: the head never shows on the page.',
  },
  {
    short: 'meta',
    title: 'Line 4: <meta charset>',
    lines: [3],
    area: 'chars',
    pieces: [['<meta', 'a meta tag: data about the page'], ['charset="UTF-8"', 'the set of characters the file uses'], ['>', 'end: meta has no closing tag']],
    points: ['charset tells the browser how to read the letters in the file.', 'UTF-8 covers almost every language, symbol and emoji.', 'Without it, ₹, é and emoji can turn into gibberish.'],
  },
  {
    short: 'title',
    title: 'Line 5: <title>',
    lines: [4],
    area: 'tab',
    pieces: [['<title>', 'opening tag'], ['TITLE', 'the content: text for the tab'], ['</title>', 'closing tag']],
    points: ['The text on the browser tab.', 'It also names the bookmark and the blue link in search results.', 'Text only: no other tags inside it.'],
  },
  {
    short: 'body',
    title: 'The body: what visitors see',
    lines: [6, 9],
    inside: [7, 8],
    area: 'body',
    pieces: [['<body>', 'opens the body'], ['…', 'everything visitors see'], ['</body>', 'closes the body']],
    points: ['Everything visitors see goes inside <body>.', 'Headings, paragraphs, pictures, links and buttons all live here.', 'Every tag opened inside the body closes before </body>.'],
    note: 'The whole page area is the body.',
  },
  {
    short: 'h1 & p',
    title: 'Lines 8–9: a heading and a paragraph',
    lines: [7, 8],
    area: 'content',
    pieces: [['<h1>', 'opening tag: heading level 1'], ['Hello World', 'the content'], ['</h1>', 'closing tag']],
    points: ['<h1> is the main heading: browsers show it big and bold.', '<p> is a paragraph: a block of text on its own line.', 'Same pattern in both: opening tag + content + closing tag.'],
    note: 'These two lines are the only text you can read on the page.',
  },
]
const stopOfLine = CODE.map((_, n) => stops.findIndex((s) => s.lines.includes(n)))

function Walkthrough() {
  // Guided mode: stop 1 shows first, each step moves one stop on (steps 1–6), step 7 shows the family tree.
  // A click shows that stop until the instructor's next step.
  const { guided, step } = useStep()
  const [pick, setPick] = useState({ i: 0, at: null })
  const i = guided && pick.at !== step ? Math.min(step, stops.length - 1) : pick.i
  const go = (n) => setPick({ i: n, at: step })
  const [title, setTitle] = useState('My First Page')
  const [utf, setUtf] = useState(true)
  const [saved, setSaved] = useState(false)
  const s = stops[i]
  const tab = title.trim() || 'index.html'
  const lit = (a) => (s.area === a || (s.area === 'all' && (a === 'tab' || a === 'body')) || (a === 'tab' && s.area === 'head') || (s.area === 'content' && (a === 'h1' || a === 'p')) ? 'is-lit' : '')
  const lineCode = (n) => (n === 4 ? `  <title>${title}</title>` : n === 3 && !utf ? '  <!-- no charset -->' : CODE[n])

  return (
    <div className="l11-anat l11-walk">
      <div className="l11-walk-rail" role="group" aria-label="Stops through the page">
        {stops.map((x, n) => (
          <button key={x.short} type="button" className={`l11-walk-stop ${n === i ? 'is-on' : n < i ? 'is-done' : ''}`} aria-pressed={n === i} onClick={() => go(n)}>
            <b>{n + 1}</b> {x.short}
          </button>
        ))}
      </div>

      <div className="l11-walk-grid">
        <figure className="l11-walk-code">
          <figcaption>
            <span className="l11-src-dot" aria-hidden="true" /> index.html
          </figcaption>
          <div role="group" aria-label="The 11 lines of Hello World: click a line to jump to it">
            {CODE.map((_, n) => (
              <button key={n} type="button" className={`l11-walk-line ${s.lines.includes(n) ? 'is-on' : s.inside?.includes(n) ? 'is-in' : 'is-dim'}`} onClick={() => go(stopOfLine[n])}>
                <span className="l11-ln" aria-hidden="true">
                  {n + 1}
                </span>
                <HtmlCode code={lineCode(n)} />
              </button>
            ))}
          </div>
        </figure>

        <div className="l11-browser l11-walk-browser">
          <div className={`l11-browser-bar ${lit('tab')}`}>
            <span className="l11-browser-tab">{tab}</span>
          </div>
          {saved && <div className="l11-bookmarks">★ {tab}</div>}
          <div className={`l11-browser-page ${lit('body')}`}>
            <h1 className={lit('h1')}>Hello World</h1>
            <p className={lit('p')}>This is my first web page.</p>
            <p className={`l11-chars ${lit('chars')}`}>{utf ? NICE : MOJI}</p>
          </div>
          {s.note && <p className="l11-walk-note">{s.note}</p>}
        </div>

        <AnimatePresence mode="wait">
          <motion.div key={i} className="l11-walk-card" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} aria-live="polite">
            <p className="l11-walk-count">
              Stop {i + 1} of {stops.length}
            </p>
            <h4>{s.title}</h4>
            <p className="l11-walk-label">Pieces of this line</p>
            <div className="l11-pieces">
              {s.pieces.map(([c, what]) => (
                <span key={c} className="l11-piece">
                  <code>
                    <HtmlCode code={c === 'TITLE' ? title || ' ' : c} />
                  </code>
                  <small>{what}</small>
                </span>
              ))}
            </div>
            <ul className="l11-points">
              {s.points.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
            {s.short === 'title' && (
              <div className="l11-try-row">
                <label>
                  Change the title: <input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={40} />
                </label>
                <button type="button" className="btn btn-ghost btn-sm" aria-pressed={saved} onClick={() => setSaved(!saved)}>
                  {saved ? '★ Bookmarked' : '☆ Bookmark it'}
                </button>
              </div>
            )}
            {s.short === 'meta' && (
              <>
                <div className="l11-switch" role="group" aria-label="Character set">
                  <button type="button" className={utf ? 'is-on' : ''} aria-pressed={utf} onClick={() => setUtf(true)}>
                    With UTF-8
                  </button>
                  <button type="button" className={!utf ? 'is-on' : ''} aria-pressed={!utf} onClick={() => setUtf(false)}>
                    Without it
                  </button>
                </div>
                <p className="l11-note">{utf ? 'Rupee sign, accent and emoji all show correctly.' : 'The same text read the wrong way: gibberish, also called “garbled” text.'}</p>
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="l11-walk-nav">
        <button type="button" className="btn btn-ghost btn-sm" disabled={i === 0} onClick={() => go(i - 1)}>
          ← Previous
        </button>
        <span>
          Stop {i + 1} of {stops.length}
        </span>
        <button type="button" className="btn btn-primary btn-sm" disabled={i === stops.length - 1} onClick={() => go(i + 1)}>
          Next →
        </button>
      </div>
    </div>
  )
}

// The Hello World family. x = left % in the tree drawing, row = level, lines = its opening (and closing) line in CODE.
const fam = [
  { t: 'html', parent: null, x: 50, row: 0, lines: [1, 10] },
  { t: 'head', parent: 'html', x: 25, row: 1, lines: [2, 5] },
  { t: 'body', parent: 'html', x: 75, row: 1, lines: [6, 9] },
  { t: 'meta', parent: 'head', x: 12.5, row: 2, lines: [3] },
  { t: 'title', parent: 'head', x: 37.5, row: 2, lines: [4] },
  { t: 'h1', parent: 'body', x: 62.5, row: 2, lines: [7] },
  { t: 'p', parent: 'body', x: 87.5, row: 2, lines: [8] },
]
const ROW_Y = [16, 50, 84]
const node = (t) => fam.find((x) => x.t === t)
const tagList = (ts) => (ts.length ? ts.map((t) => `<${t}>`).join(', ') : 'none')

const terms = [
  ['👆', 'Parent', 'The tag that wraps another tag.', '<head> is the parent of <title>.'],
  ['👇', 'Child', 'A tag that sits inside another tag.', '<title> is a child of <head>.'],
  ['👉👈', 'Siblings', 'Tags that share the same parent.', '<head> and <body> are siblings.'],
]

function FamilyTree() {
  const [k, setK] = useState('head')
  const n = node(k)
  const kids = fam.filter((x) => x.parent === k).map((x) => x.t)
  const sibs = fam.filter((x) => x.parent === n.parent && x.t !== k && n.parent).map((x) => x.t)
  const [open, close] = n.lines
  const role = (t) => (t === k ? 'is-on' : t === n.parent ? 'is-parent' : kids.includes(t) ? 'is-child' : sibs.includes(t) ? 'is-sib' : '')
  const lineRole = (i) => {
    if (n.lines.includes(i)) return 'is-on'
    if (kids.some((c) => node(c).lines.includes(i))) return 'is-child'
    if (close && i > open && i < close) return 'is-in'
    if (n.parent && node(n.parent).lines.includes(i)) return 'is-parent'
    return 'is-dim'
  }
  const where = close
    ? `Lines ${open + 1}–${close + 1}. Everything between <${k}> and </${k}> is inside it${kids.length ? `: ${tagList(kids)}` : ''}.`
    : `Line ${open + 1}, inside <${n.parent}>. It’s indented 2 spaces to show that.`

  return (
    <div className="l11-fam">
      <div className="l11-fam-terms">
        {terms.map(([icon, t, d, ex]) => (
          <div key={t} className="l11-fam-term">
            <span aria-hidden="true">{icon}</span>
            <strong>{t}</strong>
            <p>{d}</p>
            <code>{ex}</code>
          </div>
        ))}
      </div>

      <div className="l11-fam-grid">
        <figure className="l11-walk-code l11-fam-code" aria-label="Hello World code, with the chosen tag's lines lit">
          <figcaption>
            <span className="l11-src-dot" aria-hidden="true" /> index.html
          </figcaption>
          <div>
            {CODE.map((c, i) => (
              <div key={i} className={`l11-walk-line ${lineRole(i)}`}>
                <span className="l11-ln" aria-hidden="true">
                  {i + 1}
                </span>
                <HtmlCode code={c} />
              </div>
            ))}
          </div>
        </figure>

        <div className="l11-fam-side">
          <div className="l11-fam-tree" role="group" aria-label="Family tree of Hello World: tap a tag">
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
              {fam
                .filter((x) => x.parent)
                .map((x) => {
                  const p = node(x.parent)
                  const hot = x.t === k || x.parent === k
                  return <line key={x.t} x1={p.x} y1={ROW_Y[p.row]} x2={x.x} y2={ROW_Y[x.row]} className={hot ? 'is-hot' : ''} vectorEffect="non-scaling-stroke" />
                })}
            </svg>
            {fam.map((x) => (
              <button key={x.t} type="button" className={`l11-fam-node ${role(x.t)}`} style={{ left: `${x.x}%`, top: `${ROW_Y[x.row]}%` }} aria-pressed={k === x.t} onClick={() => setK(x.t)}>
                {x.t}
              </button>
            ))}
          </div>
          <div className="l11-fam-legend" aria-hidden="true">
            <span className="is-on">chosen</span>
            <span className="is-parent">parent</span>
            <span className="is-child">child</span>
            <span className="is-sib">sibling</span>
          </div>
          <dl className="l11-fam-info" aria-live="polite">
            <div>
              <dt>Tag</dt>
              <dd>
                <code>&lt;{k}&gt;</code>
              </dd>
            </div>
            <div>
              <dt>Parent</dt>
              <dd>{n.parent ? `<${n.parent}>` : 'none: it’s the root, the top of the tree'}</dd>
            </div>
            <div>
              <dt>Children</dt>
              <dd>{tagList(kids)}</dd>
            </div>
            <div>
              <dt>Siblings</dt>
              <dd>{tagList(sibs)}</dd>
            </div>
            <div>
              <dt>In the code</dt>
              <dd>{where}</dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
  )
}

export default function FirstPage() {
  return (
    <>
      <Section id="first" eyebrow="Part 4 · Your first page" title="Make your first HTML page: “Hello World”" intro="Three steps, two minutes. Most developers write HTML in VS Code." steps={1}>
        <div className="l11-steps3">
          {steps3.map(([icon, t, pts], i) => (
            <Reveal key={t} className="l11-step3" delay={i * 0.1}>
              <span className="l11-step3-n">{i + 1}</span>
              <h4>
                <span aria-hidden="true">{icon}</span> {t}
              </h4>
              <ul className="l11-points">
                {pts.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            </Reveal>
          ))}
        </div>
        <Step n={1}>
          <h3 className="sub">Try it here</h3>
          <ul className="l11-points">
            <li>This editor works like your file and browser side by side.</li>
            <li>Change “Hello World” to your name and watch the page.</li>
            <li>Change the words inside &lt;title&gt; and watch the tab.</li>
          </ul>
          <HtmlEditor initial={HELLO} />
        </Step>
      </Section>

      <Section
        id="structure"
        eyebrow="Part 5 · Structure of a page"
        tone="alt"
        title="Every HTML page has the same skeleton"
        intro="Hello World has 11 lines. Walk through them in 7 stops: what each line is, what each piece of it means, and what it changes in the browser."
        steps={7}
      >
        <Reveal>
          <Walkthrough />
        </Reveal>
        <Step n={7}>
          <h3 className="sub">Tags live inside tags, like a family tree</h3>
          <ul className="l11-points">
            <li>Every tag except html sits inside another tag.</li>
            <li>So the whole page forms a family tree: html at the top, head and body below it.</li>
            <li>Tap a tag in the tree: its lines light up in the code, and its family lights up in the tree.</li>
          </ul>
          <FamilyTree />
          <Callout>When a page looks wrong, check the skeleton first. A missing charset (gibberish text) or a missing title (the tab just says index.html) are common first-day bugs.</Callout>
        </Step>
      </Section>
    </>
  )
}
