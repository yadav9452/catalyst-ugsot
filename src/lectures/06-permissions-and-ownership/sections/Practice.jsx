import { Callout, Reveal, Section } from '../../../design-system'
import { node, ran } from './permSim'
import Terminal from './Terminal'

/*
 * The book's "Exercising our privileges" (TLCL ch. 9): janet and tony share a Music folder.
 * Web version: you and demo build a website together in /var/www/site, through the group webdev.
 */
const SITE = '/var/www/site'
const site = (st) => node(st, SITE)

const tasks = [
  { label: 'Create a group for the web team: webdev', hint: 'sudo groupadd webdev', done: (st) => 'webdev' in st.groups },
  {
    label: 'Add yourself (student) and demo to webdev',
    hint: 'sudo usermod -aG webdev student   then the same for demo',
    done: (st) => st.users.student?.groups.includes('webdev') && st.users.demo?.groups.includes('webdev'),
  },
  { label: 'Make the website folder', hint: `sudo mkdir ${SITE}`, done: (st) => !!site(st)?.dir },
  { label: 'Look at it: who owns it, and can the team write?', hint: `ls -ld ${SITE}`, done: (st) => ran(st, /^ls\s+-(ld|dl)\s+\/var\/www\/site\/?$/) },
  { label: 'Give the folder to the webdev group', hint: `sudo chown :webdev ${SITE}`, done: (st) => site(st)?.group === 'webdev' },
  {
    label: 'Let the group write, and turn on setgid so new files join webdev',
    hint: `sudo chmod 2775 ${SITE}`,
    done: (st) => site(st) && (site(st).mode & 0o2070) === 0o2070,
  },
  {
    label: 'Start a fresh login so your new group counts (check with id)',
    hint: 'su - student   then   id',
    done: (st) => st.user === 'student' && st.sgroups.includes('webdev') && ran(st, /^id$/),
  },
  { label: 'Make sure your umask lets the group write: 0002', hint: 'umask 0002', done: (st) => ran(st, /^umask/) && st.umask === '0002' },
  {
    label: 'Create index.html and a css folder in the site',
    hint: `> ${SITE}/index.html   then   mkdir ${SITE}/css`,
    done: (st) => node(st, `${SITE}/index.html`)?.group === 'webdev' && node(st, `${SITE}/css`)?.group === 'webdev',
  },
  {
    label: 'Prove it works: become demo and add a line to index.html',
    hint: `su - demo   then   echo "<p>Hi from demo</p>" >> ${SITE}/index.html`,
    done: (st) => st.events.some((e) => e.user === 'demo' && e.ok && /index\.html$/.test(e.line) && />>|>/.test(e.line)),
  },
]

export default function Practice() {
  return (
    <Section
      id="lab"
      eyebrow="Part 17 · Team folder lab"
      title="Set up a folder your whole team can work in"
      intro="You and demo are building a website together in /var/www/site. Use everything from today: a group, chown, chmod with setgid, a fresh login and umask."
      tone="red"
    >
      <p className="l6-main">Type the commands to set up a shared website folder. Each task ticks when it works.</p>
      <Reveal>
        <Terminal
          tasks={tasks}
          welcome={[
            'You are student (in the sudo group). demo is your teammate.',
            'Goal: both of you can create and change files in /var/www/site. Start with: sudo groupadd webdev',
          ]}
          label="Team folder lab: type a command"
          win="🎉 Your team folder works: both of you can edit the website, and nobody else can!"
        />
      </Reveal>
      <Callout label="Why each step">
        The group says who is on the team. 2775 lets the group write (the 7 in the middle) and setgid (the 2 in front) makes every new file join webdev
        automatically. umask 0002 keeps new files writable for the group. And a new group only counts after you log in again.
      </Callout>
    </Section>
  )
}
