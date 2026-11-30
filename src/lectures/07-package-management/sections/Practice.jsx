import { Callout, Reveal, Section } from '../../../design-system'
import { upgradable } from './aptSim'
import Terminal from './Terminal'

/* The final lab: one story that uses every part of the lecture. Each task ticks itself. */

const did = (st, re, ok = true) => st.events.some((e) => re.test(e.line) && (ok === null || e.ok === ok))
const has = (st, n) => !!st.pkgs[n] && !st.pkgs[n].broken

const tasks = [
  { label: 'Get the latest package list', hint: 'sudo apt update', done: (st) => st.fresh },
  { label: 'Bring the server fully up to date, including anything kept back', hint: 'sudo apt full-upgrade', done: (st) => st.fresh && upgradable(st).length === 0 },
  {
    label: 'Install the web server, git and Node.js in one command',
    hint: 'sudo apt install nginx git nodejs',
    done: (st) => ['nginx', 'git', 'nodejs'].every((n) => has(st, n)) && st.events.some((e) => e.sub === 'install' && ['nginx', 'git', 'nodejs'].every((n) => e.args.includes(n))),
  },
  { label: 'Check the web server is running', hint: 'systemctl status nginx', done: (st) => did(st, /^systemctl\s+status\s+nginx(\.service)?$/) },
  { label: 'Ask the server for its home page', hint: 'curl localhost', done: (st) => did(st, /^curl\s+(https?:\/\/)?(localhost|127\.0\.0\.1)\/?$/) },
  { label: 'Check the versions of Node.js and git', hint: 'node -v   then   git --version', done: (st) => did(st, /^node\s+(-v|--version)$/) && did(st, /^git\s+(--version|-v)$/) },
  { label: 'Find which package put /usr/bin/node on the disk', hint: 'dpkg -S /usr/bin/node', done: (st) => did(st, /^dpkg\s+(-S|--search)\s+\/usr\/bin\/node$/) },
  {
    label: 'You tried htop and don’t need it: remove it and everything it brought',
    hint: 'sudo apt install htop · sudo apt remove htop · sudo apt autoremove',
    done: (st) => did(st, /apt\s+install\s+.*\bhtop\b/) && !st.pkgs.htop && !st.pkgs['libnl-3-200'],
  },
]

export default function Practice() {
  return (
    <Section
      id="lab"
      eyebrow="Part 16 · Final lab"
      title="Set up a fresh web server"
      intro="This terminal is a brand-new Ubuntu server. Get it ready for your website, using everything from today. Each task ticks itself."
      tone="alt"
    >
      <Reveal>
        <Terminal
          tasks={tasks}
          welcome={['Type help to see the commands. Tab completes names, ↑ repeats, Ctrl + L clears.', 'A brand-new Ubuntu server. Where do you start?']}
          label="Final lab terminal: type a command"
          win="🎉 Your server is up to date, running nginx, and ready for your code!"
        />
      </Reveal>
      <Callout label="Also try">
        Leave out sudo, or install before updating, and read the errors. Then do the same on Ubuntu on your own laptop.
      </Callout>
    </Section>
  )
}
