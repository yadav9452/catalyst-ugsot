import { Callout, Section, Step } from '../../../design-system'
import TermWin from './TermWin'

/* Part 10: apt isn't the only package manager. Two kinds of package managers. */

const devTools = ['$ npm install express', '# JavaScript library, only for this project', '$ pip install requests', '# Python library, only for this project']

export default function OtherWays() {
  return (
    <Section
      id="other"
      eyebrow="Part 10 · Other package managers"
      title="apt isn’t the only package manager"
      intro="Each one has its own job. Pick the right tool for each task."
      steps={2}
    >
      <ul className="l7-trio">
        <li>
          <code>apt</code>
          <span>Programs for your Ubuntu computer or server. Use it first.</span>
        </li>
        <li>
          <code>snap</code>
          <span>Apps that bring everything they need. Built into Ubuntu. Bigger downloads.</span>
        </li>
        <li>
          <code>npm · pip</code>
          <span>Libraries for one project: npm for JavaScript, pip for Python.</span>
        </li>
        <li>
          <code>brew</code>
          <span>The package manager for Mac (Homebrew).</span>
        </li>
      </ul>
      <Step n={1}>
        <h3 className="sub">For the computer, or for one project?</h3>
        <ul className="l7-points">
          <li>
            <strong>apt, snap, brew</strong> install programs for the whole computer.
          </li>
          <li>
            <strong>npm, pip</strong> install libraries into one project folder (npm puts them in <code>node_modules</code>).
          </li>
          <li>Same idea every time: a repository, dependencies, one command.</li>
        </ul>
        <TermWin lines={devTools} />
      </Step>
      <Step n={2}>
        <Callout label="Rule of thumb">
          <ul className="l7-points">
            <li>On a server: apt first.</li>
            <li>Use snap only when apt doesn’t have the program, or its version is too old.</li>
          </ul>
        </Callout>
      </Step>
    </Section>
  )
}
