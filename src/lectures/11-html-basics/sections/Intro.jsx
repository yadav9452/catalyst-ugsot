import { AnimatePresence, motion } from 'framer-motion'
import { useState } from 'react'
import { Callout, Reveal, Section, Step } from '../../../design-system'
import Mini, { Src } from './Mini'

/* ---------- Warm-up: every page is HTML ---------- */

const sites = [
  {
    k: 'video',
    icon: '▶️',
    name: 'A video site',
    html: `<h2>Learn HTML in 10 minutes</h2>
<p>1.2M views · 2 days ago</p>
<button>Subscribe</button>
<button>👍 Like</button>`,
  },
  {
    k: 'shop',
    icon: '🛒',
    name: 'An online shop',
    html: `<h2>Running Shoes</h2>
<p><strong>₹2,499</strong> <del>₹3,999</del></p>
<p>⭐ 4.5 (1,203 reviews)</p>
<button>Add to cart</button>`,
  },
  {
    k: 'login',
    icon: '🔐',
    name: 'A login page',
    html: `<h2>Sign in</h2>
<input placeholder="Email">
<input placeholder="Password" type="password">
<p><button>Log in</button> <a href="#">Forgot password?</a></p>`,
  },
]

function PageOrCode() {
  const [site, setSite] = useState('video')
  const [code, setCode] = useState(false)
  const s = sites.find((x) => x.k === site)
  return (
    <div className="l11-warm">
      <div className="l11-chips" role="group" aria-label="Pick a website">
        {sites.map((x) => (
          <button key={x.k} type="button" className={`l11-chip ${site === x.k ? 'is-on' : ''}`} aria-pressed={site === x.k} onClick={() => setSite(x.k)}>
            <span aria-hidden="true">{x.icon}</span> {x.name}
          </button>
        ))}
      </div>
      <div className="l11-flipper">
        <div className="l11-switch" role="group" aria-label="What to show">
          <button type="button" className={!code ? 'is-on' : ''} aria-pressed={!code} onClick={() => setCode(false)}>
            👁 What you see
          </button>
          <button type="button" className={code ? 'is-on' : ''} aria-pressed={code} onClick={() => setCode(true)}>
            &lt;/&gt; What the browser gets
          </button>
        </div>
        <AnimatePresence mode="wait">
          <motion.div key={site + code} initial={{ opacity: 0, rotateY: 30 }} animate={{ opacity: 1, rotateY: 0 }} exit={{ opacity: 0, rotateY: -30 }} transition={{ duration: 0.25 }}>
            {code ? <Src code={s.html} className="l11-warm-code" label="What the browser receives" /> : <Mini html={s.html} title={`${s.name}, as a browser shows it`} height={210} />}
          </motion.div>
        </AnimatePresence>
      </div>
      <p className="l11-msg" aria-live="polite">
        {code
          ? 'This plain text is all the browser receives. Words between < and > are tags. They tell the browser what each piece is.'
          : 'Now press “What the browser gets” to see what this page is really made of.'}
      </p>
    </div>
  )
}

/* ---------- Part 1: HyperText Markup Language ---------- */

const words = [
  {
    k: 'hyper',
    word: 'HyperText',
    short: 'Text that contains links',
    points: ['Normal text just sits there.', 'HyperText has links: click one and you jump to another page.', 'Links joining pages all over the world are what make it the web.'],
    demo: '<p>HTML was made at <a href="#">CERN</a>. Read about <a href="#">the first website</a>.</p>',
  },
  {
    k: 'markup',
    word: 'Markup',
    short: 'Tags that mark what each piece is',
    points: ['You wrap text in tags, like <h1> and </h1>.', 'The tag says what the text is: a heading, a paragraph, a link.', 'Without tags, the browser shows everything as one plain line.'],
    demo: '<h1>My Blog</h1>\n<p>Welcome to my blog.</p>',
    plain: 'My Blog Welcome to my blog.',
  },
  {
    k: 'lang',
    word: 'Language',
    short: 'Rules every browser agrees on',
    points: ['HTML has a fixed set of tags and rules for writing them.', 'Chrome, Edge, Firefox and Safari all follow the same rules.', 'So one HTML file works in every browser, on every device.'],
    demo: '<p>Same file, same page:</p>\n<p>💻 laptop · 📱 phone · 📺 smart TV</p>',
  },
]

function Words() {
  const [k, setK] = useState(null)
  const [tags, setTags] = useState(true)
  const w = words.find((x) => x.k === k)
  return (
    <div className="l11-words">
      <div className="l11-word-row" role="group" aria-label="Tap each word of HTML">
        {words.map((x) => (
          <button key={x.k} type="button" className={`l11-word ${k === x.k ? 'is-on' : ''}`} aria-pressed={k === x.k} onClick={() => setK(x.k)}>
            <strong>
              <span className="l11-first">{x.word[0]}</span>
              {x.word.slice(1)}
            </strong>
            <small>{x.short}</small>
          </button>
        ))}
      </div>
      <div aria-live="polite">
        <AnimatePresence mode="wait">
          {w ? (
            <motion.div key={w.k} className="l11-word-card" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              <ul className="l11-points">
                {w.points.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
              {w.plain && (
                <div className="l11-switch" role="group" aria-label="Show with or without tags">
                  <button type="button" className={tags ? 'is-on' : ''} aria-pressed={tags} onClick={() => setTags(true)}>
                    With tags
                  </button>
                  <button type="button" className={!tags ? 'is-on' : ''} aria-pressed={!tags} onClick={() => setTags(false)}>
                    Without tags
                  </button>
                </div>
              )}
              <div className="l11-pair">
                <Src code={w.plain && !tags ? w.plain : w.demo} />
                <Mini html={w.plain && !tags ? w.plain : w.demo} title={`${w.word} example`} height={130} />
              </div>
            </motion.div>
          ) : (
            <p className="l11-msg">Tap a word to see what it means.</p>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

/* ---------- Part 2: what HTML is not ---------- */

/* ---------- Story: Riya’s bakery goes online (HTML builds, CSS decorates, JavaScript serves) ---------- */

const S_HTML = `<h1>Riya’s Bakery</h1>
<div class="cake">
  <h2>Chocolate Cake</h2>
  <p>₹450</p>
  <button id="add">Add to cart</button>
</div>
<p id="cart">Cart: 0 cakes</p>`

const S_CSS = `body { background: #fff4f6; }
h1 { color: #e00c16; text-align: center; }
.cake { background: white; max-width: 230px;
  margin: auto; padding: 16px; text-align: center;
  border-radius: 16px; box-shadow: 0 8px 24px #0002; }
button { background: #e00c16; color: white;
  border: 0; padding: 10px 18px; border-radius: 99px; }
#cart { text-align: center; font-weight: bold; }`

const S_JS = `let cakes = 0
document.getElementById('add').onclick = function () {
  cakes = cakes + 1
  document.getElementById('cart').textContent =
    'Cart: ' + cakes + ' cakes · ₹' + cakes * 450
}`

const chapters = [
  {
    lang: 'html',
    tag: '🧱 HTML',
    who: 'The builder',
    scene: '🏗️',
    title: 'Riya builds her shop',
    points: [
      'Riya rents an empty shop. First she puts up walls, a shelf, a signboard and a price tag.',
      'It’s plain, but everything a customer needs is there: the name, the cake, the price, a button.',
      'That’s HTML: it says what is on the page.',
    ],
    file: 'index.html',
    code: S_HTML,
  },
  {
    lang: 'css',
    tag: '🎨 CSS',
    who: 'The decorator',
    scene: '🎨',
    title: 'A decorator makes it beautiful',
    points: [
      'A decorator paints the walls pink, centres the cake on a white stand and makes the sign red.',
      'Nothing new is added. The same things just look inviting now.',
      'That’s CSS: it decides how the page looks.',
    ],
    file: 'style.css',
    code: S_CSS,
  },
  {
    lang: 'js',
    tag: '⚡ JavaScript',
    who: 'The cashier',
    scene: '🧑‍💼',
    title: 'A cashier serves customers',
    points: [
      'Riya hires a cashier. When a customer taps “Add to cart”, the cashier counts the cakes and works out the total.',
      'Try it: click “Add to cart” in the shop.',
      'That’s JavaScript: it makes the page do things.',
    ],
    file: 'script.js',
    code: S_JS,
  },
]

const without = [
  ['🧱', 'No HTML', 'No shop at all. Nothing to decorate, nobody to serve.'],
  ['🎨', 'No CSS', 'The shop works, but it looks plain and boring.'],
  ['⚡', 'No JavaScript', 'It looks lovely, but nobody can buy anything.'],
]

function Story() {
  const [i, setI] = useState(0)
  const c = chapters[i]
  const page = S_HTML + (i >= 1 ? `<style>${S_CSS}</style>` : '') + (i >= 2 ? `<script>${S_JS}</script>` : '')
  return (
    <div className="l11-story">
      <div className="l11-story-tabs" role="group" aria-label="Chapters of the story">
        {chapters.map((x, k) => (
          <button key={x.lang} type="button" className={`l11-story-tab is-${x.lang} ${k === i ? 'is-on' : ''} ${k < i ? 'is-past' : ''}`} aria-pressed={k === i} onClick={() => setI(k)}>
            <small>Chapter {k + 1}</small>
            <b>{x.tag}</b>
            <span>{x.who}</span>
          </button>
        ))}
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={i} className="l11-story-body" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3 }}>
          <div className="l11-story-text" aria-live="polite">
            <div className={`l11-story-scene is-${c.lang}`} aria-hidden="true">
              {c.scene}
            </div>
            <h4>{c.title}</h4>
            <ul className="l11-points">
              {c.points.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
            <Src code={c.code} label={`${c.file} · what ${c.who.toLowerCase()} adds`} />
          </div>
          <div className="l11-story-shop">
            <Mini html={page} scripts={i >= 2} title={`Riya’s bakery after chapter ${i + 1}`} height={300} url="riyas-bakery.in" />
            <div className="l11-story-nav">
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setI(i - 1)} disabled={i === 0}>
                ← Back
              </button>
              {i < 2 ? (
                <button type="button" className="btn btn-primary btn-sm" onClick={() => setI(i + 1)}>
                  Next chapter →
                </button>
              ) : (
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => setI(0)}>
                  ↺ Read again
                </button>
              )}
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
      {i === 2 && (
        <motion.div className="l11-story-end" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <p>
            <strong>The moral:</strong> a website needs all three. Take one away and see what happens:
          </p>
          <div className="l11-story-without">
            {without.map(([icon, t, d]) => (
              <div key={t}>
                <span aria-hidden="true">{icon}</span>
                <b>{t}</b>
                <small>{d}</small>
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  )
}


const nots = [
  ['🧮', 'Not a programming language', 'HTML can’t do maths, make decisions or repeat steps. It only describes content.'],
  ['🎨', 'Not for styling', 'Colours, fonts and layout come from CSS.'],
  ['⚡', 'Not for interactive features', 'Pop-ups, live totals and anything that reacts to clicks needs JavaScript.'],
]

export default function Intro() {
  return (
    <>
      <Section id="warmup" eyebrow="Warm-up" title="What is a web page made of?" intro="Pick a website, then flip it over to see what your browser really receives.">
        <Reveal>
          <PageOrCode />
        </Reveal>
      </Section>

      <Section id="what" eyebrow="Part 1 · What is HTML?" title="HTML: HyperText Markup Language" intro="Every web page starts as an HTML file. Tap each word to see what it means." tone="alt" steps={2}>
        <Reveal>
          <Words />
        </Reveal>
        <Step n={1}>
          <ul className="l11-points l11-big">
            <li>HTML is a language that uses tags to describe the structure of a page.</li>
            <li>It tells the browser what each piece of content is: a heading, a paragraph, a picture, a link.</li>
            <li>In 1991, Tim Berners-Lee at CERN created HTML to share and link research papers. Today we use HTML5.</li>
          </ul>
        </Step>
        <Callout step={2}>
          Every website and web app you build, including React apps, starts as an HTML file the browser opens first, usually called index.html.
        </Callout>
      </Section>

      <Section id="not" eyebrow="Part 2 · What HTML is not" title="HTML gives structure. It doesn’t style or think" intro="HTML has one job: describing content. Two other languages do the rest." steps={1}>
        <div className="card-grid three">
          {nots.map(([icon, t, d]) => (
            <Reveal key={t} className="card l11-not-card">
              <span className="l11-icon" aria-hidden="true">
                {icon}
                <i>✗</i>
              </span>
              <h4>{t}</h4>
              <p>{d}</p>
            </Reveal>
          ))}
        </div>
        <Step n={1}>
          <h3 className="sub">A story: Riya’s bakery goes online</h3>
          <p className="l11-lead">Every website is built by three helpers. Read each chapter and watch the shop change.</p>
          <Story />
        </Step>
      </Section>
    </>
  )
}
