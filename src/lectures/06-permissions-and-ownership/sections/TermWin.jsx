/* One terminal look for every command example in Lecture 6 (same as Lecture 5), with the real Ubuntu prompt:
   student@laptop:~$  (user@computer in green, the folder in blue). As root the prompt ends in # instead of $. */

export function Prompt({ user = 'student', cwd = '~' }) {
  return (
    <span className="l6-tw-prompt">
      <span className="u">{user}@laptop</span>:<span className="d">{cwd}</span>
      {user === 'root' ? '#' : '$'}
    </span>
  )
}

/** One typed command line. */
export function Cmd({ user, cwd, children }) {
  return (
    <p className="l6-tw-cmd">
      <Prompt user={user} cwd={cwd} /> {children}
    </p>
  )
}

/** One output line. kind: 'out' (default), 'err', 'dim' (a comment, not real output). */
export function Out({ kind = 'out', children }) {
  return <p className={`l6-tw-out is-${kind}`}>{children === '' ? ' ' : children}</p>
}

/**
 * A terminal window: title bar with the three dots, then the lines.
 * lines (optional): ['$ cmd', 'output', '! error', '# comment'] as a quick way to fill it.
 */
export default function TermWin({ user = 'student', cwd = '~', title, compact = false, className = '', lines, children }) {
  return (
    <div className={`l6-tw ${compact ? 'is-compact' : ''} ${className}`}>
      <p className="l6-tw-bar">
        <span className="l6-dots" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <span>{title ?? `${user}@laptop: ${cwd}`}</span>
      </p>
      <div className="l6-tw-body">
        {lines?.map((l, i) =>
          l.startsWith('$ ') ? (
            <Cmd key={i} user={user} cwd={cwd}>
              {l.slice(2)}
            </Cmd>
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
