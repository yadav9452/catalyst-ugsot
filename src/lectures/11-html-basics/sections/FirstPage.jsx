import { AnimatePresence, motion } from 'framer-motion'
import { useState } from 'react'
import { Callout, HtmlCode, HtmlEditor, Reveal, Section, Step } from '../../../design-system'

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

/* ---------- Part 5: what each line does ---------- */

const MOJI = 'â‚¹500 | cafÃ© | ðŸ˜€'
const NICE = '₹500 | café | 😀'

const lines = [
  { k: 'doctype', code: '<!DOCTYPE html>', depth: 0, area: 'none', name: '<!DOCTYPE html>', points: ['Always the very first line.', 'It’s a declaration, not a tag: it has no closing part.', 'It tells the browser “this is a modern HTML5 page”. Without it, browsers fall back to an old mode and some layouts break.'] },
  { k: 'html', code: '<html lang="en">', depth: 0, area: 'all', name: '<html>', points: ['The root: every other tag goes inside it.', 'lang="en" says the page is in English.', 'Screen readers use it to pronounce words, and browsers use it to offer translation.'] },
  { k: 'head', code: '<head>', depth: 0, area: 'head', name: '<head>', points: ['Information about the page.', 'Nothing inside <head> is shown on the page itself.'] },
  { k: 'meta', code: '  <meta charset="UTF-8">', depth: 1, area: 'head', name: '<meta charset>', points: ['Meta tags hold metadata: data about the page.', 'charset says which set of characters the file uses.', 'UTF-8 covers almost every language, symbol and emoji. Without it, text can turn into gibberish.'] },
  { k: 'title', code: '  <title>My First Page</title>', depth: 1, area: 'tab', name: '<title>', points: ['The text on the browser tab.', 'It also becomes the name of a bookmark, and the blue link in search results.', 'Text only: no other tags inside.'] },
  { k: 'headEnd', code: '</head>', depth: 0, area: 'head', name: '</head>', points: ['Closes the head. Everything after this is page content.'] },
  { k: 'body', code: '<body>', depth: 0, area: 'body', name: '<body>', points: ['Everything visitors see goes inside <body>.', 'Headings, paragraphs, pictures, links, buttons.'] },
  { k: 'h1', code: '  <h1>Hello World</h1>', depth: 1, area: 'h1', name: '<h1>', points: ['h1 = heading level 1: the main heading of the page.', 'Browsers show it big and bold.'] },
  { k: 'p', code: '  <p>This is my first web page.</p>', depth: 1, area: 'p', name: '<p>', points: ['p = paragraph: a block of text.'] },
  { k: 'bodyEnd', code: '</body>', depth: 0, area: 'body', name: '</body>', points: ['Closes the body.'] },
  { k: 'htmlEnd', code: '</html>', depth: 0, area: 'all', name: '</html>', points: ['Closes the root. Always the last line.'] },
]

function Anatomy() {
  const [k, setK] = useState('doctype')
  const [title, setTitle] = useState('My First Page')
  const [utf, setUtf] = useState(true)
  const [saved, setSaved] = useState(false)
  const l = lines.find((x) => x.k === k)
  const lit = (a) => (l.area === a || l.area === 'all' || (l.area === 'head' && a === 'tab') ? 'is-lit' : '')
  return (
    <div className="l11-anat">
      <div className="l11-anat-code" role="group" aria-label="Tap a line of the page">
        {lines.map((x, n) => (
          <button key={x.k} type="button" className={`l11-anat-line ${k === x.k ? 'is-on' : ''}`} aria-pressed={k === x.k} onClick={() => setK(x.k)}>
            <span className="l11-ln" aria-hidden="true">
              {n + 1}
            </span>
            <HtmlCode code={x.k === 'title' ? `  <title>${title || ' '}</title>` : x.k === 'meta' && !utf ? '  <!-- no charset -->' : x.code} />
          </button>
        ))}
      </div>
      <div className="l11-anat-side">
        <div className="l11-browser">
          <div className={`l11-browser-bar ${lit('tab')}`}>
            <span className="l11-browser-tab">{title.trim() || 'index.html'}</span>
          </div>
          {saved && <div className="l11-bookmarks">★ {title.trim() || 'index.html'}</div>}
          <div className={`l11-browser-page ${lit('body')}`}>
            <h1 className={lit('h1')}>Hello World</h1>
            <p className={lit('p')}>This is my first web page.</p>
            <p className="l11-chars">{utf ? NICE : MOJI}</p>
          </div>
        </div>
        <AnimatePresence mode="wait">
          <motion.div key={k} className="l11-anat-card" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} aria-live="polite">
            <h4>
              <code>{l.name}</code>
            </h4>
            <ul className="l11-points">
              {l.points.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
            {k === 'title' && (
              <div className="l11-try-row">
                <label>
                  Change the title: <input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={40} />
                </label>
                <button type="button" className="btn btn-ghost btn-sm" aria-pressed={saved} onClick={() => setSaved(!saved)}>
                  {saved ? '★ Bookmarked' : '☆ Bookmark it'}
                </button>
              </div>
            )}
            {k === 'meta' && (
              <div className="l11-switch" role="group" aria-label="Character set">
                <button type="button" className={utf ? 'is-on' : ''} aria-pressed={utf} onClick={() => setUtf(true)}>
                  With UTF-8
                </button>
                <button type="button" className={!utf ? 'is-on' : ''} aria-pressed={!utf} onClick={() => setUtf(false)}>
                  Without it
                </button>
              </div>
            )}
            {k === 'meta' && <p className="l11-note">{utf ? 'Rupee sign, accent and emoji all show correctly.' : 'The same text read the wrong way: gibberish, also called “garbled” text.'}</p>}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}

const tree = [
  ['html', 0, 'the root'],
  ['head', 1, 'child of html'],
  ['meta', 2, 'child of head'],
  ['title', 2, 'child of head'],
  ['body', 1, 'child of html'],
  ['h1', 2, 'child of body'],
  ['p', 2, 'child of body'],
]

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
        intro="Tap each line of Hello World. The browser on the right lights up the part that line controls."
        steps={1}
      >
        <Reveal>
          <Anatomy />
        </Reveal>
        <Step n={1}>
          <h3 className="sub">Tags live inside tags, like a family tree</h3>
          <ul className="l11-points">
            <li>html holds two children: head and body.</li>
            <li>head holds meta and title. body holds h1 and p.</li>
            <li>A tag inside another tag is its child. The outer one is its parent.</li>
          </ul>
          <ul className="l11-tree" aria-label="Family tree of the Hello World page">
            {tree.map(([t, d, note], i) => (
              <motion.li key={t} style={{ '--d': d }} initial={{ opacity: 0, x: -12 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.08 }}>
                <code>{t}</code> <small>{note}</small>
              </motion.li>
            ))}
          </ul>
          <Callout>When a page looks wrong, check the skeleton first. A missing charset (gibberish text) or a missing title (the tab just says index.html) are common first-day bugs.</Callout>
        </Step>
      </Section>
    </>
  )
}
