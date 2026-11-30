import { Callout, OsKeys, Reveal, Section, Step } from '../../../design-system'
import { SimPair } from './TermWin'

const setupRows = [
  ['Package manager', 'apt (Ubuntu inside WSL)', 'Homebrew (brew). Macs don’t have apt.'],
  ['Refresh the list', 'sudo apt update', 'brew update'],
  ['Install a program', 'sudo apt install tree', 'brew install tree'],
  ['Upgrade everything', 'sudo apt upgrade', 'brew upgrade'],
  ['Remove a program', 'sudo apt remove tree', 'brew uninstall tree'],
  ['Search', 'apt search tree', 'brew search tree'],
  ['sudo asks for…', 'the Linux password you set when you installed Ubuntu. Nothing appears while you type: that’s normal. Press [Enter].', 'brew never needs sudo'],
  ['Answering [Y/n]', 'Press [Enter] for yes (Y is the default), or type n', 'brew doesn’t ask'],
]

/* Each terminal below is filled by the real simulator, so it shows exactly what students will see when they type. */
const NO_SUDO = ['apt update']
const UPDATE = ['sudo apt update']
const UPDATED = ['sudo apt update']
const SEARCH = ['apt search tree']
const SHOW = ['apt show tree']
const INSTALL = ['sudo apt install tree', 'tree', 'which tree']
const SEVERAL = ['sudo apt install -y git cowsay', 'cowsay Hello']
const NOT_FOUND = ['htop']

export function BeforeYouType() {
  return (
    <Section
      id="before"
      eyebrow="Part 7 · sudo and apt update"
      title="Two things before you install anything"
      intro="Installing changes the whole computer, so it needs root. And apt can only install what it knows about, so first it needs a fresh list."
      steps={2}
    >
      <Reveal>
        <SimPair main="Without sudo, apt is refused." cmds={NO_SUDO}>
          Only root may change the system’s software (Lecture 6). “Permission denied” here doesn’t mean apt is broken: add <code>sudo</code>.
        </SimPair>
      </Reveal>
      <Step n={1}>
        <SimPair main="sudo apt update refreshes the list. It installs nothing." cmds={UPDATE} askSudo>
          sudo first asks for <em>your</em> password (nothing appears while you type). Then apt downloads the latest list of packages and versions from every repository.
          Run it before you install anything, and regularly on servers: every few hours is enough.
        </SimPair>
      </Step>
      <Step n={2}>
        <h3 className="sub">On your laptop: Windows or Mac</h3>
        <OsKeys rows={setupRows} title="Package commands on your laptop" winLabel="Windows (Ubuntu / WSL)" macLabel="Mac (Terminal + Homebrew)" />
        <Callout label="Mac users">
          Homebrew isn’t installed by default: get it from brew.sh. To practise apt itself, use the terminals on this page, or the Ubuntu servers you’ll use later in the
          course.
        </Callout>
      </Step>
    </Section>
  )
}

export function FindInstall() {
  return (
    <Section
      id="install"
      eyebrow="Part 8 · Find and install"
      title="Find it, read about it, install it"
      intro="Three commands cover almost every install. Searching and reading only look, so they don’t need sudo."
      tone="alt"
      steps={3}
    >
      <Reveal>
        <SimPair main="1 · Find it: apt search <word>" prep={UPDATED} cmds={SEARCH}>
          Searches package names and descriptions. Use it when you don’t know the exact name.
        </SimPair>
      </Reveal>
      <Step n={1}>
        <SimPair main="2 · Read about it: apt show <package>" prep={UPDATED} cmds={SHOW}>
          Version, size, what it depends on and a description. Read before you install.
        </SimPair>
      </Step>
      <Step n={2}>
        <SimPair main="3 · Install it, then run it" prep={UPDATED} cmds={INSTALL} short>
          <code>sudo apt install tree</code> downloads and sets it up. Then just type its name. <code>which</code> shows where the program was put.
        </SimPair>
      </Step>
      <Step n={3}>
        <SimPair main="Several at once, without the question" prep={UPDATED} cmds={SEVERAL} short>
          List as many packages as you like. <code>-y</code> answers “yes” for you, which is handy in setup scripts for servers.
        </SimPair>
        <SimPair main="Command not found? Ubuntu tells you the package." cmds={NOT_FOUND}>
          Type a program you don’t have and Ubuntu suggests the exact install command.
        </SimPair>
      </Step>
    </Section>
  )
}
