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
  ['Special permissions', 'Spot setuid, setgid and the sticky bit, and set up a team folder'],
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
  { id: 'accounts', label: 'Accounts' },
  { id: 'groups', label: 'Groups' },
  { id: 'chown', label: 'chown' },
  { id: 'special', label: 's & t' },
  { id: 'lab', label: 'Team lab' },
  { id: 'dev', label: 'Real errors' },
]

export const why = [
  ['🛡', 'Every website you deploy runs on a Linux server, and permissions limit the damage when something goes wrong'],
  ['🔐', 'Secrets like .env files and SSH keys must be 600: SSH even refuses keys that are too open'],
  ['▶️', '“Permission denied” on ./deploy.sh is just a missing x: now you can fix it in seconds'],
  ['👥', 'Teams share folders through a group and setgid (2775) instead of making everything 777'],
]

export const recap = [
  'id, whoami, groups and /etc/passwd show who you are. Root is UID 0; regular users start at 1000.',
  'ls -l shows the type (- file, d folder, l link), then rwx for user (owner), group and others.',
  'Files: r read, w change, x run. Folders: r list, w create/delete inside, x enter.',
  'chmod u+x, g-w, o=r (letters) or chmod 755, 644, 600 (numbers: r=4, w=2, x=1). Avoid 777.',
  'umask filters new files: 666 with 022 gives 644, folders 777 give 755.',
  'sudo runs one command as root. su - demo becomes demo until exit; on Ubuntu, sudo -i gives a root shell.',
  'useradd -m, usermod -aG, groupadd and chown user:group (-R for folders) need sudo.',
  'Special bits: setuid s (passwd), setgid s (team folders, 2775), sticky t (/tmp).',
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
    why: 'Ubuntu locks root’s password, so su - can’t log in as root. sudo -i (or sudo su -) asks for your own password instead.',
  },
  {
    q: '/tmp shows drwxrwxrwt. What does the t (sticky bit) mean?',
    options: ['Files in /tmp are temporary', 'Only root can use /tmp', 'Everyone can add files, but only a file’s owner can delete it', 'Files run as their owner'],
    a: 2,
    why: 'The sticky bit lets everyone write into a shared folder without being able to delete each other’s files.',
  },
]

export const nextTeaser = 'Package Management and Software Installation: apt, sudo and installing the tools every developer needs.'
