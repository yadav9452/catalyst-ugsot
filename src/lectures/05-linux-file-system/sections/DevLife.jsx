import { motion } from 'framer-motion'
import { useState } from 'react'
import { Reveal, Section } from '../../../design-system'

// [what you typed, what you saw, why it happened, the fix]
const cases = [
  ['$ cd My Projects', 'bash: cd: too many arguments', 'The space splits the name into two words: My and Projects.', 'cd "My Projects"  (better: name it my-projects)'],
  ['$ cat app.log', 'cat: app.log: No such file or directory', 'The file exists, but not in the folder you are standing in.', 'pwd, then ls, or use the full path: cat ~/ai-project/logs/app.log'],
  [
    "import Header from './header'",
    'Could not resolve "./header" from "src/App.jsx"',
    'The file is Header.jsx. Windows and Mac ignore the capital H; the Linux server does not.',
    'Match the case exactly: ./Header',
  ],
  ['$ cp project backup', "cp: -r not specified; omitting directory 'project'", 'project is a folder. cp copies only files unless you ask for more.', 'cp -r project backup'],
  ['$ rmdir old-site', "rmdir: failed to remove 'old-site': Directory not empty", 'rmdir only removes empty folders. That keeps you safe.', 'ls old-site first, then rm -r old-site'],
  [
    '$ nano /etc/hosts  (then save)',
    '[ Error writing /etc/hosts: Permission denied ]',
    'Files in /etc are system settings. Only the admin may change them.',
    'sudo nano /etc/hosts  (more in Lecture 6)',
  ],
]

function Flip({ c, i }) {
  const [flip, setFlip] = useState(false)
  return (
    <Reveal delay={i * 0.05}>
      <button type="button" className="l5-flip-card" onClick={() => setFlip(!flip)} aria-pressed={flip} aria-label={`${c[0]}. Error: ${c[1]}. ${flip ? `Fix: ${c[3]}` : 'Tap for the fix'}`}>
        <motion.span className="l5-flip-inner" animate={{ rotateY: flip ? 180 : 0 }} transition={{ duration: 0.5 }}>
          <span className="l5-flip-front" aria-hidden="true">
            <code>{c[0]}</code>
            <span className="l5-flip-err">{c[1]}</span>
            <small>Tap for the fix</small>
          </span>
          <span className="l5-flip-back" aria-hidden="true">
            <span>{c[2]}</span>
            <code>{c[3]}</code>
          </span>
        </motion.span>
      </button>
    </Reveal>
  )
}

export default function DevLife() {
  return (
    <Section
      id="dev"
      eyebrow="Files in a developer’s life"
      title="Errors you will meet, and their fixes"
      intro="Every one of these happens to real developers, usually in the first week. Read the error, guess the fix, then flip the card."
    >
      <div className="l5-flips">
        {cases.map((c, i) => (
          <Flip key={c[0]} c={c} i={i} />
        ))}
      </div>
    </Section>
  )
}
