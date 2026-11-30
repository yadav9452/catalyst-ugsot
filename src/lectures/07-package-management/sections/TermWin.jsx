import { useMemo } from 'react'
import { freshState, run } from './aptSim'

/* One terminal look for every command example in Lecture 7 (same as Lectures 5 and 6), with the real Ubuntu prompt:
   student@laptop:~$  (user@computer in green, the folder in blue). */

export function Prompt({ cwd = '~' }) {
  return (
    <span className="l7-tw-prompt">
      <span className="u">student@laptop</span>:<span className="d">{cwd}</span>$
    </span>
  )
}

/** One typed command line. */
export function Cmd({ children }) {
  return (
    <p className="l7-tw-cmd">
      <Prompt /> {children}
    </p>
  )
}

/** One output line. kind: 'out' (default), 'ok', 'err', 'warn', 'dim' (a comment, not real output). */
export function Out({ kind = 'out', children }) {
  return <p className={`l7-tw-out is-${kind}`}>{children === '' ? ' ' : children}</p>
}

/**
 * A terminal window: title bar with the three dots, then the lines.
 * lines (optional): ['$ cmd', 'output', '! error', '# comment'] as a quick way to fill it.
 */
export default function TermWin({ title = 'student@laptop: ~', compact = false, className = '', lines, children }) {
  return (
    <div className={`l7-tw ${compact ? 'is-compact' : ''} ${className}`}>
      <p className="l7-tw-bar">
        <span className="l7-dots" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <span>{title}</span>
      </p>
      <div className="l7-tw-body">
        {lines?.map((l, i) =>
          l.startsWith('$ ') ? (
            <Cmd key={i}>{l.slice(2)}</Cmd>
          ) : l.startsWith('# ') ? (
            <Out key={i} kind="dim">
              {l}
            </Out>
          ) : l.startsWith('! ') ? (
            <Out key={i} kind="err">
              {l.slice(2)}
            </Out>
          ) : (
            <Out key={i}>{l}</Out>
          ),
        )}
        {children}
      </div>
    </div>
  )
}

/* Lines the simulator adds to help in its own terminal, but which a real Ubuntu never prints. */
const simNote = (l) => l.k === 'dim' && l.t.startsWith('(')
const NOISE = /^(Get:\d|Hit:\d|Unpacking |Selecting previously|Preparing to unpack|\(Reading database|Processing triggers)/

/**
 * A terminal window filled by the real simulator: prep runs first (not shown), then each command in cmds is shown with its output.
 * short: hide download and unpack lines, so long installs fit in a few lines.
 */
export function SimWin({ prep = [], cmds, short = false, className = '', setup, askSudo = false }) {
  const lines = useMemo(() => {
    let st = { ...(setup ? setup(freshState()) : freshState()), sudoAsked: true }
    for (const c of prep) st = run(c, st).state
    // askSudo: show the “[sudo] password for student:” line, as on a real first sudo.
    if (askSudo) st = { ...st, sudoAsked: false }
    const out = []
    for (const c of cmds) {
      const r = run(c, st)
      st = r.state
      out.push({ cmd: c, lines: r.out.filter((l) => !simNote(l) && !(short && NOISE.test(l.t))) })
    }
    return out
  }, [prep, cmds, short, setup, askSudo])
  return (
    <TermWin className={className}>
      {lines.map((x, i) => (
        <div key={i}>
          <Cmd>{x.cmd}</Cmd>
          {x.lines.map((l, k) => (
            <Out key={k} kind={l.k}>
              {l.t}
            </Out>
          ))}
        </div>
      ))}
    </TermWin>
  )
}

/** The usual layout for one command: a bold “what it does” line and a short explanation, with the real terminal beside it. */
export function SimPair({ main, children, ...sim }) {
  return (
    <div className="l7-two l7-two-top l7-pair">
      <div>
        <p className="l7-main">{main}</p>
        {children && <p className="l7-lead">{children}</p>}
      </div>
      <SimWin {...sim} />
    </div>
  )
}
