import { HtmlEditor, Reveal, Section, Step } from '../../../design-system'
import { PARTS } from './questions'

/*
 * A red “Practice” section after each topic, the same pattern as the Linux lectures' InTerminal.jsx:
 * 1. Try every example: click one and it loads into a live HTML editor.
 * 2. Practice in class: two questions, each with its own editor, so they can be taken in any order.
 *    Each question has a use case, steps, “You should see”, tests that run on “Check solution” and the answer step by step.
 */
export default function InEditor({ part }) {
  const p = PARTS[part]
  return (
    <Section
      id={p.id}
      eyebrow="Practice"
      title={p.title}
      intro="No setup needed: this editor works like VS Code and a browser side by side. Try the examples, then the practice in class."
      tone="red"
      steps={p.tasks.length}
    >
      <h3 className="sub">Try every example</h3>
      <Reveal>
        <HtmlEditor initial={p.examples[0][1]} examples={p.examples} label={`${p.title}: examples editor`} />
      </Reveal>
      {p.tasks.map((t, k) => (
        <Step n={k + 1} key={t.title} className="l11-practice-q">
          {k === 0 && <h3 className="sub">Practice in class</h3>}
          <HtmlEditor initial={t.initial} question={t} number={k + 1} rows={14} label={`Question ${k + 1}, ${t.title}: edit the HTML`} />
        </Step>
      ))}
    </Section>
  )
}
