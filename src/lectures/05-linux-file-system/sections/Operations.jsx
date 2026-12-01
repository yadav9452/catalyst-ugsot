import { AnimatePresence, motion } from 'framer-motion'
import { useState } from 'react'
import { Reveal, Section } from '../../../design-system'
import { Prompt } from './TermWin'

// The plan for Parts 5–11, mostly in the order of The Linux Command Line (William Shotts), chapters 2–4.
// Create (Part 7) comes before Name things well (Part 8), at the user's request (1 Dec 2026). Keep in step with the page order.
const jobs = [
  { icon: '🧭', job: 'Move around', do: 'Go from folder to folder', gui: 'Double-click a folder', cmds: ['pwd', 'cd', 'ls'], eg: 'cd projects', part: 5, id: 'navigate' },
  { icon: '👀', job: 'Look around & inside', do: 'See what’s in a folder and read files', gui: 'Switch to “Details” view, open a file to read it', cmds: ['ls -l', 'ls -a', 'cat', 'less'], eg: 'less /var/log/syslog', part: 6, id: 'look' },
  { icon: '➕', job: 'Create', do: 'Make new folders and files', gui: 'New folder, New file', cmds: ['mkdir', 'touch', 'echo >'], eg: 'mkdir -p site/css', part: 7, id: 'mkdir' },
  { icon: '🏷', job: 'Name things well', do: 'Pick names the terminal likes', gui: 'Type a name when you save', cmds: ['no spaces', 'a-z 0-9 . - _'], eg: 'my-project', part: 8, id: 'names' },
  { icon: '✏️', job: 'Edit', do: 'Change what’s inside a file', gui: 'Open in Notepad or TextEdit', cmds: ['nano', 'vim'], eg: 'nano notes.txt', part: 9, id: 'editors' },
  { icon: '✳️', job: 'Pick many at once', do: 'Choose lots of files with one pattern', gui: 'Ctrl + click lots of files (Mac: Cmd + click)', cmds: ['*', '?', '[ ]'], eg: 'ls *.html', part: 10, id: 'wildcards' },
  { icon: '📋', job: 'Copy, move, rename, delete', do: 'Organise and clean up your files', gui: 'Copy-paste, drag, rename, Delete key', cmds: ['cp', 'mv', 'rm'], eg: 'cp -r site backup', part: 11, id: 'file-ops' },
]

export default function Operations() {
  const [on, setOn] = useState(0)
  const j = jobs[on]
  return (
    <Section
      id="operations"
      eyebrow="File management · The plan"
      title="What can you do with files?"
      intro="Everything you do in File Explorer or Finder has a terminal command. Here are the seven jobs, one part each. Tap a job."
      tone="rose"
    >
      <Reveal>
        <div className="l5-opmap">
          <div className="l5-opmap-grid" role="tablist" aria-label="File management jobs">
            {jobs.map((x, i) => (
              <button
                key={x.job}
                type="button"
                role="tab"
                aria-selected={on === i}
                className={`l5-opmap-card ${on === i ? 'is-on' : ''}`}
                onClick={() => setOn(i)}
              >
                <span className="l5-opmap-icon" aria-hidden="true">
                  {x.icon}
                </span>
                <strong>{x.job}</strong>
                <span className="l5-opmap-do">{x.do}</span>
                <small>Part {x.part}</small>
              </button>
            ))}
          </div>
          <AnimatePresence mode="wait">
            <motion.div
              key={j.job}
              className="l5-opmap-panel"
              role="tabpanel"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
            >
              <div className="l5-opmap-side">
                <p className="eyebrow">In File Explorer / Finder</p>
                <p className="l5-opmap-gui">{j.gui}</p>
              </div>
              <span className="l5-opmap-arrow" aria-hidden="true">
                →
              </span>
              <div className="l5-opmap-side is-term">
                <p className="eyebrow">In the terminal</p>
                <div className="l5-opmap-cmds">
                  {j.cmds.map((c) => (
                    <code key={c}>{c}</code>
                  ))}
                </div>
                <p className="l5-opmap-eg">
                  <Prompt /> {j.eg}
                </p>
              </div>
              <a className="btn btn-primary btn-sm l5-opmap-go" href={`#${j.id}`}>
                Go to Part {j.part} ↓
              </a>
            </motion.div>
          </AnimatePresence>
        </div>
      </Reveal>
    </Section>
  )
}
