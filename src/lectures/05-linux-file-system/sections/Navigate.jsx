import { Reveal, Section } from '../../../design-system'
import TermWin, { Cmd, Out } from './TermWin'

// Content follows The Linux Command Line (William Shotts), chapter 2.

// Each card: [command, question, what it does, terminal lines]. A line is ['$', command, folder] or ['>', output].
const three = [
  ['pwd', 'Where am I?', 'Shows the folder you are standing in.', [['$', 'pwd'], ['>', '/home/student']]],
  ['cd', 'Go somewhere', 'Moves you to another folder. Watch the prompt change.', [['$', 'cd /var/log'], ['$', '', '/var/log']]],
  ['ls', 'What’s here?', 'Lists the files and folders.', [['$', 'ls'], ['>', 'notes.txt  projects']]],
]

export default function Navigate() {
  return (
    <>
      <Section
        id="navigate"
        eyebrow="Part 5 · Moving around"
        title="pwd, cd, ls: your three compass commands"
        intro="Lost? pwd. Want to go somewhere? cd. Want to look around? ls."
        tone="alt"
      >
        <div className="l5-three">
          {three.map(([c, q, d, eg], i) => (
            <Reveal key={c} className="l5-three-card" delay={i * 0.1}>
              <p className="eyebrow">{q}</p>
              <code className="l5-big">{c}</code>
              <p>{d}</p>
              <TermWin compact className="l5-card-term">
                {eg.map(([k, t, cwd], j) =>
                  k === '$' ? (
                    <Cmd key={j} cwd={cwd} cursor={!t}>
                      {t}
                    </Cmd>
                  ) : (
                    <Out key={j}>{t}</Out>
                  ),
                )}
              </TermWin>
            </Reveal>
          ))}
        </div>
      </Section>
    </>
  )
}
