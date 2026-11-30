import { Reveal, Section, Step } from '../../../design-system'
import { PARTS } from './questions'
import Terminal from './Terminal'

/*
 * “Practice · Parts …” after each topic, so the whole lecture can be taught from this page (same pattern as Lectures 5 and 6):
 * 1. Run every command: click a command and it is typed and run in a live terminal.
 * 2. Practice in class: two questions, each with its own terminal, so they can be taken in any order.
 *    Each question has a use case, steps, visible tests that tick themselves, and the answer step by step behind a button.
 */
export default function InTerminal({ part }) {
  const p = PARTS[part]
  return (
    <Section
      id={p.id}
      eyebrow={`Practice · ${p.covers}`}
      title={p.title}
      intro="No Ubuntu needed: click a command to type and run it here, or type your own. Then try the practice in class."
      tone="red"
      steps={p.tasks.length}
    >
      <h3 className="sub">Run every command from {p.covers}</h3>
      <Reveal>
        <Terminal
          quick={p.quick}
          setup={p.setup}
          welcome={['Click a command above, or type one here. Tab completes names, ↑ repeats, help lists the commands.', ...(p.note ? [p.note] : [])]}
          label={`${p.covers} terminal: type a command`}
        />
      </Reveal>
      {p.tasks.map((t, k) => (
        <Step n={k + 1} key={t.title} className="l7-practice-q">
          {k === 0 && <h3 className="sub">Practice in class</h3>}
          <Terminal tasks={[t]} number={k + 1} setup={t.setup ?? p.setup} welcome={[]} label={`${p.covers}, question ${k + 1}: type a command`} />
        </Step>
      ))}
    </Section>
  )
}
