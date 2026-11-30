/* Lecture details used by the shared LectureLayout (hero, chapters, wrap-up, quiz). */
import HeroApt from './sections/HeroApt'

export const hero = {
  title: 'Package Management and',
  accent: 'Software Installation',
  subtitle:
    'One command installs a program and everything it needs. Learn what packages and package managers are, use apt like a pro, and see why the servers behind the web run Linux.',
  visual: HeroApt,
}

export const goals = [
  ['Packages', 'What a package is, who makes it, and the .deb and .rpm families'],
  ['How apt works', 'Repositories, dependencies, and how APT and dpkg share the work'],
  ['apt commands', 'update, search, show, install, remove, purge, autoremove, upgrade and full-upgrade'],
  ['dpkg tools', 'Check what’s installed, find which package owns a file, and install a downloaded .deb'],
  ['Linux on the web', 'Why servers and the cloud run Linux, and local vs production environments'],
]

// Top-bar links. Each id must match a <Section id="..."> in the lecture.
export const chapters = [
  { id: 'intro', label: 'Warm-up' },
  { id: 'package', label: 'Packages' },
  { id: 'families', label: '.deb vs .rpm' },
  { id: 'manager', label: 'Package managers' },
  { id: 'repos', label: 'Repositories' },
  { id: 'deps', label: 'Dependencies' },
  { id: 'apt', label: 'APT & dpkg' },
  { id: 'before', label: 'apt update' },
  { id: 'install', label: 'Install' },
  { id: 'cleanup', label: 'Remove' },
  { id: 'update', label: 'Upgrade' },
  { id: 'dpkg', label: 'dpkg tools' },
  { id: 'other', label: 'Snap & co' },
  { id: 'server', label: 'Web servers' },
  { id: 'environments', label: 'Local vs production' },
  { id: 'cloud', label: 'Cloud' },
  { id: 'lab', label: 'Final lab' },
  { id: 'dev', label: 'Real errors' },
]

export const why = [
  ['🚀', 'Every server you deploy to starts with sudo apt update and sudo apt install: nginx, Node.js, git, a database'],
  ['🛡', 'Updates fix security holes. Keeping a server patched is mostly sudo apt update && sudo apt upgrade'],
  ['🧩', 'Your own projects use the same idea: npm installs JavaScript packages and their dependencies just like apt'],
  ['☁️', 'Most cloud servers run Linux, so the commands you practise on your laptop are the ones you’ll use in production'],
]

export const recap = [
  'A package is one compressed file with a program, its config files, docs, setup scripts and metadata (name, version, dependencies).',
  'Two big families: .deb (Debian, Ubuntu: dpkg + apt) and .rpm (Fedora, Red Hat: rpm + dnf). A package from one won’t install on the other.',
  'Packages come from repositories: trusted, signed servers. sudo apt update refreshes the list of what they offer; it installs nothing.',
  'Most programs need shared libraries. apt finds and installs these dependencies for you, and marks them “automatically installed”.',
  'apt search and apt show only look (no sudo). sudo apt install adds; remove keeps settings; purge deletes them; autoremove clears unused dependencies.',
  'upgrade installs newer versions; full-upgrade may also add or remove packages to finish the job. Habit: sudo apt update && sudo apt upgrade.',
  'dpkg knows your disk: dpkg -l, -s, -S, -L. sudo dpkg -i file.deb doesn’t fetch dependencies: fix with sudo apt install -f, or use sudo apt install ./file.deb.',
  'Servers and the cloud run Linux because it’s free, stable, secure, light and easy to automate. Keep local and production as alike as you can.',
]

export const quiz = [
  {
    q: 'You just set up Ubuntu. sudo apt install tree says “Unable to locate package tree”. What should you run first?',
    options: ['sudo apt upgrade', 'sudo apt update', 'sudo apt autoremove', 'apt show tree'],
    a: 1,
    why: 'apt only knows what’s in the repositories after apt update downloads the latest package lists.',
  },
  {
    q: 'What is the difference between apt update and apt upgrade?',
    options: [
      'They do the same thing',
      'update refreshes the list of available versions; upgrade installs the newer versions',
      'update installs new software; upgrade removes old software',
      'update is for Ubuntu, upgrade is for Debian',
    ],
    a: 1,
    why: 'update is “check the menu”; upgrade is “order the new dishes”. Run update first, then upgrade.',
  },
  {
    q: 'Which part does the actual unpacking and installing of a .deb file?',
    options: ['APT', 'dpkg', 'The repository', 'sudo'],
    a: 1,
    why: 'APT is the brain: it finds packages and works out dependencies. dpkg is the hands: it installs the .deb files.',
  },
  {
    q: 'You want to uninstall nginx AND delete its configuration files in /etc/nginx. Which command?',
    options: ['sudo apt remove nginx', 'sudo apt purge nginx', 'sudo apt autoremove', 'sudo apt clean nginx'],
    a: 1,
    why: 'remove keeps the settings in case you reinstall. purge deletes them too.',
  },
  {
    q: 'sudo dpkg -i app.deb says “dependency problems - leaving unconfigured”. What fixes it?',
    options: ['chmod 777 app.deb', 'sudo apt install -f', 'Download the .deb again', 'sudo dpkg -r dpkg'],
    a: 1,
    why: 'dpkg installs a file but never downloads what it needs. apt install -f fetches the missing dependencies and finishes the install.',
  },
  {
    q: 'Why is installing from a repository safer than downloading a program from a random website?',
    options: ['Repositories are faster', 'Packages are digitally signed and apt checks them before installing', 'Websites can’t host Linux software', 'Repositories only have free software'],
    a: 1,
    why: 'apt checks each package’s signature, so a file that was changed by someone else is refused.',
  },
  {
    q: 'Which commands do NOT need sudo?',
    options: ['apt install and apt remove', 'apt update and apt upgrade', 'apt search and apt show', 'apt purge and apt autoremove'],
    a: 2,
    why: 'Searching and reading package details change nothing on the system, so any user can run them.',
  },
  {
    q: 'Which is a good reason most cloud servers run Linux?',
    options: ['It has the nicest desktop', 'It’s free, stable and easy to control from the command line', 'It only runs websites', 'It never needs updates'],
    a: 1,
    why: 'No licence fees, long uptimes and full control over SSH and scripts make Linux ideal for thousands of servers.',
  },
]

export const nextTeaser = 'Why Version Control Exists: stop saving final-v2-REAL.zip and start tracking your code with Git.'
