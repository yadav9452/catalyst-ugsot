/* Lecture details used by the shared LectureLayout (hero, chapters, wrap-up, quiz). */
import HeroApt from './sections/HeroApt'

export const hero = {
  title: 'Package Management and',
  accent: 'Software Installation',
  subtitle:
    'One command installs a program and everything it needs. Learn what packages and package managers are, and use apt like a pro.',
  visual: HeroApt,
}

export const goals = [
  ['Packages', 'What a package is and what’s inside one'],
  ['How apt works', 'Repositories, dependencies, and how APT and dpkg share the work'],
  ['apt commands', 'update, search, show, install (also a downloaded .deb), remove, purge, autoremove, upgrade and full-upgrade'],
]

// Top-bar links. Each id must match a <Section id="..."> in the lecture.
export const chapters = [
  { id: 'intro', label: 'Warm-up' },
  { id: 'package', label: 'Packages' },
  { id: 'manager', label: 'Package managers' },
  { id: 'repos', label: 'Repositories' },
  { id: 'deps', label: 'Dependencies' },
  { id: 'apt', label: 'APT & dpkg' },
  { id: 'before', label: 'apt update' },
  { id: 'install', label: 'Install' },
  { id: 'cleanup', label: 'Remove' },
  { id: 'update', label: 'Upgrade' },
  { id: 'other', label: 'Other tools' },
  { id: 'dev', label: 'Real errors' },
]

export const why = [
  ['🚀', 'Every server you deploy to starts with sudo apt update and sudo apt install: nginx, Node.js, git, a database'],
  ['🛡', 'Updates fix security holes. Keeping a server patched is mostly sudo apt update && sudo apt upgrade'],
  ['🧩', 'Your own projects use the same idea: npm installs JavaScript packages and their dependencies just like apt'],
  ['☁️', 'Most cloud servers run Linux, so the commands you practise on your laptop are the ones you’ll use in production'],
]

export const recap = [
  'A package is one file with a program and everything it needs to install.',
  'Packages come from repositories. sudo apt update refreshes the list; it installs nothing.',
  'apt installs the dependencies (other packages a program needs) for you.',
  'apt search and apt show only look. sudo apt install adds a program.',
  'remove keeps settings, purge deletes them, autoremove clears unused dependencies.',
  'Stay safe: run sudo apt update && sudo apt upgrade regularly.',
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
    q: 'You downloaded code.deb from the VS Code website. Which command installs it with its dependencies?',
    options: ['sudo apt install ./code.deb', 'chmod +x code.deb', 'apt search code.deb', 'sudo apt install code.deb.zip'],
    a: 0,
    why: 'Starting with ./ tells apt it’s a file, not a package name. apt reads the .deb and fetches its dependencies from the repository.',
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
]

export const nextTeaser = 'Why Version Control Exists: stop saving final-v2-REAL.zip and start tracking your code with Git.'
