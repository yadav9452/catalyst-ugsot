/* nano and vim as pure functions (state, key) → state. Used by the trainers in Part 9 and by the practice terminals. */

export const nano0 = { open: true, buf: '', saved: null, stage: 'edit', exitAfter: false, msg: '[ New File ]', done: [] }
/** nano opened on a file: text is its current content, or null for a new file. */
export const nanoOpen = (text) => ({
  ...nano0,
  buf: text ?? '',
  saved: text ?? null,
  msg: text === null || text === undefined ? '[ New File ]' : `[ Read ${plural(linesOf(text))} ]`,
})
const linesOf = (t) => (t ? t.split('\n').length : 0)
const plural = (n) => `${n} line${n === 1 ? '' : 's'}`

/** nano as a pure function: (state, key) → new state. Keys: a character, Enter, Backspace, ^O, ^X, ^C, reopen. */
export function nanoKey(s, k) {
  if (k === 'reset') return nano0
  const tick = (g) => (s.done.includes(g) ? s.done : [...s.done, g])
  if (k === 'reopen') {
    const n = linesOf(s.saved)
    return { ...s, open: true, stage: 'edit', exitAfter: false, buf: s.saved ?? '', msg: s.saved === null ? '[ New File ]' : `[ Read ${plural(n)} ]` }
  }
  if (!s.open) return s
  const close = (extra = {}) => ({ ...s, open: false, stage: 'edit', exitAfter: false, done: tick('exit'), ...extra })
  if (s.stage === 'name') {
    if (k === 'Enter') {
      const next = { ...s, saved: s.buf, msg: `[ Wrote ${plural(linesOf(s.buf))} ]`, done: tick('enter') }
      return s.exitAfter ? { ...next, open: false, stage: 'edit', exitAfter: false, done: [...next.done.filter((g) => g !== 'exit'), 'exit'] } : { ...next, stage: 'edit' }
    }
    if (k === '^C') return { ...s, stage: 'edit', exitAfter: false, msg: '[ Cancelled ]' }
    return s
  }
  if (s.stage === 'ask') {
    if (k === 'y' || k === 'Y') return { ...s, stage: 'name', exitAfter: true, msg: '', done: tick('save') }
    if (k === 'n' || k === 'N') return close({ msg: 'not saved' })
    if (k === '^C') return { ...s, stage: 'edit', msg: '[ Cancelled ]' }
    return s
  }
  // editing
  if (k === '^O') return { ...s, stage: 'name', msg: '', done: tick('save') }
  if (k === '^X') return s.buf !== (s.saved ?? '') ? { ...s, stage: 'ask', msg: '' } : close()
  if (k === '^C') return { ...s, msg: `[ line ${linesOf(s.buf) || 1}/${linesOf(s.buf) || 1} (100%) ]` }
  if (k === 'Backspace') return { ...s, buf: s.buf.slice(0, -1), msg: '' }
  if (k === 'Enter') return { ...s, buf: s.buf + '\n', msg: '' }
  if (k.length === 1) return { ...s, buf: s.buf.length < 200 ? s.buf + k : s.buf, msg: '', done: tick('typed') }
  return s
}

export const nanoBottom = {
  edit: [
    ['^G', 'Help'],
    ['^O', 'Write Out'],
    ['^W', 'Where Is'],
    ['^K', 'Cut'],
    ['^T', 'Execute'],
    ['^C', 'Location'],
    ['^X', 'Exit'],
    ['^R', 'Read File'],
    ['^\\', 'Replace'],
    ['^U', 'Paste'],
    ['^J', 'Justify'],
    ['^/', 'Go To Line'],
  ],
  name: [
    ['^G', 'Help'],
    ['M-D', 'DOS Format'],
    ['M-A', 'Append'],
    ['^C', 'Cancel'],
    ['M-M', 'Mac Format'],
    ['M-P', 'Prepend'],
  ],
  ask: [
    [' Y', 'Yes'],
    [' N', 'No'],
    ['^C', 'Cancel'],
  ],
}

export const vim0 = { name: 'text.txt', mode: 'normal', buf: '', cmd: '', msg: '"text.txt" [New]', saved: null, done: [], shake: 0 }

/** vim opened on a file: text is its current content, or null for a new file. */
export const vimOpen = ({ name, text }) => ({
  ...vim0,
  name,
  buf: text ?? '',
  saved: text ?? null,
  msg: text === null || text === undefined ? `"${name}" [New]` : `"${name}" ${size(text)}`,
})

// vim reports lines and bytes, e.g. 1L, 12B (it adds a newline at the end of the last line).
const size = (t) => (t ? `${t.split('\n').length}L, ${new TextEncoder().encode(t).length + 1}B` : '0L, 0B')

/** vim as a pure function: (state, key) → new state. Keeps multi-key button presses correct. */
export function vimKey(s, k) {
  if (k === 'reset') return vim0
  const tick = (g) => (s.done.includes(g) ? s.done : [...s.done, g])
  if (k === 'reopen') return { ...s, mode: 'normal', buf: s.saved ?? '', msg: s.saved !== null ? `"${s.name}" ${size(s.saved)}` : `"${s.name}" [New]` }
  if (s.mode === 'closed') return s
  if (s.mode === 'normal') {
    if (k === 'i') return { ...s, mode: 'insert', msg: '-- INSERT --', done: tick('insert') }
    if (k === ':') return { ...s, mode: 'cmd', cmd: '' }
    if (k.length === 1 || k === 'Enter') return { ...s, shake: s.shake + 1, msg: 'In NORMAL mode keys are commands, not text. Press i to start typing.' }
    return s
  }
  if (s.mode === 'insert') {
    if (k === 'Escape') return { ...s, mode: 'normal', msg: '', done: tick('esc') }
    if (k === 'Backspace') return { ...s, buf: s.buf.slice(0, -1) }
    if (k === 'Enter') return { ...s, buf: s.buf + '\n' }
    if (k.length === 1) return { ...s, buf: s.buf.length < 200 ? s.buf + k : s.buf, done: tick('typed') }
    return s
  }
  // command line after ':'
  if (k === 'Escape') return { ...s, mode: 'normal', cmd: '' }
  if (k === 'Backspace') return s.cmd ? { ...s, cmd: s.cmd.slice(0, -1) } : { ...s, mode: 'normal' }
  if (k.length === 1) return { ...s, cmd: s.cmd + k }
  if (k !== 'Enter') return s
  const c = s.cmd
  const dirty = s.buf !== (s.saved ?? '')
  const wrote = `"${s.name}" ${s.saved === null ? '[New] ' : ''}${size(s.buf)} written`
  if (c === 'wq' || c === 'x') return { ...s, cmd: '', saved: s.buf, mode: 'closed', done: tick('saved'), msg: wrote }
  if (c === 'w') return { ...s, cmd: '', saved: s.buf, mode: 'normal', msg: wrote }
  if (c === 'q!') return { ...s, cmd: '', mode: 'closed', msg: 'Quit without saving.' }
  if (c === 'q')
    return dirty ? { ...s, cmd: '', mode: 'normal', msg: 'E37: No write since last change (add ! to override)' } : { ...s, cmd: '', mode: 'closed', msg: '' }
  return { ...s, cmd: '', mode: 'normal', msg: `E492: Not an editor command: ${c}` }
}

