import { useState } from 'react'
import { Callout, Reveal, Section, Step } from '../../../design-system'
import Mini, { Src } from './Mini'

const LINES = ['<h1>Summer Sale</h1>', '<p>50% off everything!</p>', '<p>Sale ends Sunday.</p>', '<button>Shop now</button>']

function CommentOut() {
  const [off, setOff] = useState([])
  const [block, setBlock] = useState(false)
  const toggle = (i) => (setBlock(false), setOff(off.includes(i) ? off.filter((x) => x !== i) : [...off, i]))
  const code = block
    ? [LINES[0], '<!--', '  ' + LINES[1], '  ' + LINES[2], '-->', LINES[3]]
    : LINES.map((l, i) => (off.includes(i) ? `<!-- ${l} -->` : l))
  const hidden = block ? 2 : off.length
  return (
    <div className="l11-cmt">
      <div className="l11-cmt-lines" role="group" aria-label="Comment out a line">
        {LINES.map((l, i) => {
          const on = block ? i === 1 || i === 2 : off.includes(i)
          return (
            <button key={l} type="button" className={`l11-cmt-line ${on ? 'is-off' : ''}`} aria-pressed={on} onClick={() => toggle(i)}>
              <span aria-hidden="true">{on ? '💬' : '👁'}</span> {on ? `<!-- ${l} -->` : l}
            </button>
          )
        })}
        <button type="button" className="btn btn-ghost btn-sm" aria-pressed={block} onClick={() => (setOff([]), setBlock(!block))}>
          {block ? 'Undo the multi-line comment' : 'Hide lines 2–3 with one multi-line comment'}
        </button>
      </div>
      <div className="l11-cmt-side">
        <Src code={code.join('\n')} />
        <Mini html={code.join("\n")} title="Page with comments" height={210} />
      </div>
      <p className="l11-msg" aria-live="polite">
        {hidden === 0 ? 'Tap a line to turn it into a comment.' : `${hidden} line${hidden > 1 ? 's are' : ' is'} now a comment: still in the file, but not on the page.`}
      </p>
    </div>
  )
}

const kinds = [
  ['Single-line', '<!-- Navigation starts here -->', 'A label for the code below it.'],
  ['Inline', '<p>Price: ₹499 <!-- update in May --></p>', 'A short note on the same line as code.'],
  ['Multi-line', '<!--\n  Old banner, kept for later:\n  <p>Diwali offer</p>\n-->', 'Longer notes, or several lines of code hidden at once.'],
]

export default function Comments() {
  return (
    <Section id="comments" eyebrow="Part 10 · Comments" title="Comments: notes the browser skips" intro="A comment is text in your file that the page never shows." steps={1}>
      <Reveal>
        <div className="l11-cmt-syntax">
          <code>
            <b>&lt;!--</b> Your comment goes here <b>--&gt;</b>
          </code>
        </div>
        <ul className="l11-points">
          <li>Start with &lt;!-- and end with --&gt;.</li>
          <li>Use comments to explain code to your team, or to your future self.</li>
          <li>You can also “comment out” code to hide it without deleting it.</li>
        </ul>
      </Reveal>
      <Reveal>
        <CommentOut />
      </Reveal>
      <Step n={1}>
        <h3 className="sub">Three ways to write a comment</h3>
        <div className="card-grid three">
          {kinds.map(([t, c, d]) => (
            <div key={t} className="card">
              <h4>{t}</h4>
              <Src code={c} sm label={null} />
              <p>{d}</p>
            </div>
          ))}
        </div>
        <Callout label="Watch out">Comments are hidden on the page, not secret. Anyone can read them with View source, so never put passwords or private notes in them.</Callout>
      </Step>
    </Section>
  )
}
