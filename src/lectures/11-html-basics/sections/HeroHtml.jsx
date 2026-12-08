import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { HtmlCode } from '../../../design-system'

const LINES = [
  ['<h1>Hi, I’m Riya</h1>', 'h1'],
  ['<p>I build websites.</p>', 'p'],
  ['<img src="me.jpg" alt="Riya">', 'img'],
  ['<button>Hire me</button>', 'button'],
]

/** Lecture 11 opening picture: each line of HTML typed on the left appears as a real element on the right. */
export default function HeroHtml() {
  const still = useReducedMotion()
  const [n, setN] = useState(still ? LINES.length : 0)
  useEffect(() => {
    if (still) return
    const t = setTimeout(() => setN((x) => (x >= LINES.length + 2 ? 0 : x + 1)), n === 0 ? 700 : 1300)
    return () => clearTimeout(t)
  }, [n, still])
  const shown = LINES.slice(0, Math.min(n, LINES.length))
  const has = (t) => shown.some(([, k]) => k === t)

  return (
    <figure className="l11-hero" aria-label="Four lines of HTML on the left become a heading, a paragraph, a photo and a button on the right">
      <div className="l11-hero-ed" aria-hidden="true">
        <div className="l11-hero-bar">
          <i />
          <i />
          <i />
          <span>index.html</span>
        </div>
        <pre>
          {shown.map(([c], i) => (
            <motion.span key={c} className="l11-hero-line" initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}>
              <b>{i + 1}</b>
              <HtmlCode code={c} />
            </motion.span>
          ))}
          {n < LINES.length && (
            <span className="l11-hero-line">
              <b>{shown.length + 1}</b>
              <span className="l11-cursor">▍</span>
            </span>
          )}
        </pre>
      </div>
      <motion.div className="l11-hero-arrow" aria-hidden="true" animate={still ? {} : { x: [0, 6, 0] }} transition={{ repeat: Infinity, duration: 1.4 }}>
        →
      </motion.div>
      <div className="l11-hero-br" aria-hidden="true">
        <div className="l11-hero-bar is-light">
          <i />
          <i />
          <i />
          <span>Riya’s site</span>
        </div>
        <div className="l11-hero-page">
          <AnimatePresence>
            {has('h1') && (
              <motion.h3 key="h1" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                Hi, I’m Riya
              </motion.h3>
            )}
            {has('p') && (
              <motion.p key="p" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                I build websites.
              </motion.p>
            )}
            {has('img') && (
              <motion.span key="img" className="l11-hero-photo" initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}>
                👩‍💻
              </motion.span>
            )}
            {has('button') && (
              <motion.span key="btn" className="l11-hero-btn" initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}>
                Hire me
              </motion.span>
            )}
          </AnimatePresence>
        </div>
      </div>
    </figure>
  )
}
