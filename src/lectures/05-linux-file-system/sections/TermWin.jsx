/* One terminal look for every command example in Lecture 5, with the real Ubuntu prompt:
   student@laptop:~$  (user@computer in green, the folder in blue, as Ubuntu colours it). */

export function Prompt({ cwd = '~' }) {
  return (
    <span className="l5-tw-prompt">
      <span className="u">student@laptop</span>:<span className="d">{cwd}</span>$
    </span>
  )
}

/** One typed command line. cursor: show a blinking block after it (waiting for Enter). */
export function Cmd({ cwd, cursor, children }) {
  return (
    <p className="l5-tw-cmd">
      <Prompt cwd={cwd} /> {children}
      {cursor && <span className="l5-tw-cursor" aria-hidden="true" />}
    </p>
  )
}

/** One output line. kind: 'out' (default), 'err', 'dim' (a comment, not real output). */
export function Out({ kind = 'out', children }) {
  return <p className={`l5-tw-out is-${kind}`}>{children === '' ? ' ' : children}</p>
}

/** A terminal window: title bar with the three dots, then the lines. compact = smaller, for cards. */
/** onReset: show a ↺ Reset button in the title bar (for windows whose content changes as students click). */
export default function TermWin({ cwd = '~', title, compact = false, className = '', bodyRef, onReset, children, ...rest }) {
  return (
    <div className={`l5-tw ${compact ? 'is-compact' : ''} ${className}`} {...rest}>
      <p className="l5-tw-bar">
        <span className="l5-dots" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <span className="l5-tw-title">{title ?? `student@laptop: ${cwd}`}</span>
        {onReset && (
          <button
            type="button"
            className="l5-tty-reset"
            onClick={(e) => {
              e.stopPropagation()
              onReset()
            }}
          >
            ↺ Reset
          </button>
        )}
      </p>
      <div className="l5-tw-body" ref={bodyRef}>
        {children}
      </div>
    </div>
  )
}
