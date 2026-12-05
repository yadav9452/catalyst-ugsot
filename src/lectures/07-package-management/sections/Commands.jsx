import { Reveal, Section, Step } from '../../../design-system'
import { SimWin } from './TermWin'

/* Each terminal below is filled by the real simulator, so it shows exactly what students will see when they type. */
const NO_SUDO = ['apt update']
const UPDATE = ['sudo apt update']
const UPDATED = ['sudo apt update']
const FIND_INSTALL = ['apt search tree', 'sudo apt install tree', 'tree']
const DEB = 'Downloads/code_1.95.3-1731513102_amd64.deb'
const ONE_GO = ['ls Downloads', `sudo apt install ./${DEB}`]

export function BeforeYouType() {
  return (
    <Section
      id="before"
      eyebrow="Part 6 · sudo and apt update"
      title="Before you install: sudo and apt update"
      intro="Two things to do before you install anything."
      steps={1}
    >
      <div className="l7-before">
        <h3 className="sub">1 · Put sudo in front</h3>
        <ul className="l7-points">
          <li>Installing changes the whole computer, so only root may do it.</li>
          <li>Without sudo, apt is refused: “Permission denied”.</li>
          <li>apt isn’t broken. Just add sudo.</li>
        </ul>
        <Reveal>
          <SimWin cmds={NO_SUDO} className="l7-tw-wrap" />
        </Reveal>
      </div>
      <Step n={1}>
        <div className="l7-before l7-before-2">
          <h3 className="sub">2 · Run sudo apt update first</h3>
          <ul className="l7-points">
            <li>It downloads a fresh list of packages and their versions.</li>
            <li>It installs nothing. It only updates the list.</li>
            <li>sudo asks for your password. Nothing shows while you type: that’s normal.</li>
            <li>Run it before every install, so apt knows the latest versions.</li>
          </ul>
          <SimWin cmds={UPDATE} askSudo className="l7-tw-wrap" />
        </div>
      </Step>
    </Section>
  )
}

export function FindInstall() {
  return (
    <Section
      id="install"
      eyebrow="Part 7 · Find and install"
      title="Find it, read about it, install it"
      intro="Three commands cover almost every install."
      tone="alt"
      steps={1}
    >
      <ul className="l7-trio">
        <li>
          <code>apt search tree</code>
          <span>Finds packages by a word. No sudo: it only looks.</span>
        </li>
        <li>
          <code>apt show tree</code>
          <span>Version, size and what it needs. No sudo: it only looks.</span>
        </li>
        <li>
          <code>sudo apt install tree</code>
          <span>Downloads and sets it up. Then run it by its name.</span>
        </li>
      </ul>
      <Reveal>
        <SimWin prep={UPDATED} cmds={FIND_INSTALL} short className="l7-tw-wrap" />
      </Reveal>
      <Step n={1}>
        <div className="l7-before l7-before-2">
          <h3 className="sub">Downloaded a .deb file? Give apt its path</h3>
          <ul className="l7-points">
            <li>Apps like VS Code or Chrome come as a <code>.deb</code> file from their website.</li>
            <li>Start the path with <code>./</code>, and apt installs it with its dependencies.</li>
          </ul>
          <SimWin prep={UPDATED} cmds={ONE_GO} short className="l7-tw-wrap" />
        </div>
      </Step>
    </Section>
  )
}
