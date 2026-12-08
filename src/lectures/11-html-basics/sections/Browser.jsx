import { AnimatePresence, motion } from 'framer-motion'
import { useState } from 'react'
import { Callout, OsKeys, Reveal, Section, Step } from '../../../design-system'
import Mini, { Src } from './Mini'

/* ---------- Part 3: from text to page ---------- */

const RAW = `<html>
<head><title>Café</title></head>
<body>
  <h1>Menu</h1>
  <p>Fresh coffee</p>
</body>
</html>`

const TOKENS = ['<html>', '<head>', '<title>', 'Café', '</title>', '</head>', '<body>', '<h1>', 'Menu', '</h1>', '<p>', 'Fresh coffee', '</p>', '</body>', '</html>']

const NODES = [
  ['html', 0],
  ['head', 1],
  ['title', 2],
  ['"Café"', 3],
  ['body', 1],
  ['h1', 2],
  ['"Menu"', 3],
  ['p', 2],
  ['"Fresh coffee"', 3],
]

const stages = [
  ['📥', 'Download', ['The browser asks the server for index.html.', 'What arrives is plain text, nothing more.']],
  ['🔍', 'Read the tags', ['The browser reads the text from top to bottom.', 'It spots every opening tag, closing tag and piece of text.']],
  [
    '🌳',
    'Build the DOM tree',
    ['It turns them into a tree of objects called the DOM (Document Object Model).', 'Each tag becomes a node, with the tags inside it as its children.'],
  ],
  ['🖼', 'Draw the page', ['Finally it draws the tree on screen.', 'This is the page you see.']],
]

function Pipeline() {
  const [i, setI] = useState(0)
  const [, name, pts] = stages[i]
  return (
    <div className="l11-pipe">
      <div className="l11-pipe-track" role="group" aria-label="Stages" style={{ '--p': i / 3 }}>
        {stages.map(([icon, n], k) => (
          <button key={n} type="button" className={`l11-pipe-dot ${k === i ? 'is-on' : ''} ${k < i ? 'is-past' : ''}`} aria-pressed={k === i} onClick={() => setI(k)}>
            <span aria-hidden="true">{icon}</span>
            <small>
              {k + 1}. {n}
            </small>
          </button>
        ))}
      </div>
      <div className="l11-pipe-body">
        <div className="l11-pipe-text" aria-live="polite">
          <h4>
            Step {i + 1} of 4 · {name}
          </h4>
          <ul className="l11-points">
            {pts.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
          <div className="l11-pipe-nav">
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setI(i - 1)} disabled={i === 0}>
              ← Back
            </button>
            {i < 3 ? (
              <button type="button" className="btn btn-primary btn-sm" onClick={() => setI(i + 1)}>
                Next step →
              </button>
            ) : (
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setI(0)}>
                ↺ Start again
              </button>
            )}
          </div>
        </div>
        <div className="l11-pipe-stage">
          <AnimatePresence mode="wait">
            <motion.div key={i} initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
              {i === 0 && <Src code={RAW} label="index.html · as downloaded" />}
              {i === 1 && (
                <div className="l11-tokens">
                  {TOKENS.map((t, k) => (
                    <motion.span
                      key={k}
                      className={t.startsWith('<') ? 'is-tag' : 'is-text'}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: k * 0.07 }}
                    >
                      {t}
                    </motion.span>
                  ))}
                </div>
              )}
              {i === 2 && (
                <ul className="l11-tree">
                  {NODES.map(([t, d], k) => (
                    <motion.li
                      key={t}
                      style={{ '--d': d }}
                      className={t.startsWith('"') ? 'is-text' : ''}
                      initial={{ opacity: 0, x: -12 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: k * 0.12 }}
                    >
                      <code>{t}</code>
                    </motion.li>
                  ))}
                </ul>
              )}
              {i === 3 && <Mini html="<h1>Menu</h1><p>Fresh coffee</p>" title="The finished page" height={150} />}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}

const inspectRows = [
  ['See the DOM (Inspect)', '[F12] or [Ctrl] + [Shift] + [I]', '[Cmd] + [Option] + [I]'],
  ['See the HTML that was downloaded (View source)', '[Ctrl] + [U]', '[Cmd] + [Option] + [U]'],
]

/* ---------- Part 9: block vs inline ---------- */

const ADD = [
  ['h2', 'block', '<h2>A heading</h2>'],
  ['p', 'block', '<p>A paragraph.</p>'],
  ['div', 'block', '<div>A div box</div>'],
  ['span', 'inline', '<span>a span</span>'],
  ['a', 'inline', '<a href="#">a link</a>'],
  ['strong', 'inline', '<strong>bold words</strong>'],
]
const BOX_CSS =
  '<style>body{font-size:16px;line-height:2.1}[data-t]{position:relative;padding:4px 10px}[data-t]::before{content:attr(data-t);position:absolute;top:-9px;left:6px;font:700 10px/1 monospace;padding:2px 4px;border-radius:4px;color:#fff}.b{outline:2px solid #e00c16;background:#fdecec;margin:14px 0 10px}.b::before{background:#e00c16}.i{outline:2px solid #1f5fd1;background:#e9f0fc;margin:0 3px}.i::before{background:#1f5fd1}h2{font-size:20px}</style>'

function BlockInline() {
  const [items, setItems] = useState(['p', 'span', 'span'])
  const html = items
    .map((t) => {
      const [, kind, code] = ADD.find((x) => x[0] === t)
      return code.replace(/^<(\w+)/, `<$1 class="${kind === 'block' ? 'b' : 'i'}" data-t="$1"`)
    })
    .join(' ')
  const last = items.length ? ADD.find((x) => x[0] === items[items.length - 1]) : null
  return (
    <div className="l11-bi">
      <div className="l11-bi-add" role="group" aria-label="Add an element">
        {ADD.map(([t, kind]) => (
          <button key={t} type="button" className={`l11-chip is-${kind}`} onClick={() => setItems([...items, t].slice(-10))}>
            + &lt;{t}&gt;
          </button>
        ))}
        <button type="button" className="l11-link-btn" onClick={() => setItems([])} disabled={!items.length}>
          ↺ Clear
        </button>
      </div>
      <p className="l11-bi-key">
        <span className="is-block">block</span> <span className="is-inline">inline</span>
      </p>
      <Mini html={BOX_CSS + html} title="Block and inline boxes" height={220} />
      <p className="l11-msg" aria-live="polite">
        {!last
          ? 'Empty page. Add some elements.'
          : last[1] === 'block'
            ? `<${last[0]}> is block: it started a new line and stretched across the full width.`
            : `<${last[0]}> is inline: it stayed on the same line and is only as wide as its words.`}
      </p>
    </div>
  )
}

/** Part 3, straight after “what HTML is”, as in the sheet. */
export function Parse() {
  return (
    <Section
      id="parse"
      eyebrow="Part 3 · How browsers read HTML"
      title="From plain text to a page in four steps"
      intro="Your HTML file is only text. Here is what the browser does with it, in a fraction of a second."
      tone="alt"
      steps={2}
    >
      <Reveal>
        <Pipeline />
      </Reveal>
      <Step n={1}>
        <h3 className="sub">Browsers forgive mistakes</h3>
        <ul className="l11-points">
          <li>Forget a closing tag and the browser guesses where it should go.</li>
          <li>That’s handy, but its guess can be wrong, so always close your tags.</li>
        </ul>
        <div className="l11-pair">
          <Src code={'<p>First paragraph\n<p>Second paragraph'} />
          <Mini html="<p>First paragraph<p>Second paragraph" title="Missing closing tags, fixed by the browser" height={110} />
        </div>
      </Step>
      <Step n={2}>
        <h3 className="sub">See it in your own browser</h3>
        <OsKeys rows={inspectRows} winLabel="Windows (Chrome / Edge)" macLabel="Mac (Chrome)" />
        <Callout>Inspect shows the DOM, not your file. When a page looks wrong, developers open Inspect first to see what the browser actually built.</Callout>
      </Step>
    </Section>
  )
}

export function BlockInlinePart() {
  return (
    <Section
      id="block-inline"
      eyebrow="Part 9 · Block and inline"
      title="Block elements stack. Inline elements flow"
      intro="Every element is shown in one of two ways by default. Add elements and watch where they land."
      tone="alt"
      steps={1}
    >
      <div className="card-grid two">
        <Reveal className="card l11-bi-card is-block">
          <h4>Block</h4>
          <ul className="l11-points">
            <li>Starts on a new line.</li>
            <li>Takes the full width available.</li>
            <li>&lt;h1&gt;–&lt;h6&gt;, &lt;p&gt;, &lt;div&gt;</li>
          </ul>
        </Reveal>
        <Reveal className="card l11-bi-card is-inline" delay={0.1}>
          <h4>Inline</h4>
          <ul className="l11-points">
            <li>Stays on the same line.</li>
            <li>Only as wide as its content.</li>
            <li>&lt;span&gt;, &lt;a&gt;, &lt;strong&gt;, &lt;img&gt;</li>
          </ul>
        </Reveal>
      </div>
      <Reveal>
        <BlockInline />
      </Reveal>
      <Step n={1}>
        <ul className="l11-points">
          <li>Inline inside block is fine: &lt;p&gt;Read &lt;a href="#"&gt;this&lt;/a&gt;&lt;/p&gt;.</li>
          <li>Block inside inline is not: never put a &lt;p&gt; or &lt;div&gt; inside a &lt;span&gt;.</li>
        </ul>
        <Callout>CSS can change how any element is shown. But knowing the defaults explains most “why is this on a new line?” moments.</Callout>
      </Step>
    </Section>
  )
}
