import { motion } from 'framer-motion'
import { useState } from 'react'
import { Reveal, Section } from '../../../design-system'

const cases = [
  ['The page shows cafÃ© instead of café', 'The file has no charset, so the browser reads the letters the wrong way.', 'Add <meta charset="UTF-8"> at the top of <head>'],
  ['The browser tab just says index.html', 'The page has no title.', 'Add <title>…</title> inside <head>'],
  ['Everything after one word is bold', 'A <strong> was never closed, so it runs to the end.', 'Add the missing </strong>'],
  ['A broken picture icon appears', 'The src file name or folder is wrong (catt.jpg).', 'Fix the src. Good alt text tells users what should be there'],
  ['The link text can’t be clicked', 'The href is missing or misspelt: herf="…".', '<a href="https://…">'],
  ['A visitor read your TODO note', 'Comments are hidden on the page, but View source shows them.', 'Never put secrets or private notes in comments'],
  ['Double-clicking the file opens Notepad', 'Windows saved it as index.html.txt and hides the .txt.', 'In File Explorer: View → Show → File name extensions, then rename it'],
]

function Flip({ c, i }) {
  const [flip, setFlip] = useState(false)
  return (
    <Reveal delay={i * 0.05}>
      <button type="button" className="l11-flip" onClick={() => setFlip(!flip)} aria-pressed={flip}>
        <motion.span className="l11-flip-inner" animate={{ rotateY: flip ? 180 : 0 }} transition={{ duration: 0.5 }}>
          <span className="l11-flip-front" aria-hidden={flip}>
            <span className="l11-flip-err">{c[0]}</span>
            <small>Tap for the fix</small>
          </span>
          <span className="l11-flip-back" aria-hidden={!flip}>
            <span>{c[1]}</span>
            <code>{c[2]}</code>
          </span>
        </motion.span>
      </button>
    </Reveal>
  )
}

export default function DevLife() {
  return (
    <Section id="dev" eyebrow="Developer life" title="First-day HTML bugs, and their fixes" intro="Every developer has met these. Read the problem, guess the cause, then flip the card." tone="alt">
      <div className="l11-flips">
        {cases.map((c, i) => (
          <Flip key={c[0]} c={c} i={i} />
        ))}
      </div>
    </Section>
  )
}
