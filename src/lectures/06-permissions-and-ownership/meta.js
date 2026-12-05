/* Lecture details used by the shared LectureLayout (hero, chapters, wrap-up, quiz). */
import HeroLock from './sections/HeroLock'

export const hero = {
  title: 'Permissions and',
  accent: 'Ownership',
  subtitle:
    'Who may read, change or run each file? Learn to read -rwxr-x--- at a glance, change it with chmod, manage users and groups, and keep your projects and servers safe.',
  visual: HeroLock,
}

export const goals = [
  ['Users & groups', 'Who you are to Linux: id, UIDs, primary and secondary groups'],
  ['Read permissions', 'Decode -rwxr-x--- at a glance, for files and for folders'],
  ['chmod & umask', 'Change permissions in letters (u+x) and numbers (755), and set the defaults'],
  ['Admin work', 'sudo, su, useradd, usermod -aG, groupadd, chown and chgrp'],
]

// Top-bar links. Each id must match a <Section id="..."> in the lecture.
export const chapters = [
  { id: 'intro', label: 'Why' },
  { id: 'users', label: 'Who are you?' },
  { id: 'see', label: 'ls -l' },
  { id: 'rwx', label: 'r w x' },
  { id: 'read', label: 'Reading' },
  { id: 'chmod', label: 'chmod' },
  { id: 'numeric', label: '755 & co' },
  { id: 'umask', label: 'umask' },
  { id: 'sudo', label: 'sudo' },
  { id: 'su', label: 'su' },
  { id: 'accounts', label: 'Accounts & groups' },
  { id: 'chown', label: 'chown' },
  { id: 'dev', label: 'Real errors' },
]

export const why = [
  ['🛡', 'Your websites will run on Linux servers. Good permissions mean one mistake or one hacked app can’t break everything.'],
  ['🔐', 'Keep secrets secret: .env files and SSH keys should be 600 (only you). SSH even refuses a key others can read.'],
  ['▶️', '“Permission denied” on ./deploy.sh? It’s just missing x. One chmod +x and it runs.'],
  ['👥', 'Share work through a group, never 777: your team gets in, everyone else stays out.'],
]

export const recap = [
  {
    title: 'Who you are (Parts 1–2)',
    rows: [
      ['whoami', 'Your username'],
      ['id', 'Your UID and all your groups'],
      ['/etc/passwd', 'One line per account: name, UID, home, shell'],
      ['UID 0', 'root, the admin. Regular users start at 1000'],
    ],
    note: 'Every user gets a primary group with the same name. Extra groups (sudo, devs) give extra access.',
  },
  {
    title: 'Reading ls -l (Parts 3–4)',
    rows: [
      ['ls -l', 'Lists files with their permissions, owner and group'],
      ['- d l', 'First character: file, directory (folder), link'],
      ['rw- r-- r--', 'Then three letters each for owner, group and others'],
    ],
    note: 'Linux checks owner, then group, then others, and uses only the first set that matches you.',
  },
  {
    title: 'What r, w and x allow (Parts 5–6)',
    rows: [
      ['r', 'File: read it · Folder: list the names'],
      ['w', 'File: change it · Folder: add, rename or delete inside'],
      ['x', 'File: run it · Folder: enter it (cd)'],
      ['-', 'That permission is missing'],
    ],
    note: 'Deleting a file depends on the folder’s w. A script needs both r and x.',
  },
  {
    title: 'Changing permissions with chmod (Parts 7–8)',
    rows: [
      ['u+x', 'Add run for the owner. Letters change one permission'],
      ['go-w', 'Take write away from group and others'],
      ['755', 'rwxr-xr-x: scripts and folders'],
      ['644', 'rw-r--r--: normal files'],
      ['600', 'rw-------: secrets like .env and SSH keys'],
    ],
    note: 'r = 4, w = 2, x = 1: add them for each digit. Numbers set all nine at once. Avoid 777.',
  },
  {
    title: 'Default permissions with umask (Part 9)',
    rows: [
      ['umask', 'Show the current mask'],
      ['022', 'New files 644, new folders 755'],
      ['002', 'New files 664, new folders 775 (good for teams)'],
    ],
    note: 'New files start at 666 and folders at 777; the umask switches bits off. It lasts until the terminal closes.',
  },
  {
    title: 'Acting as someone else (Parts 10–11)',
    rows: [
      ['sudo command', 'Run one command as root, with your own password'],
      ['sudo -i', 'A root shell on Ubuntu (prompt ends in #)'],
      ['su - demo', 'Become demo until you type exit'],
      ['sudo -l', 'What you’re allowed to run with sudo'],
    ],
    note: 'On Ubuntu, su - fails because root has no password. Use sudo only when a command needs it.',
  },
  {
    title: 'Users, groups and owners (Parts 12–13)',
    rows: [
      ['useradd -m riya', 'New user with a home folder'],
      ['groupadd devs', 'New group'],
      ['usermod -aG devs riya', 'Add riya to devs. -a keeps her other groups'],
      ['chown riya:devs f', 'New owner and group (chgrp changes only the group)'],
      ['-R', 'Do it to a folder and everything inside'],
    ],
    note: 'These need sudo. A new group only counts after the user logs in again.',
  },
]

export const quiz = [
  {
    q: 'What can the group do with a file that shows -rw-r-----?',
    options: ['Nothing', 'Read it', 'Read and change it', 'Read, change and run it'],
    a: 1,
    why: 'Split it: rw- (owner), r-- (group), --- (others). The group can only read.',
  },
  {
    q: 'Which number is rwxr-xr-x?',
    options: ['777', '755', '644', '711'],
    a: 1,
    why: 'rwx = 4+2+1 = 7, r-x = 4+0+1 = 5, r-x = 5. So 755.',
  },
  {
    q: './deploy.sh says Permission denied. What is the quickest safe fix?',
    options: ['sudo ./deploy.sh', 'chmod 777 deploy.sh', 'chmod u+x deploy.sh', 'chown root deploy.sh'],
    a: 2,
    why: 'The script is missing execute. u+x adds it for the owner only. 777 would let everyone change it.',
  },
  {
    q: 'What does the -a in sudo usermod -aG web demo do?',
    options: ['Adds a new user', 'Appends: demo keeps their other groups', 'Gives demo admin rights', 'Applies to all users'],
    a: 1,
    why: 'Without -a, -G replaces the whole group list, and demo could lose sudo.',
  },
  {
    q: 'Which command makes demo the owner of report.txt?',
    options: ['chmod demo report.txt', 'sudo chown demo report.txt', 'sudo chgrp demo report.txt', 'usermod demo report.txt'],
    a: 1,
    why: 'chown changes the owner, and giving a file away needs sudo. chgrp would change only the group.',
  },
  {
    q: 'With umask 022, what permissions does a new file get?',
    options: ['666 rw-rw-rw-', '644 rw-r--r--', '755 rwxr-xr-x', '600 rw-------'],
    a: 1,
    why: 'Files start at 666; umask 022 switches off w for group and others: 644.',
  },
  {
    q: 'On Ubuntu, su - says “Authentication failure”. How do you get a root shell?',
    options: ['Try su - again more slowly', 'sudo -i', 'chmod 777 /root', 'su student'],
    a: 1,
    why: 'Ubuntu locks root’s password, so su - can never log in as root. sudo -i asks for your own password instead. su student only switches to student, not root.',
  },
  {
    q: 'You copy notes.txt into demo’s home with sudo. ls -l shows root root. What hands it to demo?',
    options: ['chmod 777 notes.txt', 'sudo chown demo: notes.txt', 'chgrp demo notes.txt', 'Nothing: demo can already edit it'],
    a: 1,
    why: 'sudo made root the owner. sudo chown demo: sets owner demo and group demo. chmod 777 would let everyone write, and chgrp alone leaves root as owner.',
  },
]

export const nextTeaser = 'Package Management and Software Installation: apt, sudo and installing the tools every developer needs.'
