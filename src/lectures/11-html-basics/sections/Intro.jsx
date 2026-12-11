import { AnimatePresence, motion } from 'framer-motion'
import { useState } from 'react'
import { Callout, HtmlCode, Reveal, Section, Step } from '../../../design-system'
import Mini, { Src } from './Mini'

/* ---------- Warm-up: X-ray a web page to find its HTML skeleton ---------- */

// h = row height in px. The page layer and the X-ray layer use the same rows, so each tag sits right under its content.
const sites = [
  {
    k: 'video',
    icon: '▶️',
    name: 'A video site',
    url: 'watch.example.com',
    rows: [
      { el: 'img', h: 120, text: '▶  Learn HTML in 10 minutes', code: '<img src="lesson.jpg" alt="Lesson video">', what: 'a picture' },
      { el: 'h2', h: 92, text: 'Learn HTML in 10 minutes', code: '<h2>Learn HTML in 10 minutes</h2>', what: 'a heading' },
      { el: 'p', h: 64, text: '1.2M views · 2 days ago', code: '<p>1.2M views · 2 days ago</p>', what: 'a paragraph' },
      { el: 'btn', h: 64, text: 'Subscribe', code: '<button>Subscribe</button>', what: 'a button' },
    ],
  },
  {
    k: 'shop',
    icon: '🛒',
    name: 'An online shop',
    url: 'shop.example.com',
    rows: [
      { el: 'img', h: 120, text: '👟', code: '<img src="shoes.jpg" alt="Running shoes">', what: 'a picture' },
      { el: 'h2', h: 60, text: 'Running Shoes', code: '<h2>Running Shoes</h2>', what: 'a heading' },
      { el: 'p', h: 64, text: '₹2,499 · ⭐ 4.5', code: '<p>₹2,499 · ⭐ 4.5</p>', what: 'a paragraph' },
      { el: 'btn', h: 64, text: 'Add to cart', code: '<button>Add to cart</button>', what: 'a button' },
    ],
  },
  {
    k: 'login',
    icon: '🔐',
    name: 'A login page',
    url: 'login.example.com',
    rows: [
      { el: 'h2', h: 64, text: 'Sign in', code: '<h2>Sign in</h2>', what: 'a heading' },
      { el: 'input', h: 60, text: 'Email', code: '<input type="email">', what: 'a box to type in' },
      { el: 'input', h: 60, text: '••••••••', code: '<input type="password">', what: 'a box to type in' },
      { el: 'btn', h: 64, text: 'Log in', code: '<button>Log in</button>', what: 'a button' },
      { el: 'a', h: 64, text: 'Forgot password?', code: '<a href="/reset">Forgot password?</a>', what: 'a link' },
    ],
  },
]

const BAND = 80 // X-ray window height in px

function XRay() {
  const [site, setSite] = useState('video')
  const [y, setY] = useState(null) // scanner centre in px from the top of the page, null = not scanned yet
  const [found, setFound] = useState([])
  const [all, setAll] = useState(false)
  const s = sites.find((x) => x.k === site)
  const H = s.rows.reduce((t, r) => t + r.h, 0)
  const tops = s.rows.map((_, i) => s.rows.slice(0, i).reduce((t, r) => t + r.h, 0))
  const at = y === null ? -1 : tops.findLastIndex((t) => t <= y)
  const rows = `${s.rows.map((r) => `${r.h}px`).join(' ')}`

  const scan = (v) => {
    const ny = Math.max(0, Math.min(H - 1, Math.round(v)))
    const i = tops.findLastIndex((t) => t <= ny)
    setY(ny)
    setAll(false)
    setFound((f) => (f.includes(i) ? f : [...f, i]))
  }
  const pick = (k) => {
    setSite(k)
    setY(null)
    setFound([])
    setAll(false)
  }
  // Mouse: hover scans. Touch/pen: tap scans (dragging still scrolls the page).
  const fromPointer = (e) => scan(e.clientY - e.currentTarget.getBoundingClientRect().top)

  const n = s.rows.length
  const r = s.rows[at]
  let msg
  if (all) msg = `This is the whole skeleton: all ${n} pieces of the page are HTML tags.`
  else if (!r) msg = 'Move the X-ray over the page (or tap it) to see the HTML bones underneath.'
  else if (found.length === n) msg = `You found all ${n} bones! Under the X-ray: ${r.code.match(/<\w+/)[0]}>, ${r.what}. Every web page has an HTML skeleton like this.`
  else msg = `Under the X-ray: ${r.code.match(/<\w+/)[0]}>, ${r.what}. Bones found: ${found.length} / ${n}.`

  return (
    <div className="l11-warm">
      <div className="l11-chips" role="group" aria-label="Pick a website">
        {sites.map((x) => (
          <button key={x.k} type="button" className={`l11-chip ${site === x.k ? 'is-on' : ''}`} aria-pressed={site === x.k} onClick={() => pick(x.k)}>
            <span aria-hidden="true">{x.icon}</span> {x.name}
          </button>
        ))}
      </div>
      <div className="l11-win l11-xr-win">
        <div className="l11-win-bar" aria-hidden="true">
          <span className="l11-win-dots">
            <i />
            <i />
            <i />
          </span>
          <span className="l11-win-url">🔒 {s.url}</span>
        </div>
        <div
          className="l11-xr-stage"
          style={{ height: H, '--y': `${y ?? -BAND}px`, '--band': `${BAND / 2}px` }}
          onPointerMove={(e) => e.pointerType === 'mouse' && fromPointer(e)}
          onPointerDown={fromPointer}
        >
          <div className="l11-xr-page" style={{ gridTemplateRows: rows }}>
            {s.rows.map((x) => (
              <div key={x.code} className="l11-xr-row">
                <span className={`l11-xr-${x.el}`}>{x.text}</span>
              </div>
            ))}
          </div>
          <div className={`l11-xr-ray ${all ? 'is-all' : ''}`} style={{ gridTemplateRows: rows }} aria-hidden="true">
            {s.rows.map((x) => (
              <div key={x.code} className="l11-xr-row">
                <code>
                  <HtmlCode code={x.code} />
                </code>
              </div>
            ))}
          </div>
          {y !== null && !all && (
            <div className="l11-xr-bar" aria-hidden="true">
              <span>🩻 X-ray</span>
            </div>
          )}
        </div>
      </div>
      <div className="l11-xr-tools">
        <label className="l11-xr-slide">
          <span>Move the X-ray ↓</span>
          <input type="range" min={0} max={H - 1} step={10} value={y ?? 0} onChange={(e) => scan(+e.target.value)} />
        </label>
        <button type="button" className={`l11-chip ${all ? 'is-on' : ''}`} aria-pressed={all} onClick={() => setAll(!all)}>
          🦴 Show the whole skeleton
        </button>
      </div>
      <p className="l11-msg" aria-live="polite">
        {msg}
      </p>
    </div>
  )
}

/* ---------- Part 1: HTML = HyperText + Markup + Language, each word with its own demo ---------- */

const words = [
  {
    k: 'hyper',
    word: 'HyperText',
    caps: [0, 5],
    short: 'Text with links',
    points: ['Normal text just sits there.', 'HyperText has links: click one and you jump to another page.', 'Pages joined by links all over the world make the World Wide Web.'],
  },
  {
    k: 'markup',
    word: 'Markup',
    caps: [0],
    short: 'Tags that label each piece',
    points: ['You wrap each piece of text in tags, like <h1> and </h1>.', 'The tag says what the piece is: a heading, a paragraph, a link.', 'Without tags, the browser shows everything as one plain line.'],
  },
  {
    k: 'lang',
    word: 'Language',
    caps: [0],
    short: 'Rules every browser follows',
    points: ['HTML has a fixed set of tags and rules for writing them.', 'Chrome, Edge, Firefox and Safari all follow the same rules.', 'So one HTML file works in every browser, on every device.'],
  },
]

const back = '<a href="index.html">← Back to my notes</a>'
const htPages = {
  index: { url: 'index.html', code: '<h1>My notes</h1>\n<p>HTML was born at <a href="cern.html">CERN</a>.</p>\n<p>See <a href="first.html">the first website</a>.</p>' },
  cern: { url: 'cern.html', code: `<h1>CERN</h1>\n<p>A science lab in Switzerland.</p>\n${back}` },
  first: { url: 'first.html', code: `<h1>The first website</h1>\n<p>Made in 1991. It explained the web.</p>\n${back}` },
}

function HyperDemo() {
  const [page, setPage] = useState('index')
  const [jumps, setJumps] = useState(0)
  const go = (p) => {
    setPage(p)
    setJumps((j) => j + 1)
  }
  const link = (to, text) => (
    <button type="button" className="l11-ht-a" onClick={() => go(to)}>
      {text}
    </button>
  )
  const p = htPages[page]
  return (
    <div className="l11-demo">
      <div className="l11-win">
        <div className="l11-win-bar">
          <span className="l11-win-dots" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <span className="l11-win-url">🔒 {p.url}</span>
        </div>
        <div className="l11-ht-page">
          {page === 'index' && (
            <>
              <h4>My notes</h4>
              <p>HTML was born at {link('cern', 'CERN')}.</p>
              <p>See {link('first', 'the first website')}.</p>
            </>
          )}
          {page === 'cern' && (
            <>
              <h4>CERN</h4>
              <p>A science lab in Switzerland.</p>
              <p>{link('index', '← Back to my notes')}</p>
            </>
          )}
          {page === 'first' && (
            <>
              <h4>The first website</h4>
              <p>Made in 1991. It explained the web.</p>
              <p>{link('index', '← Back to my notes')}</p>
            </>
          )}
        </div>
      </div>
      <Src code={p.code} label={p.url} sm />
      <p className="l11-msg" aria-live="polite">
        {jumps === 0
          ? 'Click a blue link in the page.'
          : page === 'index'
            ? `Back home after ${jumps} jumps. Links join pages into a web.`
            : `You jumped to ${p.url} by clicking a link. That jump is the “hyper” in HyperText.`}
      </p>
    </div>
  )
}

const pieces = [
  { tag: 'h1', text: 'My Blog', what: 'a heading' },
  { tag: 'p', text: 'Welcome to my blog.', what: 'a paragraph' },
  { tag: 'a', attr: ' href="post.html"', text: 'Read my first post', what: 'a link' },
]

function MarkupDemo() {
  const [on, setOn] = useState([])
  const html = pieces.map((x) => (on.includes(x.tag) ? `<${x.tag}${x.attr ?? ''}>${x.text}</${x.tag}>` : x.text)).join('\n')
  const last = pieces.find((x) => x.tag === on.at(-1))
  return (
    <div className="l11-demo">
      <div className="l11-chips" role="group" aria-label="Add tags">
        {pieces.map((x) => (
          <button key={x.tag} type="button" className={`l11-chip l11-tagbtn ${on.includes(x.tag) ? 'is-on' : ''}`} aria-pressed={on.includes(x.tag)} onClick={() => setOn((o) => (o.includes(x.tag) ? o.filter((t) => t !== x.tag) : [...o, x.tag]))}>
            {on.includes(x.tag) ? '✓' : '+'} &lt;{x.tag}&gt;
          </button>
        ))}
      </div>
      <div className="l11-pair">
        <Src code={html} sm />
        <Mini html={html} title="The blog, as the browser shows it" height={150} />
      </div>
      <p className="l11-msg" aria-live="polite">
        {on.length === 0
          ? 'No tags yet, so the browser runs everything into one line. Add the tags one by one.'
          : on.length === pieces.length
            ? 'Every piece is marked up. Now the browser knows what each one is.'
            : `<${last.tag}> marks “${last.text}” as ${last.what}. Add the other tags too.`}
      </p>
    </div>
  )
}

const LANG_HTML = '<h1>Riya’s Portfolio</h1>\n<p>I build websites.</p>\n<a href="contact.html">Contact me</a>'
const devices = [
  { k: 'laptop', icon: '💻', name: 'Laptop', browser: 'Chrome' },
  { k: 'tablet', icon: '📟', name: 'Tablet', browser: 'Firefox' },
  { k: 'phone', icon: '📱', name: 'Phone', browser: 'Safari' },
]

function LangDemo() {
  const [d, setD] = useState('laptop')
  const dev = devices.find((x) => x.k === d)
  return (
    <div className="l11-demo">
      <div className="l11-chips" role="group" aria-label="Pick a device">
        {devices.map((x) => (
          <button key={x.k} type="button" className={`l11-chip ${d === x.k ? 'is-on' : ''}`} aria-pressed={d === x.k} onClick={() => setD(x.k)}>
            <span aria-hidden="true">{x.icon}</span> {x.name}
          </button>
        ))}
      </div>
      <div className="l11-pair">
        <Src code={LANG_HTML} sm />
        <div className={`l11-dev is-${d}`}>
          <Mini html={LANG_HTML} title={`The page in ${dev.browser} on a ${dev.name.toLowerCase()}`} height={150} url={`${dev.browser} · index.html`} />
        </div>
      </div>
      <p className="l11-msg" aria-live="polite">
        The same index.html in {dev.browser} on a {dev.name.toLowerCase()}: same heading, same paragraph, same link. Every browser follows the same HTML rules.
      </p>
    </div>
  )
}

const demos = { hyper: HyperDemo, markup: MarkupDemo, lang: LangDemo }

function Words() {
  const [k, setK] = useState('hyper')
  const w = words.find((x) => x.k === k)
  const Demo = demos[k]
  return (
    <div className="l11-words">
      <div className="l11-eq" role="group" aria-label="HTML stands for: tap each word">
        <span className="l11-eq-html">HTML</span>
        <span className="l11-eq-op" aria-hidden="true">=</span>
        {words.map((x, i) => (
          <span key={x.k} className="l11-eq-term">
            {i > 0 && (
              <span className="l11-eq-op" aria-hidden="true">
                +
              </span>
            )}
            <button type="button" className={`l11-word ${k === x.k ? 'is-on' : ''}`} aria-pressed={k === x.k} onClick={() => setK(x.k)}>
              <strong>{[...x.word].map((c, j) => (x.caps.includes(j) ? <span key={j} className="l11-first">{c}</span> : c))}</strong>
              <small>{x.short}</small>
            </button>
          </span>
        ))}
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={w.k} className="l11-word-card" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
          <div>
            <h3 className="l11-word-title">
              {w.word}: <span>{w.short.toLowerCase()}</span>
            </h3>
            <ul className="l11-points">
              {w.points.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </div>
          <Demo />
        </motion.div>
      </AnimatePresence>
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
      <Section id="warmup" eyebrow="Warm-up" title="What is a web page made of?" intro="Every web page has a skeleton you can’t see. Pick a website, then move the X-ray over it to find its HTML bones.">
        <Reveal>
          <XRay />
        </Reveal>
      </Section>

      <Section id="what" eyebrow="Part 1 · What is HTML?" title="HTML: HyperText Markup Language" intro="Every web page starts as an HTML file. The name is three words: tap each one and try it." tone="alt" steps={2}>
        <Reveal>
          <Words />
        </Reveal>
        <Step n={1}>
          <ul className="l11-points l11-big">
            <li>HTML is a markup language, not a programming language: it uses tags to describe the structure of a page.</li>
            <li>Tags tell the browser what each piece of content is: a heading, a paragraph, a picture, a link.</li>
            <li>In 1991, Tim Berners-Lee at CERN created HTML to share and link research papers. Today we use HTML5.</li>
          </ul>
        </Step>
        <Callout step={2}>
          Every website and web app you build, including React apps, starts as an HTML file the browser opens first, usually called index.html.
        </Callout>
      </Section>

      <Section id="not" eyebrow="Part 2 · What HTML is not" title="HTML gives structure. It doesn’t style or think" intro={<>HTML has one job: <strong className="l11-hl">describing content</strong>. Two other languages do the rest.</>} steps={1}>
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
