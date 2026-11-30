import { Callout, Reveal, Section, Step } from '../../../design-system'
import TermWin from './TermWin'

/* Book: “Distribution-Independent Package Formats” (Snaps, Flatpaks, AppImages), kept short on purpose. */

const formats = [
  ['🧩', 'Snap', 'Made by Canonical, the company behind Ubuntu. Built into Ubuntu.', 'sudo snap install code --classic'],
  ['📦', 'Flatpak', 'Popular for desktop apps on many Linux systems.', 'flatpak install flathub org.gimp.GIMP'],
  ['🗂', 'AppImage', 'One file you download, make executable and run. Nothing to install.', 'chmod +x App.AppImage && ./App.AppImage'],
]

const good = ['One build runs on any Linux', 'The app brings everything it needs', 'Often runs in a sandbox, cut off from the rest of the system']
const bad = ['Much bigger downloads and more disk space', 'Can be slower to start', 'Doesn’t share the system’s libraries or fixes']

const devTools = [
  '$ npm install express',
  '# JavaScript packages for your project (into node_modules)',
  '$ pip install requests',
  '# Python packages',
  '$ brew install tree',
  '# Homebrew: the package manager for Mac',
]

export default function OtherWays() {
  return (
    <Section
      id="other"
      eyebrow="Part 12 · Other ways to install"
      title="Universal packages, and the package managers developers use"
      intro="apt is the main way to install software on Ubuntu. You’ll meet a few others too: here’s when each one fits."
      steps={1}
    >
      <Reveal>
        <div className="card-grid three">
          {formats.map(([icon, t, d, c]) => (
            <div key={t} className="card">
              <span className="card-icon" aria-hidden="true">
                {icon}
              </span>
              <h4>{t}</h4>
              <p>{d}</p>
              <code className="l7-card-cmd">{c}</code>
            </div>
          ))}
        </div>
        <div className="l7-procon">
          <div>
            <p className="l7-pick-label">👍 Good</p>
            <ul>
              {good.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
          </div>
          <div>
            <p className="l7-pick-label">👎 Not so good</p>
            <ul>
              {bad.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
          </div>
        </div>
      </Reveal>
      <Step n={1}>
        <div className="l7-two l7-two-top">
          <div>
            <p className="l7-main">Your code has package managers too.</p>
            <p className="l7-lead">
              apt installs programs for the whole computer. npm and pip install libraries for one project. Same idea: a repository, dependencies, one command.
            </p>
          </div>
          <TermWin lines={devTools} />
        </div>
        <Callout>Rule of thumb: on a server, use apt first. Reach for snap or a vendor’s .deb only when apt doesn’t have the program or its version is too old.</Callout>
      </Step>
    </Section>
  )
}
