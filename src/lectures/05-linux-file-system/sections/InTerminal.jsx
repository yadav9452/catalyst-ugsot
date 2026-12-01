import { Reveal, Section, Step } from '../../../design-system'
import { HOME, isDir } from './fsSim'
import Terminal from './Terminal'

/*
 * “Part N · In the terminal”, after each of Parts 5–11, so the whole lecture can be taught from this page:
 * 1. Run every command: click a command and it is typed and run in a live terminal.
 * 2. Practice in class: two thinking questions per part, each with its own terminal (any order). Each mixes the new commands with ideas from earlier in the
 *    lecture (folders, paths, shortcuts, names…), and only uses commands already taught. They tick themselves.
 */

const at = (n) => `${HOME}/${n}`
const has = (st, n) => at(n) in st.fs
const textOf = (st, n) => st.fs[at(n)]?.text ?? ''
const ranAfter = (st, first, then) => {
  const i = st.events.findIndex(first)
  return i >= 0 && st.events.slice(i + 1).some(then)
}
/** Did these things happen in this order (other commands in between are fine)? */
const inOrder = (st, preds) => {
  let i = 0
  for (const e of st.events) if (i < preds.length && preds[i](e)) i++
  return i === preds.length
}
const ls = (e) => e.cmd === 'ls' && e.ok
const GOOD = /^[a-z0-9]+([_-][a-z0-9]+)+$/
const catAuth = (e) => (e.cmd === 'cat' || e.cmd === 'less') && e.ok && e.cwdBefore === HOME && e.args.some((a) => a.endsWith('auth.log'))
const vimNotes = (st) => (st.saves ?? []).filter((x) => x.kind === 'vim' && x.path === at('notes.txt'))
const dirsIn = (st, d) =>
  Object.keys(st.fs)
    .filter((p) => p.startsWith(at(d) + '/') && !p.slice(at(d).length + 1).includes('/') && isDir(st.fs, p))
    .map((p) => p.slice(at(d).length + 1))
const lines = (t) =>
  t
    .split('\n')
    .map((l) => l.trim().toLowerCase())
    .filter(Boolean)

// Starting files for some parts.
const lookFiles = (fs) => ({
  ...fs,
  // m orders files for ls -t; it must match the dates shown (bigger = newer).
  [at('.bashrc')]: { text: '# shell settings\nalias ll="ls -la"', size: 3771, time: 'Nov 10 08:00', m: 1 },
  [at('.profile')]: { text: '# runs when you log in', size: 807, time: 'Nov 10 08:00', m: 1 },
  [at('report.pdf')]: { text: '', size: 183402, time: 'Nov 18 10:05', m: 2 },
  [at('projects')]: { dir: true, time: 'Nov 19 09:30', m: 3 },
  [at('Documents')]: { dir: true, time: 'Nov 20 16:40', m: 4 },
  [at('Documents/cv.pdf')]: { text: '', size: 91234, time: 'Nov 20 16:40', m: 4 },
  [at('song.mp3')]: { text: '', size: 5242880, time: 'Nov 22 21:47', m: 5 },
  [at('photo.jpg')]: { text: '', size: 2483112, time: 'Nov 25 18:02', m: 6 },
  [at('projects/portfolio')]: { dir: true, time: 'Nov 26 11:30', m: 7 },
  [at('notes.txt')]: { text: 'Buy milk\nPay fees\nCall Riya', time: 'Nov 27 09:14', m: 8 },
})

const WILD = ['a.txt', 'file0.txt', 'file1.txt', 'file2.txt', 'file10.txt', 'fileA.txt', 'filea.txt', 'photo.png', 'report.pdf', 'README.md', 'BACKUP.001', 'BACKUP.17']
const wildFiles = (fs) => ({
  ...fs,
  ...Object.fromEntries(WILD.map((n) => [at(n), { text: '' }])),
  [at('app.log')]: { text: '09:00 app started on port 3000' },
  [at('error.log')]: { text: '09:05 ERROR: database not reachable' },
  [at('debug.log')]: { text: '09:06 debug: retrying database' },
})

const homeOnly = (fs) => Object.fromEntries(Object.entries(fs).filter(([p]) => !p.startsWith(HOME + '/') || p === at('.bashrc')))
const tidyFiles = (fs) => ({
  ...homeOnly(fs),
  [at('index.html')]: { text: '<h1>My website</h1>' },
  [at('about-draft.html')]: { text: '<h1>About me</h1>' },
  [at('notes.txt')]: { text: 'Ideas for the next version' },
  [at('old.log')]: { text: 'Nov 18 server started' },
  [at('debug.log')]: { text: 'Nov 18 debug: page loaded' },
  [at('temp')]: { dir: true },
})

const editFiles = (fs) => ({
  ...fs,
  [at('todo.txt')]: { text: 'Learn Linux' },
  [at('site')]: { dir: true },
  [at('site/config.txt')]: { text: 'title=My Site\nport=3000' },
})

const PARTS = {
  5: {
    id: 'try-navigate',
    title: 'Move around in a real terminal',
    quick: [
      ['pwd', 'Where am I?'],
      ['ls', 'What’s here?'],
      ['cd /var/log', 'Go to a folder by its full path'],
      ['pwd', 'Check: you moved'],
      ['ls', 'Look around there'],
      ['cd ..', 'Up one folder'],
      ['cd ~', 'Straight home (cd alone does the same)'],
      ['cd -', 'Back to the folder you were just in'],
      ['cd ~/projects', 'Into a folder inside your home'],
      ['ls /etc', 'Look into a folder without going there'],
    ],
    tasks: [
      {
        title: "Settings, then logs",
        label: "Use case: you need the computer’s name (kept in /etc) and then the server logs (kept in /var/log).",
        steps: [
          "Go into the folder /etc.",
          "List what’s inside it. Can you spot the file called hostname?",
          "Now go to /var/log. Don’t type the whole path: start with .. to go up one folder first.",
          "Show where you are with pwd.",
        ],
        see: "hostname in the list, then /var/log when you run pwd.",
        hint: [
          ["cd /etc", "Settings live in /etc. It starts with /, so this is an absolute path from the root."],
          ["ls", "List /etc. The file hostname holds this computer’s name."],
          ["cd ../var/log", ".. climbs from /etc up to /, then var/log goes down to the logs. A relative path."],
          ["pwd", "Prints /var/log: you made it."],
        ],
        tests: [
          ['You went into /etc', (st) => st.events.some((e) => e.cmd === 'cd' && e.cwdAfter === '/etc')],
          ['You listed /etc from inside it', (st) => st.events.some((e) => ls(e) && e.cwdBefore === '/etc')],
          ['You reached /var/log with a path starting with ..', (st) => st.events.some((e) => e.cmd === 'cd' && e.cwdBefore === '/etc' && e.cwdAfter === '/var/log' && !!e.args[0]?.startsWith('..'))],
          ['pwd printed /var/log', (st) => st.events.some((e) => e.cmd === 'pwd' && e.cwdBefore === '/var/log')],
        ],
      },
      {
        title: "Shortcuts only",
        label: "Use case: practise the three shortcuts. .. means one folder up, ~ means your home folder, and - means the folder you were just in.",
        steps: [
          "Go to /var/log/nginx. This is the only time you type a full path.",
          "Go up two folders in one command, using .. twice. Check where you are with pwd.",
          "Go to your home folder using ~.",
          "Go back to the folder you were just in, using -.",
        ],
        see: "/var after pwd, and /var again at the end.",
        hint: [
          ["cd /var/log/nginx", "Your one full path."],
          ["cd ../..", "Each .. is one folder up: nginx → log → var. Two levels in one command."],
          ["pwd", "Prints /var."],
          ["cd ~", "~ means your home folder. (cd on its own does the same.)"],
          ["cd -", "- means “the folder I was just in”, so you land back in /var."],
        ],
        tests: [
          ['You went to /var/log/nginx', (st) => st.events.some((e) => e.cmd === 'cd' && e.cwdAfter === '/var/log/nginx')],
          ['You went up two folders in one command, without a full path', (st) => st.events.some((e) => e.cmd === 'cd' && e.cwdBefore === '/var/log/nginx' && e.cwdAfter === '/var' && !e.args[0]?.startsWith('/'))],
          ['pwd printed /var', (st) => st.events.some((e) => e.cmd === 'pwd' && e.cwdBefore === '/var')],
          ['You went home from /var', (st) => st.events.some((e) => e.cmd === 'cd' && e.cwdBefore === '/var' && e.cwdAfter === HOME)],
          ['cd - brought you back to /var', (st) => st.events.some((e) => e.cmd === 'cd' && e.args[0] === '-' && e.cwdAfter === '/var')],
        ],
      },
    ],
  },
  6: {
    id: 'try-look',
    title: 'Look around and read files',
    setup: lookFiles,
    quick: [
      ['ls -l', 'Details: size, date, owner'],
      ['ls -a', 'Show hidden files too'],
      ['ls -la', 'Details and hidden files'],
      ['ls -lh', 'Sizes people can read: 2.4M'],
      ['ls -lt', 'Newest first'],
      ['ls -lS', 'Biggest first'],
      ['ls -r', 'Reverse the order'],
      ['ls -F', 'A / after every folder'],
      ['ls -R', 'Folders inside folders too'],
      ['cat notes.txt', 'Print a short file'],
      ['less /var/log/syslog', 'Read a long file page by page'],
    ],
    tasks: [
      {
        title: "Who logged in?",
        label: "Use case: check who logged in today. The log files are in /var/log, and you stay in your home folder (don’t use cd).",
        steps: ["List the folder /var/log with details (sizes and dates).", "Print the file /var/log/auth.log.", "Read it: who logged in, and at what time?"],
        see: "student logged in at 09:12.",
        hint: [
          ["ls -l /var/log", "Give ls a path and it lists that folder without you moving. -l adds sizes and dates."],
          ["cat /var/log/auth.log", "cat prints the file. The full path works from anywhere."],
          ["(read the line)", "“09:12 … Accepted password for student”: student logged in at 09:12."],
        ],
        tests: [
          ['You listed /var/log with details, from home', (st) => st.events.some((e) => ls(e) && e.flags.includes('l') && e.cwdBefore === HOME && e.args.some((a) => ['/var/log', '../../var/log'].includes(a.replace(/\/$/, ''))))],
          ['You printed auth.log, from home', (st) => st.events.some(catAuth)],
          ['No cd before reading the log', (st) => {
            const i = st.events.findIndex(catAuth)
            return i >= 0 && !st.events.slice(0, i).some((e) => e.cmd === 'cd' && e.cwdAfter !== HOME)
          }],
        ],
      },
      {
        title: "Disk almost full",
        label: "Use case: your home folder is almost full. Use ls to find what to clean up. Use one ls command for each step.",
        steps: [
          "List the files biggest first, with sizes in K and M (like 5.0M). Which file is the biggest?",
          "List the files newest first. Which file was changed most recently?",
          "Show the hidden files too. Which hidden file is there besides .bashrc? Print it.",
        ],
        see: "song.mp3 is the biggest (5.0M), notes.txt is the newest, and the other hidden file is .profile.",
        hint: [
          ["ls -lSh", "-l details, -S biggest first, -h sizes in K and M. song.mp3 (5.0M) is on top."],
          ["ls -lt", "-t sorts by time, newest first. notes.txt (Nov 27) is on top."],
          ["ls -a", "-a shows hidden files, the ones starting with a dot: .bashrc and .profile."],
          ["cat .profile", "Print the other hidden file."],
        ],
        tests: [
          ['Biggest first, sizes in K and M (ls -lSh)', (st) => st.events.some((e) => ls(e) && ['l', 'S', 'h'].every((f) => e.flags.includes(f)))],
          ['Newest first, with details (ls -lt)', (st) => st.events.some((e) => ls(e) && e.flags.includes('l') && e.flags.includes('t'))],
          ['Hidden files shown (ls -a)', (st) => st.events.some((e) => ls(e) && e.flags.includes('a'))],
          ['You printed .profile', (st) => st.events.some((e) => (e.cmd === 'cat' || e.cmd === 'less') && e.ok && e.args.some((a) => a.endsWith('.profile')))],
        ],
      },
    ],
  },
  8: {
    id: 'try-names',
    title: 'Names in a real terminal',
    quick: [
      ['mkdir my photos', 'A space splits it into TWO folders'],
      ['ls', 'See: my and photos'],
      ['mkdir "my photos"', 'Quotes keep it as one name'],
      ['mkdir my-photos', 'Better: no space at all'],
      ['mkdir Photos', 'Capital P: a different folder!'],
      ['ls', 'Compare the names'],
      ['cd "my photos"', 'A space means quotes, every time'],
    ],
    tasks: [
      {
        title: "Project folders",
        label: "Use case: folders for “My Portfolio”, “Todo App 2026” and “Weather API”.",
        steps: [
          "Inside the projects folder, make the three folders with terminal-friendly names: small letters, and - instead of each space.",
          "List the projects folder to check the names.",
          "Try cd Projects (with a capital P). Why does it fail?",
        ],
        see: "my-portfolio, todo-app-2026 and weather-api. Projects fails because P and p are different letters.",
        hint: [
          ["mkdir projects/my-portfolio projects/todo-app-2026 projects/weather-api", "Small letters, a - instead of each space. mkdir can make several folders at once."],
          ["ls projects", "Check the three names."],
          ["cd Projects", "Fails: “No such file or directory”. Linux treats P and p as different letters, and only projects exists."],
        ],
        tests: [
          ['3 folders in projects with good names', (st) => dirsIn(st, 'projects').filter((n) => GOOD.test(n)).length >= 3],
          ['You listed projects', (st) => st.events.some((e) => ls(e) && (e.args.some((a) => a.replace(/\/$/, '').endsWith('projects')) || e.cwdBefore === at('projects')))],
          ['cd Projects failed: capitals matter', (st) => st.events.some((e) => e.cmd === 'cd' && !e.ok && e.args[0]?.startsWith('Projects'))],
        ],
      },
      {
        title: "The space trap",
        label: "Use case: a teammate wants a folder called my photos.",
        steps: ["Run mkdir my photos, then list your files. How many folders did it make?", "Now make my photos as ONE folder.", "Go into that folder and show where you are with pwd."],
        see: "First two folders, my and photos. Then pwd shows /home/student/my photos.",
        hint: [
          ["mkdir my photos", "The space splits the name, so mkdir gets two names and makes TWO folders."],
          ["ls", "You see my and photos."],
          ["mkdir \"my photos\"", "Quotes keep the space inside one name: one folder."],
          ["cd \"my photos\"", "You need the quotes again, every single time. That is why developers avoid spaces."],
          ["pwd", "Prints /home/student/my photos."],
        ],
        tests: [
          ['mkdir my photos made two folders: my and photos', (st) => isDir(st.fs, at('my')) && isDir(st.fs, at('photos'))],
          ['One folder called “my photos” exists', (st) => isDir(st.fs, at('my photos'))],
          ['pwd ran inside “my photos”', (st) => st.events.some((e) => e.cmd === 'pwd' && e.cwdBefore === at('my photos'))],
        ],
      },
    ],
  },
  7: {
    id: 'try-create',
    title: 'Create folders and files',
    quick: [
      ['mkdir website', 'Make a folder'],
      ['mkdir -p website/css/img', 'Make folders inside folders'],
      ['touch website/index.html', 'Make an empty file'],
      ['ls -R website', 'See everything you made'],
      ['cat > notes.txt', 'Type lines, then Ctrl + D to save'],
      ['cat notes.txt', 'Check what you typed'],
      ['echo "Hello" > hello.txt', 'Make a file with text in it'],
      ['echo "World" >> hello.txt', 'Add a line at the end'],
      ['cat hello.txt', 'Check: two lines'],
      ['echo "Hi" > hello.txt', 'Careful: > replaces everything'],
      ['cat hello.txt', 'Check again: one line left'],
    ],
    tasks: [
      {
        title: "Website skeleton",
        label: "Use case: start a new website. Build the folders and files below with just two commands, then show them as a tree.",
        pre: 'portfolio/\n├── index.html\n├── css/\n│   └── style.css\n└── images/',
        steps: [
          "Make all the folders (portfolio, css and images) with one command.",
          "Make both files (index.html and style.css) with one command.",
          "Show everything inside portfolio, folders inside folders too.",
        ],
        see: "css, images and index.html inside portfolio, and style.css inside css.",
        hint: [
          ["mkdir -p portfolio/css portfolio/images", "-p also makes the parent folder portfolio. Two folder paths in one command."],
          ["touch portfolio/index.html portfolio/css/style.css", "touch makes empty files. Two paths, two files."],
          ["ls -R portfolio", "-R lists folders inside folders, so you see the whole tree."],
        ],
        tests: [
          ['portfolio/css and portfolio/images exist', (st) => isDir(st.fs, at('portfolio/css')) && isDir(st.fs, at('portfolio/images'))],
          ['index.html and css/style.css exist', (st) => has(st, 'portfolio/index.html') && has(st, 'portfolio/css/style.css')],
          ['You showed the tree with ls -R', (st) => st.events.some((e) => ls(e) && e.flags.includes('R'))],
        ],
      },
      {
        title: "Home page, no editor",
        // Its own terminal, so start with the folder from Question 1 already there.
        setup: (fs) => ({ ...fs, [at('portfolio')]: { dir: true }, [at('portfolio/index.html')]: { text: '' } }),
        label: "Use case: put two lines of HTML into portfolio/index.html without opening an editor.",
        steps: [
          "Write the first line into portfolio/index.html: <h1>My Portfolio</h1>",
          "Add a second line at the end: <p>Hello!</p> (don’t delete the first line!)",
          "Go into the portfolio folder and print index.html.",
        ],
        see: "Both lines, with <h1>My Portfolio</h1> first.",
        hint: [
          ["echo \"<h1>My Portfolio</h1>\" > portfolio/index.html", "> writes line 1 (and replaces whatever was there). Quotes keep < and > as text."],
          ["echo \"<p>Hello!</p>\" >> portfolio/index.html", ">> adds line 2 at the end. A single > here would wipe line 1."],
          ["cd portfolio", "Step into the folder."],
          ["cat index.html", "A relative path: the file is right here. Both lines appear."],
        ],
        tests: [
          ['Line 1 is <h1>My Portfolio</h1>', (st) => lines(textOf(st, 'portfolio/index.html'))[0] === '<h1>my portfolio</h1>'],
          ['Line 2 is <p>Hello!</p>', (st) => lines(textOf(st, 'portfolio/index.html'))[1] === '<p>hello!</p>'],
          ['You printed it from inside portfolio', (st) => st.events.some((e) => e.cmd === 'cat' && e.ok && e.cwdBefore === at('portfolio') && e.args.includes('index.html'))],
        ],
      },
    ],
  },
  9: {
    id: 'try-edit',
    title: 'Edit files in the terminal',
    setup: editFiles,
    quick: [
      ['nano notes.txt', 'Open notes.txt in nano'],
      ['cat notes.txt', 'Check what was saved'],
      ['vim todo.txt', 'Open todo.txt in vim'],
      ['cat todo.txt', 'Check what was saved'],
    ],
    tasks: [
      {
        title: "Change the port",
        label: "Use case: site/config.txt says port=3000, but the site needs 8080.",
        steps: ["Print site/config.txt to check what it says.", "Open it in nano and change 3000 to 8080. Save and exit.", "Print the file again."],
        see: "port=8080 on the last line.",
        hint: [
          ["cat site/config.txt", "Read it first: port=3000 is the last line."],
          ["nano site/config.txt", "Open it in nano. The cursor waits at the end of the file."],
          ["Backspace × 4, then type 8080", "Deletes 3000 and puts 8080 in its place."],
          ["Ctrl + O, then Enter", "Write Out (save). Enter keeps the name config.txt."],
          ["Ctrl + X", "Exit nano, back to the prompt."],
          ["cat site/config.txt", "Check: port=8080."],
        ],
        tests: [
          ['You checked the file with cat', (st) => st.events.some((e) => e.cmd === 'cat' && e.ok && e.args.some((a) => a.endsWith('config.txt')))],
          ['nano saved site/config.txt', (st) => (st.saves ?? []).some((x) => x.kind === 'nano' && x.path === at('site/config.txt') && x.changed)],
          ['The file now says port=8080', (st) => textOf(st, 'site/config.txt').trim() === 'title=My Site\nport=8080'],
          ['You checked it again after nano', (st) => ranAfter(st, (e) => e.cmd === 'nano', (e) => e.cmd === 'cat' && e.ok && e.args.some((a) => a.endsWith('config.txt')))],
        ],
      },
      {
        title: "Save, then escape",
        label: "Use case: notes.txt has one line, Buy milk. Add a line in vim, then practise leaving vim without saving.",
        steps: [
          "Open notes.txt in vim. Add a new line: Revise Part 9. Save and quit.",
          "Open notes.txt in vim again. Type some rubbish, then quit WITHOUT saving.",
          "Print notes.txt.",
        ],
        see: "Two lines: Buy milk and Revise Part 9. No rubbish.",
        hint: [
          ["vim notes.txt", "Opens in NORMAL mode: keys are commands, not text."],
          ["i, Enter, type Revise Part 9", "i switches to INSERT mode. Enter starts a new line under Buy milk."],
          ["Esc, then :wq and Enter", "Back to NORMAL mode, then write and quit."],
          ["vim notes.txt, i, type rubbish", "Open it again and make a mess."],
          ["Esc, then :q! and Enter", "Quit and throw the changes away: the ! means “I really mean it”."],
          ["cat notes.txt", "Only Buy milk and Revise Part 9: the rubbish was never saved."],
        ],
        tests: [
          ['vim saved a change to notes.txt (:wq)', (st) => vimNotes(st).some((x) => x.changed)],
          ['Then you left vim without saving (:q!)', (st) => {
            const sv = vimNotes(st)
            const w = sv.findIndex((x) => x.changed)
            return w >= 0 && sv.slice(w + 1).some((x) => !x.changed)
          }],
          ['notes.txt is exactly: Buy milk, Revise Part 9', (st) => lines(textOf(st, 'notes.txt')).join('|') === 'buy milk|revise part 9'],
          ['You printed notes.txt after using vim', (st) => ranAfter(st, (e) => e.cmd === 'vim', (e) => e.cmd === 'cat' && e.ok && e.args.includes('notes.txt'))],
        ],
      },
    ],
  },
  10: {
    id: 'try-wild',
    title: 'Wildcards in a real terminal',
    setup: wildFiles,
    quick: [
      ['ls', 'All the files'],
      ['ls *.log', 'Every .log file'],
      ['ls *.txt', 'Every .txt file'],
      ['ls file?.txt', 'file + exactly one character'],
      ['ls file[0-9].txt', 'file + one digit'],
      ['ls [abc]*', 'Starts with a, b or c'],
      ['ls [!f]*', 'Does NOT start with f'],
      ['ls [[:upper:]]*', 'Starts with a capital'],
      ['ls BACKUP.[0-9][0-9][0-9]', 'BACKUP. + three digits'],
    ],
    tasks: [
      {
        title: "What broke the site?",
        label: "Use case: your site crashed. There are three log files here: app.log, debug.log and error.log.",
        steps: [
          "Print all three .log files with one command (use a wildcard).",
          "Read them: at what time did the database fail?",
          "List only the files whose names start with a capital letter.",
        ],
        see: "The database failed at 09:05. Then BACKUP.001, BACKUP.17 and README.md.",
        hint: [
          ["cat *.log", "The shell turns *.log into app.log debug.log error.log, so cat prints all three."],
          ["(read the lines)", "The ERROR line says 09:05: that is when the database failed."],
          ["ls [[:upper:]]*", "[[:upper:]] is any capital letter, * is the rest: BACKUP.001, BACKUP.17, README.md."],
        ],
        tests: [
          ['You printed every log with cat *.log', (st) => st.events.some((e) => e.cmd === 'cat' && e.ok && e.args.includes('*.log'))],
          ['You listed only names starting with a capital', (st) => st.events.some((e) => ls(e) && e.args.some((a) => a === '[[:upper:]]*' || a === '[A-Z]*'))],
        ],
      },
      {
        title: "Exactly the right files",
        label: "Use case: list exactly the files you need, with one wildcard pattern each time. No extra files may appear.",
        steps: [
          "List only file0.txt, file1.txt and file2.txt (not file10.txt, fileA.txt or filea.txt).",
          "List only the BACKUP file whose name ends in three digits (BACKUP.001, not BACKUP.17).",
        ],
        see: "file0.txt file1.txt file2.txt, then only BACKUP.001.",
        hint: [
          ["ls file?.txt", "Try it: ? is ANY one character, so fileA.txt and filea.txt sneak in. Not good enough."],
          ["ls file[0-9].txt", "[0-9] is exactly one digit: file0.txt file1.txt file2.txt. file10.txt has two digits, so it stays out."],
          ["ls BACKUP.[0-9][0-9][0-9]", "Three [0-9] = exactly three digits: only BACKUP.001."],
        ],
        tests: [
          ['One pattern listed only file0–file2', (st) => st.events.some((e) => ls(e) && e.args.some((a) => ['file[0-9].txt', 'file[012].txt', 'file[0-2].txt', 'file[[:digit:]].txt'].includes(a)))],
          ['One pattern listed only BACKUP.001', (st) => st.events.some((e) => ls(e) && e.args.some((a) => a === 'BACKUP.[0-9][0-9][0-9]' || a === 'BACKUP.[[:digit:]][[:digit:]][[:digit:]]'))],
        ],
      },
    ],
  },
  11: {
    id: 'try-ops',
    title: 'Copy, move, rename and delete',
    setup: tidyFiles,
    quick: [
      ['ls', 'Your website folder'],
      ['mkdir -p backup/today', 'A folder for copies'],
      ['cp index.html backup/today/', 'Copy into a folder'],
      ['cp *.html backup/today/', 'Copy many with a wildcard'],
      ['ls backup/today', 'Check the copies'],
      ['mv about-draft.html about.html', 'Rename'],
      ['mv -v notes.txt backup/', 'Move, and say what happened'],
      ['mv -n index.html backup/today/', 'Never overwrite what’s there'],
      ['rm -i old.log', 'Ask before deleting'],
      ['rm old.log', 'Delete a file (no undo!)'],
      ['rmdir temp', 'Remove an empty folder'],
      ['cp -r backup backup2', 'Copy a whole folder (-r)'],
      ['rm -r backup2', 'Delete a folder and all inside'],
    ],
    tasks: [
      {
        title: "Back up, then rename",
        label: "Use case: you put your website online today. Make a backup of the .html files first.",
        steps: [
          "Make the folder backup/2026-11-29 (a folder inside a folder) with one command.",
          "Copy all the .html files into it with one command (use a wildcard).",
          "Rename about-draft.html to about.html.",
        ],
        see: "The backup has index.html and about-draft.html; the main folder has about.html.",
        hint: [
          ["mkdir -p backup/2026-11-29", "-p makes backup and the dated folder inside it in one go. A good name: no spaces."],
          ["cp *.html backup/2026-11-29/", "*.html matches index.html and about-draft.html. Source first, destination last."],
          ["mv about-draft.html about.html", "mv renames. The copy in the backup keeps the old name."],
          ["ls backup/2026-11-29", "Check: both copies are there."],
        ],
        tests: [
          ['backup/2026-11-29 exists', (st) => isDir(st.fs, at('backup/2026-11-29'))],
          ['Both .html files copied there with one wildcard cp', (st) => has(st, 'backup/2026-11-29/index.html') && has(st, 'backup/2026-11-29/about-draft.html') && st.events.some((e) => e.cmd === 'cp' && e.ok && e.args.some((a) => a.includes('*')))],
          ['about-draft.html is now about.html', (st) => has(st, 'about.html') && !has(st, 'about-draft.html')],
        ],
      },
      {
        title: "Clean up safely",
        label: "Use case: remove the clutter from your website folder. Careful: rm has no undo.",
        steps: [
          "List all the .log files first, to see what will be deleted. Then delete them with the same pattern.",
          "Remove the empty folder temp.",
          "Make a new folder docs and move notes.txt into it.",
        ],
        see: "Only about-draft.html, docs and index.html are left: no .log files and no temp.",
        hint: [
          ["ls *.log", "See exactly what the pattern hits (old.log, debug.log) before deleting anything."],
          ["rm *.log", "Same pattern, now with rm. No undo, which is why you checked first."],
          ["rmdir temp", "rmdir only removes EMPTY folders: a safe way to delete a folder."],
          ["mkdir docs", "A new folder for documents."],
          ["mv notes.txt docs/", "mv into a folder moves the file there."],
        ],
        tests: [
          ['You checked *.log with ls before rm', (st) => inOrder(st, [(e) => ls(e) && e.args.includes('*.log'), (e) => e.cmd === 'rm' && e.args.includes('*.log')])],
          ['No .log files left', (st) => !has(st, 'old.log') && !has(st, 'debug.log')],
          ['The temp folder is gone', (st) => !has(st, 'temp')],
          ['notes.txt is inside docs', (st) => has(st, 'docs/notes.txt') && !has(st, 'notes.txt')],
        ],
      },
    ],
  },
}

/**
 * A live terminal at the top of each of Parts 5–11, so the instructor can type a command and show its output
 * right where the command is taught, without scrolling down to the practice section. Same files as that part’s practice.
 */
export function LiveTerminal({ part }) {
  const p = PARTS[part]
  return (
    <div className="l5-live">
      <Terminal setup={p.setup} welcome={['Type a command and press Enter. Tab completes names, ↑ repeats, ↺ Reset starts again.']} label={`Part ${part} live terminal: type a command`} />
    </div>
  )
}

export default function InTerminal({ part }) {
  const p = PARTS[part]
  return (
    <Section
      id={p.id}
      eyebrow={`Part ${part} · In the terminal`}
      title={p.title}
      intro="No Ubuntu needed: click a command to type and run it here, or type your own. Then try the practice in class."
      tone="red"
      steps={p.tasks.length}
    >
      <h3 className="sub l5-try-sub">Run every command from Part {part}</h3>
      <Reveal>
        <Terminal
          quick={p.quick}
          setup={p.setup}
          welcome={['Click a command above, or type one here. Tab completes names, ↑ repeats, help lists the commands.']}
          label={`Part ${part} terminal: type a command`}
        />
      </Reveal>
      {p.tasks.map((t, k) => (
        <Step n={k + 1} key={t.title} className="l5-practice-q">
          {k === 0 && <h3 className="sub l5-try-sub">Practice in class</h3>}
          <Terminal
            tasks={[t]}
            number={k + 1}
            setup={t.setup ?? p.setup}
            welcome={[]}
            label={`Part ${part}, question ${k + 1}: type a command`}
            win=""
          />
        </Step>
      ))}
    </Section>
  )
}
