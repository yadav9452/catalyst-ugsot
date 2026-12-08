import { AnimatePresence, motion } from 'framer-motion'
import { useState } from 'react'
import { Callout, HtmlCode, Reveal, Section, Step } from '../../../design-system'
import Mini, { Src } from './Mini'

/* ---------- Part 6: tag vs element, paired vs empty ---------- */

const pieces = [
  ['open', '<p>', 'Opening tag', 'The tag name inside angle brackets. It says “a paragraph starts here”.'],
  ['content', 'Hello, I’m Riya', 'Content', 'The text (or other tags) the element holds.'],
  ['close', '</p>', 'Closing tag', 'Same name with a slash: /. It says “the paragraph ends here”.'],
]

function ElementParts() {
  const [k, setK] = useState(null)
  const p = pieces.find((x) => x[0] === k)
  return (
    <div className="l11-parts">
      <div className="l11-parts-el">
      <div className="l11-parts-code" role="group" aria-label="Tap each part of the element">
        {pieces.map(([key, code, name]) => (
          <button key={key} type="button" className={`l11-part is-${key} ${k === key ? 'is-on' : ''}`} aria-pressed={k === key} aria-label={`${name}: ${code}`} onClick={() => setK(key)}>
            {code}
          </button>
        ))}
      </div>
      <div className="l11-parts-brace" aria-hidden="true">
        <span>element</span>
      </div>
      </div>
      <p className="l11-msg" aria-live="polite">
        {p ? (
          <>
            <strong>{p[2]}:</strong> {p[3]}
          </>
        ) : (
          'Tap each part. All three together make one element.'
        )}
      </p>
    </div>
  )
}

const tags = [
  ['p', 'paired', 'A paragraph wraps text, so it needs an end.'],
  ['img', 'empty', 'An image has nothing to wrap. Its details go in attributes.'],
  ['h1', 'paired', 'A heading wraps its text.'],
  ['br', 'empty', 'A line break is just a break: nothing goes inside.'],
  ['title', 'paired', 'The title wraps the tab text.'],
  ['hr', 'empty', 'A horizontal line holds no content.'],
  ['a', 'paired', 'A link wraps the words you click.'],
  ['meta', 'empty', 'Meta only carries information in attributes.'],
]

function PairedOrEmpty() {
  const [picks, setPicks] = useState({})
  const right = tags.filter(([t, a]) => picks[t] === a).length
  return (
    <div className="l11-sort">
      <p className="l11-score" aria-live="polite">
        {right} / {tags.length} right{right === tags.length && ' 🎉 If it wraps something, it’s paired.'}
      </p>
      <div className="l11-sort-grid">
        {tags.map(([t, a, why]) => {
          const p = picks[t]
          return (
            <div key={t} className={`l11-sort-card ${p ? (p === a ? 'is-right' : 'is-wrong') : ''}`}>
              <code>&lt;{t}&gt;</code>
              <span className="l11-sort-btns" role="group" aria-label={`Is <${t}> paired or empty?`}>
                {['paired', 'empty'].map((k) => (
                  <button key={k} type="button" className={p === k ? 'is-on' : ''} aria-pressed={p === k} onClick={() => setPicks({ ...picks, [t]: k })}>
                    {k === 'paired' ? 'Paired' : 'Empty'}
                  </button>
                ))}
              </span>
              {p && <small>{p === a ? `✓ ${why}` : '✗ Does it wrap any content?'}</small>}
            </div>
          )
        })}
      </div>
      {Object.keys(picks).length > 0 && (
        <button type="button" className="l11-link-btn" onClick={() => setPicks({})}>
          ↺ Start again
        </button>
      )}
    </div>
  )
}

/* ---------- Part 7: attributes ---------- */

const CAT = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='90'%3E%3Crect width='120' height='90' rx='12' fill='%23fdecec'/%3E%3Ctext x='60' y='62' font-size='48' text-anchor='middle'%3E🐱%3C/text%3E%3C/svg%3E"

function Tog({ on, set, children }) {
  return (
    <button type="button" className={`l11-tog ${on ? 'is-on' : ''}`} aria-pressed={on} onClick={() => set(!on)}>
      {on ? '✓' : '○'} {children}
    </button>
  )
}

function AttrLab() {
  const [href, setHref] = useState(true)
  const [tip, setTip] = useState(false)
  const [src, setSrc] = useState('ok')
  const [alt, setAlt] = useState(true)
  const aCode = `<a${href ? ' href="https://example.com"' : ''}${tip ? ' title="Opens example.com"' : ''}>Visit my site</a>`
  const imgCode = `<img src="${src === 'ok' ? 'cat.jpg' : 'catt.jpg'}"${alt ? ' alt="A sleeping cat"' : ''}>`
  const imgReal = imgCode.replace(/src="[^"]*"/, `src="${src === 'ok' ? CAT : 'catt.jpg'}"`)
  const notes = [
    !href && 'No href: the link is plain text, with nothing to click.',
    href && tip && 'Hover the link in the preview: title shows a small tooltip.',
    src === 'bad' && (alt ? 'Wrong file name, so the picture fails and the alt text shows instead.' : 'Wrong file name and no alt: a broken picture with no hint of what it was.'),
    src === 'ok' && !alt && 'No alt: the picture shows, but a screen reader can’t say what it is.',
  ].filter(Boolean)
  const msg = notes.length ? notes.join(' ') : 'Everything works. Turn attributes off and on to see what each one does.'
  return (
    <div className="l11-attr">
      <div className="l11-attr-ctl" role="group" aria-label="Turn attributes on and off">
        <Tog on={href} set={setHref}>
          href (where the link goes)
        </Tog>
        <Tog on={tip} set={setTip}>
          title (tooltip)
        </Tog>
        <Tog on={src === 'ok'} set={(v) => setSrc(v ? 'ok' : 'bad')}>
          src spelt right
        </Tog>
        <Tog on={alt} set={setAlt}>
          alt (describes the image)
        </Tog>
      </div>
      <div className="l11-pair">
        <Src code={`${aCode}\n\n${imgCode}`} />
        <Mini html={`<p>${aCode}</p>${imgReal}`} title="Attribute preview" height={190} />
      </div>
      <p className={`l11-msg ${!href || !alt || src === 'bad' ? 'is-bad' : ''}`} aria-live="polite">
        {msg}
      </p>
    </div>
  )
}

/* ---------- Part 8: nesting ---------- */

const OPEN = ['p', 'strong', 'em']

function CloseTags() {
  const [closed, setClosed] = useState([])
  const [msg, setMsg] = useState('Click the closing tags in the right order.')
  const next = OPEN[OPEN.length - 1 - closed.length]
  function close(t) {
    if (closed.includes(t)) return setMsg(`</${t}> is already closed.`)
    if (t !== next) return setMsg(`✗ Not yet. <${next}> was opened last, so </${next}> must close first.`)
    const c = [...closed, t]
    setClosed(c)
    setMsg(c.length === OPEN.length ? '🎉 Correct: last opened, first closed.' : `✓ </${t}> closed. What was opened before it?`)
  }
  const code = `<p>Read <strong>this <em>now${closed.map((t) => `</${t}>`).join('')}`
  return (
    <div className="l11-close">
      <div className="l11-boxes" aria-hidden="true">
        {OPEN.reduceRight(
          (inner, t) => (
            <div className={`l11-box ${closed.includes(t) ? 'is-closed' : ''}`}>
              <span>
                &lt;{t}&gt; {closed.includes(t) ? '✓ closed' : 'open'}
              </span>
              {inner}
            </div>
          ),
          <b>now</b>,
        )}
      </div>
      <pre className="l11-code l11-close-code">
        <HtmlCode code={code} />
        {closed.length < OPEN.length && <span className="l11-cursor">▍</span>}
      </pre>
      <div className="l11-close-btns" role="group" aria-label="Closing tags">
        {['p', 'em', 'strong'].map((t) => (
          <button key={t} type="button" className={`l11-chip ${closed.includes(t) ? 'is-done' : ''}`} onClick={() => close(t)}>
            &lt;/{t}&gt;
          </button>
        ))}
        <button type="button" className="l11-link-btn" onClick={() => (setClosed([]), setMsg('Click the closing tags in the right order.'))}>
          ↺ Start again
        </button>
      </div>
      <p className={`l11-msg ${msg.startsWith('✗') ? 'is-bad' : ''}`} aria-live="polite">
        {msg}
      </p>
      <AnimatePresence>
        {closed.length === OPEN.length && (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
            <Mini html={code} title="The nested result" height={70} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default function Elements() {
  return (
    <>
      <Section id="elements" eyebrow="Part 6 · Tags and elements" title="Tags, elements, and the two kinds of tag" intro="People often mix up “tag” and “element”. Here’s the difference." tone="alt" steps={1}>
        <ul className="l11-points">
          <li>A tag is a name inside angle brackets, like &lt;p&gt;.</li>
          <li>An element is the whole thing: opening tag, content and closing tag.</li>
          <li>Elements are the building blocks of every page.</li>
        </ul>
        <Reveal>
          <ElementParts />
        </Reveal>
        <Step n={1}>
          <h3 className="sub">Paired tags and empty tags</h3>
          <ul className="l11-points">
            <li>Paired tags have an opening and a closing tag: &lt;p&gt;…&lt;/p&gt;.</li>
            <li>Empty tags (also called void or self-closing) have no closing tag, because there’s nothing to wrap: &lt;img&gt;, &lt;br&gt;.</li>
            <li>You may see &lt;br /&gt; with a slash. In HTML5 the slash is optional.</li>
          </ul>
          <p className="l11-lead">Paired or empty? Decide for each tag.</p>
          <PairedOrEmpty />
        </Step>
      </Section>

      <Section id="attributes" eyebrow="Part 7 · Attributes" title="Attributes give a tag extra information" intro="Some tags need more than a name. A link needs to know where to go; an image needs to know which file to show." steps={1}>
        <Reveal>
          <div className="l11-attr-anat">
            <code>
              &lt;img <b className="l11-an">src</b>=<b className="l11-av">"cat.jpg"</b> <b className="l11-an">alt</b>=<b className="l11-av">"A sleeping cat"</b>&gt;
            </code>
            <p>
              <span className="l11-an">name</span> = <span className="l11-av">"value"</span>
            </p>
          </div>
          <ul className="l11-points">
            <li>Attributes go inside the opening tag, never the closing tag.</li>
            <li>Each one is written name="value", with the value in quotes.</li>
            <li>Put a space between attributes.</li>
          </ul>
        </Reveal>
        <Step n={1}>
          <h3 className="sub">Turn attributes on and off</h3>
          <AttrLab />
          <Callout>alt isn’t optional in real projects. Screen readers read it aloud to blind users, and it shows when an image fails to load.</Callout>
        </Step>
      </Section>

      <Section id="nesting" eyebrow="Part 8 · Nesting" title="Elements inside elements" intro="You can put elements inside other elements. This is called nesting, like boxes inside boxes." tone="alt" steps={1}>
        <ul className="l11-points">
          <li>&lt;p&gt;Read &lt;strong&gt;this&lt;/strong&gt;&lt;/p&gt;: strong sits inside p.</li>
          <li>Close in reverse order: the tag you opened last closes first.</li>
          <li>Never let tags cross over each other.</li>
        </ul>
        <Reveal>
          <CloseTags />
        </Reveal>
        <Step n={1}>
          <div className="l11-rw">
            <div className="is-wrong">
              <strong>✗ Crossed</strong>
              <code>&lt;p&gt;&lt;strong&gt;Hi&lt;/p&gt;&lt;/strong&gt;</code>
            </div>
            <div className="is-right">
              <strong>✓ Nested</strong>
              <code>&lt;p&gt;&lt;strong&gt;Hi&lt;/strong&gt;&lt;/p&gt;</code>
            </div>
          </div>
          <Callout>Indent each nested level by two spaces, like the Hello World page. You (and your team) can then see at a glance what sits inside what.</Callout>
        </Step>
      </Section>
    </>
  )
}
