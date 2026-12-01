/*
 * “The commands” block at the start of each part (right under the heading, before the live terminal):
 * each command once, in colour, with one plain line saying what it does.
 * Colours match the Part 4 shape: k0 = command (green), k1 = -option (amber), k2 = argument (blue).
 * A command is written as a string; words are coloured by position: first = command, -x = option, the rest = argument.
 */

function Colored({ text }) {
  const words = text.split(' ')
  return words.map((w, i) => (
    <span key={i}>
      <span className={i === 0 || (i === 1 && words[0] === 'sudo') ? 'k0' : w.startsWith('-') ? 'k1' : 'k2'}>{w}</span>
      {i < words.length - 1 ? ' ' : ''}
    </span>
  ))
}

/** rows: [['nano notes.txt', 'What it does'], …]: each command once, with what it does. */
export default function CmdSyntax({ rows }) {
  return (
    <div className="l5-cmdsyn">
      <h3 className="sub l5-cmdsyn-head">The commands</h3>
      <dl className="l5-ca-say l5-ed-say">
        {rows.map(([c, say]) => (
          <div key={c}>
            <dt>
              <Colored text={c} />
            </dt>
            <dd>{say}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
