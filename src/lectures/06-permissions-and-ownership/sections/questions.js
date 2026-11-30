/*
 * Questions for the “Part N · In the terminal” sections (see InTerminal.jsx).
 * Each part: covers (which lecture parts it practises, e.g. 'Parts 1–2'), id, title, quick: [[command, what it does]…], tasks: two questions
 * { title, label (use case), steps, see, hint: [[command, why]…], setup?, tests: [[label, (state) => boolean]…] }.
 * state: fs, users, groups, user, sgroups, cwd, umask, events [{ line, user, cwd, ok }].
 */
import { HOME, node } from './permSim'

const at = (n) => (n.startsWith('/') ? n : `${HOME}/${n}`)
const mode = (st, n) => node(st, at(n))?.mode
/** Did a command matching re run (ok: succeeded / failed / either; user: who ran it)? */
const did = (st, re, { ok = true, user } = {}) => st.events.some((e) => re.test(e.line) && (ok === null || e.ok === ok) && (!user || e.user === user))
const refused = (st, re, user) => did(st, re, { ok: false, user })
/** Index of the last event matching re (-1 if none). */
const lastAt = (st, re, ok = true) => st.events.findLastIndex((e) => re.test(e.line) && (ok === null || e.ok === ok))
const firstAt = (st, re, ok = true) => st.events.findIndex((e) => re.test(e.line) && (ok === null || e.ok === ok))
/** Something matching `then` ran after the last command matching `first`. */
const checkedAfter = (st, first, then) => {
  const i = lastAt(st, first, null)
  return i >= 0 && st.events.slice(i + 1).some((e) => e.ok && then.test(e.line))
}
const inHome = (st, re) => st.events.some((e) => e.ok && e.cwd === HOME && re.test(e.line))
const LS_LD = (p) => new RegExp(`^ls\\s+-(ld|dl)\\s+${p}/?$`)
const LETTERS = /^chmod\s+(-R\s+)?[ugoa]*[+\-=][rwxst]*(,[ugoa]*[+\-=][rwxst]*)*\s/
const NUMBERS = /^chmod\s+(-R\s+)?[0-7]{3,4}\s/

const CHECK_INTERN = /^(id\s+intern|grep\s+intern\s+\/etc\/passwd|ls\s+(-\w+\s+)?\/home(\/intern)?\/?)$/

// Starting machines for some questions.
const withIntern = (st) => {
  st.users = {
    ...st.users,
    intern: {
      uid: 1002,
      groups: ['intern'],
      home: '/home/intern',
      shell: '/bin/bash',
      pw: true,
    },
  }
  st.groups = { ...st.groups, intern: 1003 }
  st.fs = {
    ...st.fs,
    '/home/intern': {
      dir: true,
      mode: 0o750,
      owner: 'intern',
      group: 'intern',
    },
    '/home/intern/todo.txt': {
      mode: 0o644,
      owner: 'intern',
      group: 'intern',
      text: 'Finish the login page',
    },
  }
  return st
}
const withDesign = (st) => {
  st.groups = { ...st.groups, design: 1003 }
  return st
}

export const PARTS = {
  1: {
    covers: 'Parts 1–2',
    id: 'try-users',
    title: 'Who are you? Ask Linux',
    quick: [
      ['whoami', 'Your username'],
      ['id', 'Your UID and all your groups'],
      ['groups', 'Only your group names'],
      ['echo $HOME', 'Your home folder'],
      ['id demo', 'Someone else’s UID and groups'],
      ['groups demo', 'demo’s group names'],
      ['cat /etc/passwd', 'Every account, one line each'],
      ['grep demo /etc/passwd', 'Just demo’s line'],
    ],
    tasks: [
      {
        title: 'Your ID card',
        label: 'Use case: a teammate will give your group access to the project folder. They ask for your username, your UID and your groups.',
        steps: ['Print just your username.', 'Show your UID and every group in one command.', 'Show only the group names.'],
        see: 'student, uid=1000(student), and the groups student sudo devs.',
        hint: [
          ['whoami', 'Prints your username: student.'],
          ['id', 'uid=1000(student) is your number. gid is your primary group. groups= lists all of them.'],
          ['groups', 'Just the names: student sudo devs.'],
        ],
        tests: [
          ['whoami printed your username', (st) => did(st, /^whoami$/)],
          ['id showed your UID and groups', (st) => did(st, /^id$/)],
          ['groups showed only the names', (st) => did(st, /^groups$/)],
        ],
      },
      {
        title: 'Meet your teammate demo',
        label: 'Use case: demo joins your project. Find demo’s UID, home folder and shell, then find a group you both share.',
        steps: ['Find demo’s line in /etc/passwd.', 'Show demo’s UID and groups.', 'Show your own groups. Which group is in both lists?'],
        see: 'demo:x:1001:1001::/home/demo:/bin/sh, and devs in both lists.',
        hint: [
          ['grep demo /etc/passwd', 'One line: name : x : UID 1001 : GID 1001 : (comment) : home /home/demo : shell /bin/sh.'],
          ['id demo', 'uid=1001(demo) … groups=1001(demo),1002(devs).'],
          ['groups', 'Yours: student sudo devs. You share devs.'],
        ],
        tests: [
          ['You found demo’s line in /etc/passwd', (st) => did(st, /^(grep\s+demo\s+\/etc\/passwd|cat\s+\/etc\/passwd)$/)],
          ['You showed demo’s UID and groups', (st) => did(st, /^(id|groups)\s+demo$/)],
          ['You showed your own groups', (st) => did(st, /^(id|groups)(\s+student)?$/)],
        ],
      },
    ],
  },
  2: {
    covers: 'Parts 3–6',
    id: 'try-read',
    title: 'Read permissions in a real terminal',
    quick: [
      ['ls -l', 'Long list: permissions, owner, group'],
      ['ls -la', 'Hidden files too'],
      ['ls -ld site', 'The folder itself, not what’s inside'],
      ['ls -l site', 'What’s inside the folder'],
      ['ls -l /dev', 'Types c and b'],
      ['ls -l /usr/bin/python3', 'Type l: a link'],
      ['ls -ld /root', 'root’s home folder'],
      ['cat /root/secret.txt', 'Refused: why?'],
    ],
    tasks: [
      {
        title: 'Who can change .env?',
        label: 'Use case: your .env file holds an API key. Before you deploy, check who can read and change it, and who can open the site folder.',
        steps: ['List your home folder in long form, hidden files too.', 'Look at the site folder itself, not what’s inside.', 'Now look inside site.'],
        see: '.env is -rw-rw-r--: you and your group can change it, and everyone else can read it. site is drwxrwxr-x.',
        hint: [
          ['ls -la', '-a shows hidden files like .env. Read .env’s line: rw- (you) rw- (group) r-- (others).'],
          ['ls -ld site', '-d shows the folder itself: drwxrwxr-x. d = folder; others have r-x, so they may open it.'],
          ['ls -l site', 'The two files inside, each with its own permissions.'],
        ],
        tests: [
          ['You listed hidden files in long form', (st) => inHome(st, /^ls\s+-(la|al)$/)],
          ['You looked at the site folder itself', (st) => inHome(st, LS_LD('site'))],
          ['You looked inside site', (st) => inHome(st, /^ls\s+-l\s+site\/?$/)],
        ],
      },
      {
        title: 'Why was I refused?',
        label: 'Use case: two commands fail with “Permission denied”. Read the permissions to find out why.',
        steps: ['Try to read /root/secret.txt.', 'Look at the /root folder itself. Who may go in?', 'Try to read /etc/shadow, then look at its permissions.'],
        see: '/root is drwx------ root: only root gets in. /etc/shadow is -rw-r----- root shadow: you’re “others”, and others get nothing.',
        hint: [
          ['cat /root/secret.txt', 'Permission denied.'],
          ['ls -ld /root', 'drwx------ root root. Group and others have no x, so you can’t even go into the folder.'],
          ['cat /etc/shadow', 'Permission denied again (it holds password hashes).'],
          ['ls -l /etc/shadow', '-rw-r----- root shadow. You aren’t root and aren’t in shadow, so you’re others: ---.'],
        ],
        tests: [
          ['cat /root/secret.txt was refused', (st) => refused(st, /^cat\s+\/root\/secret\.txt$/)],
          ['You read the permissions of /root itself', (st) => did(st, LS_LD('\\/root'))],
          ['cat /etc/shadow was refused', (st) => refused(st, /^cat\s+\/etc\/shadow$/)],
          ['You read the permissions of /etc/shadow', (st) => did(st, /^ls\s+-l\s+\/etc\/shadow$/)],
        ],
      },
    ],
  },
  3: {
    covers: 'Part 7',
    id: 'try-chmod',
    title: 'chmod with letters in a real terminal',
    quick: [
      ['ls -l deploy.sh', 'Before: no x'],
      ['./deploy.sh', 'Refused: no x'],
      ['chmod u+x deploy.sh', 'Owner may run it'],
      ['./deploy.sh', 'Now it runs'],
      ['chmod o-r notes.txt', 'Others can’t read'],
      ['chmod go-rw .env', 'Group and others: no r, no w'],
      ['chmod a+r notes.txt', 'Everyone can read again'],
      ['chmod u=rw,go=r notes.txt', 'Set each class exactly'],
      ['ls -la', 'Check everything'],
    ],
    tasks: [
      {
        title: 'Make deploy.sh run',
        label: 'Use case: you wrote a deploy script, but it won’t run. Fix it with letters, so only you (the owner) can run it.',
        steps: ['Try to run ./deploy.sh.', 'Read the error. Give x to the owner only, with letters.', 'Run it again, then check its permissions.'],
        see: '🚀 Deploying the website… ✅ Done!, and -rwxrw-r-- for deploy.sh.',
        hint: [
          ['./deploy.sh', 'Permission denied: nobody has x yet.'],
          ['chmod u+x deploy.sh', 'u = the owner (you), + = add, x = execute. Group and others don’t change.'],
          ['./deploy.sh', 'It runs.'],
          ['ls -l deploy.sh', '-rwxrw-r--: x only for the owner.'],
        ],
        tests: [
          ['./deploy.sh was refused first', (st) => refused(st, /^\.\/deploy\.sh$/)],
          ['Only the owner has x', (st) => (mode(st, 'deploy.sh') & 0o111) === 0o100],
          ['You used letters', (st) => did(st, new RegExp(LETTERS.source + 'deploy\\.sh$'))],
          ['./deploy.sh ran without an error', (st) => did(st, /^\.\/deploy\.sh$/)],
          ['You checked with ls -l', (st) => checkedAfter(st, /^chmod\s/, /^ls\s+-l/)],
        ],
      },
      {
        title: 'Lock the secrets',
        label: 'Use case: before you push your project, .env must be private and others must not read notes.txt. Letters only.',
        steps: [
          'Look at both files with ls -la.',
          'On .env, take read and write away from group and others, in one command.',
          'On notes.txt, take read away from others.',
          'Check again.',
        ],
        see: '.env is -rw------- and notes.txt is -rw-rw----.',
        hint: [
          ['ls -la', '.env is -rw-rw-r--, notes.txt is -rw-rw-r--.'],
          ['chmod go-rw .env', 'g and o together, minus r and w. Only you are left: rw-------.'],
          ['chmod o-r notes.txt', 'Others lose r. You and your group keep rw.'],
          ['ls -la', 'Check both lines.'],
        ],
        tests: [
          ['.env is rw------- (only you)', (st) => mode(st, '.env') === 0o600],
          ['Others can’t read notes.txt, but you and your group still can', (st) => (mode(st, 'notes.txt') & 0o444) === 0o440],
          ['You used letters, not numbers', (st) => did(st, LETTERS) && !did(st, NUMBERS, { ok: null })],
          ['You checked after your last chmod', (st) => checkedAfter(st, /^chmod\s/, /^ls\s+-l/)],
        ],
      },
    ],
  },
  4: {
    covers: 'Parts 8–9',
    id: 'try-numeric',
    title: 'chmod with numbers in a real terminal',
    quick: [
      ['ls -l', 'Before'],
      ['chmod 755 deploy.sh', 'rwxr-xr-x: everyone runs it, you change it'],
      ['chmod 644 notes.txt', 'rw-r--r--: a normal file'],
      ['chmod 600 .env', 'rw-------: a secret'],
      ['chmod 640 report.txt', 'rw-r-----: you + your group'],
      ['chmod 700 site', 'drwx------: a private folder'],
      ['chmod 755 site', 'drwxr-xr-x: a public folder'],
      ['ls -ld site', 'Check the folder'],
      ['ls -l', 'Check the files'],
    ],
    tasks: [
      {
        title: 'Ready to publish',
        label: 'Use case: the web server must be able to read your website, but only you may change it. Use numbers.',
        steps: ['The folder site: rwxr-xr-x.', 'index.html and style.css inside it: rw-r--r--.', 'Check the folder and the files.'],
        see: 'drwxr-xr-x for site, -rw-r--r-- for both files.',
        hint: [
          ['chmod 755 site', '7 = rwx for you. 5 = r-x for group and others: they may open the folder and read it.'],
          ['chmod 644 site/index.html site/style.css', '6 = rw-, 4 = r--. One chmod can change several files.'],
          ['ls -ld site', 'drwxr-xr-x'],
          ['ls -l site', 'Both files: -rw-r--r--'],
        ],
        tests: [
          ['site is rwxr-xr-x (755)', (st) => mode(st, 'site') === 0o755],
          ['index.html is rw-r--r-- (644)', (st) => mode(st, 'site/index.html') === 0o644],
          ['style.css is rw-r--r-- (644)', (st) => mode(st, 'site/style.css') === 0o644],
          ['You used numbers', (st) => did(st, NUMBERS)],
          ['You checked inside site', (st) => checkedAfter(st, /^chmod\s/, /^ls\s+-l\s+site\/?$/)],
        ],
      },
      {
        title: 'Private, team and public',
        label:
          'Use case: notes.txt is only for you. report.txt: you edit it, your group reads it, others get nothing. deploy.sh: everyone may run it, only you change it.',
        steps: ['Work out the three numbers first.', 'Set each file with chmod.', 'Check with ls -l.'],
        see: '-rw------- notes.txt, -rw-r----- report.txt, -rwxr-xr-x deploy.sh.',
        hint: [
          ['chmod 600 notes.txt', 'rw- = 4+2 = 6 for you, 0 for the rest.'],
          ['chmod 640 report.txt', '6 for you, r-- = 4 for your group, 0 for others.'],
          ['chmod 755 deploy.sh', 'rwx = 7 for you, r-x = 4+1 = 5 for group and others.'],
          ['ls -l', 'Read the three lines.'],
        ],
        tests: [
          ['notes.txt is rw------- (600)', (st) => mode(st, 'notes.txt') === 0o600],
          ['report.txt is rw-r----- (640)', (st) => mode(st, 'report.txt') === 0o640],
          ['deploy.sh is rwxr-xr-x (755)', (st) => mode(st, 'deploy.sh') === 0o755],
          ['You checked after your last chmod', (st) => checkedAfter(st, /^chmod\s/, /^ls\s+-l/)],
        ],
      },
    ],
  },
  5: {
    covers: 'Part 10',
    id: 'try-umask',
    title: 'umask in a real terminal',
    quick: [
      ['umask', 'Show the current umask'],
      ['touch a.txt', 'A new file'],
      ['ls -l a.txt', 'rw-rw-r-- with 0002'],
      ['umask 0022', 'The usual server default'],
      ['touch b.txt', 'Another new file'],
      ['ls -l b.txt', 'rw-r--r-- with 0022'],
      ['mkdir web', 'A new folder'],
      ['ls -ld web', 'drwxr-xr-x with 0022'],
      ['umask 0077', 'Very private'],
    ],
    tasks: [
      {
        title: 'Laptop vs server',
        label: 'Use case: Ubuntu on your laptop uses umask 0002; most servers use 0022. See what that changes for a new file.',
        steps: ['Show your umask.', 'Make a.txt and look at its permissions.', 'Switch to 0022. Make b.txt and look at it.'],
        see: 'a.txt is -rw-rw-r-- (664). b.txt is -rw-r--r-- (644): the group lost w.',
        hint: [
          ['umask', '0002: switch off w for others.'],
          ['touch a.txt', 'Files start from rw-rw-rw- (666).'],
          ['ls -l a.txt', '666 minus others’ w = rw-rw-r--.'],
          ['umask 0022', 'Now switch off w for group and others.'],
          ['touch b.txt', 'A new file with the new umask.'],
          ['ls -l b.txt', 'rw-r--r--. a.txt didn’t change: umask only affects new files.'],
        ],
        tests: [
          ['You showed the umask', (st) => did(st, /^umask$/)],
          ['a.txt is rw-rw-r-- (made with 0002)', (st) => mode(st, 'a.txt') === 0o664],
          ['The umask is now 0022', (st) => st.umask === '0022'],
          ['b.txt is rw-r--r-- (made with 0022)', (st) => mode(st, 'b.txt') === 0o644],
          ['You looked at b.txt with ls -l', (st) => did(st, /^ls\s+-l\s+b\.txt$/)],
        ],
      },
      {
        title: 'Private by default',
        label: 'Use case: you’re about to save SSH keys. Everything new should be for you only, without a chmod after each file.',
        steps: ['Set a umask that switches off everything for group and others.', 'Make a folder keys, and a file keys/id.txt.', 'Check both.'],
        see: 'drwx------ for keys and -rw------- for keys/id.txt.',
        hint: [
          ['umask 0077', '7 = switch off r, w and x for group and for others.'],
          ['mkdir keys', 'Folders start from 777, so 777 − 077 = 700.'],
          ['touch keys/id.txt', 'Files start from 666, so 600.'],
          ['ls -ld keys', 'drwx------'],
          ['ls -l keys', '-rw------- id.txt'],
        ],
        tests: [
          ['The umask is 0077', (st) => st.umask === '0077'],
          ['keys is drwx------ (700)', (st) => mode(st, 'keys') === 0o700],
          ['keys/id.txt is rw------- (600)', (st) => mode(st, 'keys/id.txt') === 0o600],
          ['You looked at the keys folder itself', (st) => did(st, LS_LD('keys'))],
        ],
      },
    ],
  },
  6: {
    covers: 'Parts 11–12',
    id: 'try-su',
    title: 'sudo and su in a real terminal',
    quick: [
      ['sudo -l', 'What may I run with sudo?'],
      ['cat /root/secret.txt', 'Refused'],
      ['sudo cat /root/secret.txt', 'One command as root'],
      ['su -', 'Fails on Ubuntu: root has no password'],
      ['sudo -i', 'Become root: the prompt ends in #'],
      ['whoami', 'Who am I now?'],
      ['exit', 'Back to the one before'],
      ['su - demo', 'Become demo, fresh login'],
      ['whoami', 'Now you’re demo'],
      ['exit', 'Back to student'],
      ["su -c 'ls -l ~' demo", 'One command as demo'],
    ],
    tasks: [
      {
        title: 'Read a root-only file',
        label: 'Use case: the error you need is in a file only root can read. Read it with sudo, then try a full root login, and get back safely.',
        steps: [
          'Try to read /root/secret.txt.',
          'Check what you may run with sudo.',
          'Read the file with sudo.',
          'Become root with a full login, check who you are, then go back.',
        ],
        see: 'only root can read me, then a prompt ending in #, then student again.',
        hint: [
          ['cat /root/secret.txt', 'Permission denied.'],
          ['sudo -l', '(ALL : ALL) ALL: you may run anything with sudo.'],
          ['sudo cat /root/secret.txt', 'Root runs just this one command for you.'],
          ['sudo -i', 'A full root login. (su - fails on Ubuntu: root has no password.)'],
          ['whoami', 'root. The prompt ends in #.'],
          ['exit', 'Back to student. Don’t stay root!'],
        ],
        tests: [
          ['cat /root/secret.txt was refused', (st) => refused(st, /^cat\s+\/root\/secret\.txt$/, 'student')],
          ['You checked sudo -l', (st) => did(st, /^sudo\s+-l$/)],
          ['sudo cat read the file', (st) => did(st, /^sudo\s+cat\s+\/root\/secret\.txt$/)],
          ['whoami said root', (st) => did(st, /^whoami$/, { user: 'root' })],
          ['You’re back as student', (st) => st.user === 'student' && did(st, /^(exit|logout)$/, { user: 'root', ok: null })],
        ],
      },
      {
        title: 'See what demo sees',
        label: 'Use case: demo says “I can’t open your folder”. Log in as demo to check, then come back.',
        steps: [
          'Become demo with a fresh login. Check who you are.',
          'Read diary.txt in demo’s home.',
          'As demo, try ls /home/student. Why is demo refused?',
          'Go back to student. Then run ls -l ~ as demo, without switching.',
        ],
        see: 'Dear diary…, then Permission denied for /home/student (it’s drwxr-x---: demo is “others”).',
        hint: [
          ['su - demo', 'Type demo’s password (any text works here). - gives a fresh login: you start in /home/demo.'],
          ['whoami', 'demo'],
          ['cat diary.txt', 'Dear diary…'],
          ['ls /home/student', 'Refused. /home/student is drwxr-x--- student student, and demo isn’t in the group student.'],
          ['exit', 'Back to student.'],
          ["su -c 'ls -l ~' demo", 'Runs one command as demo, then you’re straight back.'],
        ],
        tests: [
          ['whoami said demo', (st) => did(st, /^whoami$/, { user: 'demo' })],
          [
            'demo read diary.txt',
            (st) =>
              did(st, /^cat\s+(~\/|\/home\/demo\/)?diary\.txt$/, {
                user: 'demo',
              }),
          ],
          ['demo was refused /home/student', (st) => refused(st, /^(ls|cd)\s+(-\w+\s+)?\/home\/student\/?$/, 'demo')],
          ['You’re back as student', (st) => st.user === 'student' && did(st, /^(exit|logout)$/, { user: 'demo', ok: null })],
          ['su -c ran one command as demo', (st) => did(st, /^su\s+-c\s/, { user: 'student' })],
        ],
      },
    ],
  },
  7: {
    covers: 'Part 13',
    id: 'try-accounts',
    title: 'User accounts in a real terminal',
    quick: [
      ['useradd -m john', 'Refused: needs sudo'],
      ['sudo useradd -m -s /bin/bash john', 'Add john, home folder, bash'],
      ['sudo passwd john', 'Give john a password'],
      ['id john', 'john’s UID and groups'],
      ['grep john /etc/passwd', 'john’s line'],
      ['ls -ld /home/john', 'john’s home folder'],
      ['sudo usermod -s /bin/sh john', 'Change john’s shell'],
      ['sudo userdel -r john', 'Delete john and the home folder'],
      ['ls /home', 'Who has a home folder?'],
    ],
    tasks: [
      {
        title: 'A new intern',
        label: 'Use case: riya starts today and needs an account with a home folder, the bash shell and a password.',
        steps: [
          'Try to add riya without sudo. Why is it refused?',
          'Add riya with a home folder and the bash shell.',
          'Give riya a password.',
          'Check riya’s account and home folder.',
        ],
        see: 'riya’s line ends in /home/riya:/bin/bash, and drwxr-x--- riya riya for /home/riya.',
        hint: [
          ['useradd -m riya', 'Refused: adding users changes /etc/passwd, which only root may change.'],
          ['sudo useradd -m -s /bin/bash riya', '-m makes the home folder, -s sets the shell.'],
          ['sudo passwd riya', 'Without a password, riya can’t log in.'],
          ['grep riya /etc/passwd', 'riya:x:1002:…:/home/riya:/bin/bash'],
          ['ls -ld /home/riya', 'Owned by riya.'],
        ],
        tests: [
          ['useradd without sudo was refused', (st) => refused(st, /^useradd\b/)],
          ['riya exists, with a home folder', (st) => !!st.users.riya && !!node(st, '/home/riya')],
          ['riya’s shell is /bin/bash', (st) => st.users.riya?.shell === '/bin/bash'],
          ['riya has a password', (st) => !!st.users.riya?.pw],
          ['You checked riya’s account', (st) => did(st, /^(id\s+riya|grep\s+riya\s+\/etc\/passwd)$/)],
          ['You looked at /home/riya', (st) => did(st, LS_LD('\\/home\\/riya'))],
        ],
      },
      {
        title: 'The intern leaves',
        label: 'Use case: the account intern is no longer needed. Remove it and its home folder, and check nothing is left.',
        steps: ['Check that intern and /home/intern exist.', 'Delete intern and the home folder in one command.', 'Check both are gone.'],
        see: 'id: ‘intern’: no such user, and no intern in ls /home.',
        hint: [
          ['id intern', 'The account exists.'],
          ['ls /home', 'demo intern student'],
          ['sudo userdel -r intern', '-r removes the home folder too. (“mail spool not found” is normal.)'],
          ['id intern', 'no such user'],
          ['ls /home', 'intern is gone.'],
        ],
        setup: withIntern,
        tests: [
          [
            'You checked intern before deleting',
            (st) => {
              const look = firstAt(st, CHECK_INTERN, null)
              const del = firstAt(st, /userdel/, null)
              return look >= 0 && (del < 0 || look < del)
            },
          ],
          ['The account intern is gone', (st) => !st.users.intern],
          ['/home/intern is gone too', (st) => !node(st, '/home/intern')],
          ['You checked afterwards', (st) => !st.users.intern && st.events.slice(lastAt(st, /userdel/, null) + 1).some((e) => CHECK_INTERN.test(e.line))],
        ],
      },
    ],
  },
  8: {
    covers: 'Part 14',
    id: 'try-groups',
    title: 'Groups in a real terminal',
    quick: [
      ['sudo groupadd design', 'Make a group'],
      ['grep design /etc/group', 'Its line in /etc/group'],
      ['groups demo', 'demo’s groups'],
      ['sudo usermod -aG design demo', 'Add demo, keep the rest'],
      ['groups demo', 'Check'],
      ['sudo usermod -aG design student', 'Add yourself'],
      ['id', 'Your groups in this login'],
      ['id student', 'Your groups on record'],
    ],
    tasks: [
      {
        title: 'Make a design team',
        label: 'Use case: you start a design team. Make the group and join it yourself, keeping your other groups.',
        steps: ['Create the group design.', 'Add yourself to it.', 'Compare id with id student. Which one shows design?', 'Find design’s line in /etc/group.'],
        see: 'id student shows design, plain id doesn’t (not until you log in again). design:x:1003:student',
        hint: [
          ['sudo groupadd design', 'Only root may add groups.'],
          ['sudo usermod -aG design student', '-a = add to the list. Without -a you’d lose sudo and devs!'],
          ['id', 'This login still has your old groups.'],
          ['id student', 'The record already has design.'],
          ['grep design /etc/group', 'name : x : GID : members'],
        ],
        tests: [
          ['The group design exists', (st) => 'design' in st.groups],
          ['You’re in design', (st) => !!st.users.student?.groups.includes('design')],
          ['You kept sudo and devs', (st) => did(st, /usermod/) && ['sudo', 'devs'].every((g) => st.users.student?.groups.includes(g))],
          ['You compared id and id student', (st) => checkedAfter(st, /usermod/, /^id$/) && checkedAfter(st, /usermod/, /^id\s+student$/)],
          ['You found design in /etc/group', (st) => did(st, /^grep\s+design\s+\/etc\/group$/)],
        ],
      },
      {
        title: 'The -a trap',
        label: 'Use case: the design group already exists. demo must join it, but demo is also in devs. Forget -a and demo drops out of devs.',
        steps: ['Look at demo’s groups first.', 'Add demo to design without losing devs.', 'Check again.'],
        see: 'demo : demo devs design',
        hint: [
          ['groups demo', 'demo : demo devs'],
          ['sudo usermod -aG design demo', '-a adds design to the list. -G alone would replace the list: demo would lose devs.'],
          ['groups demo', 'demo : demo devs design'],
        ],
        setup: withDesign,
        tests: [
          [
            'You looked at demo’s groups first',
            (st) => {
              const look = firstAt(st, /^(groups|id)\s+demo$/)
              const change = firstAt(st, /usermod/, null)
              return look >= 0 && (change < 0 || look < change)
            },
          ],
          ['demo is in design', (st) => !!st.users.demo?.groups.includes('design')],
          ['demo is still in devs', (st) => did(st, /usermod/) && !!st.users.demo?.groups.includes('devs')],
          ['You checked again afterwards', (st) => checkedAfter(st, /usermod/, /^(groups|id)\s+demo$/)],
        ],
      },
    ],
  },
  9: {
    covers: 'Part 15',
    id: 'try-chown',
    title: 'chown and chgrp in a real terminal',
    quick: [
      ['ls -l', 'Owner and group of each file'],
      ['chown demo report.txt', 'Refused: needs sudo'],
      ['sudo chown demo report.txt', 'demo owns it now'],
      ['chgrp devs notes.txt', 'Group devs (no sudo needed)'],
      ['sudo chown :devs deploy.sh', 'Only the group'],
      ['sudo chown -R demo:devs site', 'Folder + everything inside'],
      ['ls -ld site', 'The folder'],
      ['ls -l site', 'The files inside'],
    ],
    tasks: [
      {
        title: 'Hand over the report',
        label: 'Use case: demo now owns the report, and notes.txt should belong to your team, devs.',
        steps: [
          'Try to give report.txt to demo without sudo.',
          'Do it with sudo.',
          'Put notes.txt in the group devs (no sudo needed: you own it and you’re in devs).',
          'Check with ls -l.',
        ],
        see: 'demo student for report.txt, student devs for notes.txt.',
        hint: [
          ['chown demo report.txt', 'Operation not permitted: only root may give a file away.'],
          ['sudo chown demo report.txt', 'Now demo owns it.'],
          ['chgrp devs notes.txt', 'You own notes.txt and you’re in devs, so you may.'],
          ['ls -l', 'Read the owner and group columns.'],
        ],
        tests: [
          ['chown without sudo was refused', (st) => refused(st, /^chown\s/)],
          ['demo owns report.txt', (st) => node(st, at('report.txt'))?.owner === 'demo'],
          ['notes.txt is in the group devs', (st) => node(st, at('notes.txt'))?.group === 'devs'],
          ['You checked with ls -l', (st) => checkedAfter(st, /^(sudo\s+)?ch(own|grp)\s/, /^ls\s+-l/)],
        ],
      },
      {
        title: 'The website goes to the team',
        label: 'Use case: demo takes over the website, and the devs group shares it. Change the folder and everything in it at once.',
        steps: [
          'Give site and everything inside to owner demo, group devs, in one command.',
          'Check inside site.',
          'Can you still change site/index.html? Try touch site/index.html.',
        ],
        see: 'demo devs on every line. touch works: you’re in devs, and the group has rw.',
        hint: [
          ['sudo chown -R demo:devs site', 'owner:group in one go. -R = the folder and everything inside.'],
          ['ls -l site', 'demo devs on both files.'],
          ['touch site/index.html', 'Works: the files are rw-rw-r--, and you get the group’s rw because you’re in devs.'],
        ],
        tests: [
          [
            'site and both files are demo:devs',
            (st) => ['site', 'site/index.html', 'site/style.css'].every((f) => node(st, at(f))?.owner === 'demo' && node(st, at(f))?.group === 'devs'),
          ],
          ['You checked inside site', (st) => checkedAfter(st, /chown/, /^ls\s+-l\s+site\/?$/)],
          [
            'You changed index.html through the group',
            (st) => node(st, at('site/index.html'))?.owner === 'demo' && checkedAfter(st, /chown/, /^touch\s+site\/index\.html$/),
          ],
        ],
      },
    ],
  },
  10: {
    covers: 'Part 16',
    id: 'try-special',
    title: 'Special permissions in a real terminal',
    quick: [
      ['ls -l /usr/bin/passwd', 's: setuid'],
      ['ls -ld /tmp', 't: the sticky bit'],
      ['rm /tmp/demo-notes.txt', 'Refused: sticky bit'],
      ['mkdir team', 'A new folder'],
      ['chgrp devs team', 'Group devs'],
      ['chmod g+s team', 'setgid with letters'],
      ['chmod 2775 team', 'setgid with numbers'],
      ['touch team/a.txt', 'A new file inside'],
      ['ls -l team', 'Its group is devs'],
    ],
    tasks: [
      {
        title: 'Spot s and t',
        label: 'Use case: you see a strange s and t in ls -l. Find them, and see what the t does.',
        steps: ['Find the s on the passwd program.', 'Find the t on /tmp.', 'Try to delete demo’s file in /tmp. Why can’t you, when /tmp is rwxrwxrwt?'],
        see: '-rwsr-xr-x for passwd, drwxrwxrwt for /tmp, and Operation not permitted for demo’s file.',
        hint: [
          ['ls -l /usr/bin/passwd', 'rws: s in the owner’s x spot = setuid. passwd runs as root, so it can save your new password.'],
          ['ls -ld /tmp', 'rwt: t in others’ x spot = the sticky bit.'],
          ['rm /tmp/demo-notes.txt', 'Refused: in a sticky folder you may only delete your own files.'],
        ],
        tests: [
          ['You found setuid on passwd', (st) => did(st, /^ls\s+-l\s+\/usr\/bin\/passwd$/)],
          ['You found the sticky bit on /tmp', (st) => did(st, LS_LD('\\/tmp'))],
          ['Deleting demo’s file was refused', (st) => refused(st, /^rm\s+(-\w+\s+)?\/tmp\/demo-notes\.txt$/)],
          ['demo’s file is still there', (st) => did(st, /^rm\s/, { ok: null }) && !!node(st, '/tmp/demo-notes.txt')],
        ],
      },
      {
        title: 'A team folder that keeps its group',
        label: 'Use case: you and demo share a folder through devs. Every new file in it should belong to devs too.',
        steps: [
          'Make a folder team and put it in the group devs.',
          'Turn on setgid with letters.',
          'Now set it all with numbers: setgid + rwxrwxr-x.',
          'Make a file inside and check its group.',
        ],
        see: 'drwxrwsr-x student devs team, and team/a.txt in the group devs.',
        hint: [
          ['mkdir team', 'A new folder: group student.'],
          ['chgrp devs team', 'Now the group is devs.'],
          ['chmod g+s team', 'g+s = setgid. You’ll see rws in the group part.'],
          ['chmod 2775 team', '2 = setgid, then 775 = rwxrwxr-x.'],
          ['touch team/a.txt', 'A new file inside.'],
          ['ls -l team', 'a.txt’s group is devs, not student: setgid handed it down.'],
        ],
        tests: [
          ['team is in the group devs', (st) => node(st, at('team'))?.group === 'devs'],
          ['You used g+s (letters)', (st) => did(st, /^chmod\s+g\+s\s+team\/?$/)],
          ['team is drwxrwsr-x (2775)', (st) => mode(st, 'team') === 0o2775],
          [
            'A new file inside team got the group devs',
            (st) => Object.keys(st.fs).some((p) => p.startsWith(at('team/')) && !st.fs[p].dir && st.fs[p].group === 'devs'),
          ],
        ],
      },
    ],
  },
}
