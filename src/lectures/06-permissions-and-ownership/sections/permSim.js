/*
 * A small pretend Ubuntu shell for Lecture 6 that really checks permissions.
 *
 * State (plain object, a new one after every command):
 *   cwd, umask ('0002'), fs { path → node }, users { name → { uid, groups: [primary, ...secondary], home, shell, pw } },
 *   groups { name → gid }, user (who you are now), sgroups (the groups this login session got, see `id`),
 *   stack (earlier logins: su / sudo -i push, exit pops), sudoFor (sudo remembers your password).
 * Node: { dir?, type? ('b' | 'c'), link?, dev?, gen? ('passwd' | 'group'), mode (e.g. 0o644, special bits 0o7000 too), owner, group, text }.
 */
export const HOME = '/home/student'
export const HOST = 'laptop'

const f = (mode, owner, group, text = '') => ({ mode, owner, group, text })
const d = (mode, owner, group) => ({ dir: true, mode, owner, group })

export function makeFs() {
  return {
    '/': d(0o755, 'root', 'root'),
    '/dev': d(0o755, 'root', 'root'),
    '/dev/sda': { type: 'b', dev: '8, 0', mode: 0o660, owner: 'root', group: 'disk' },
    '/dev/tty': { type: 'c', dev: '5, 0', mode: 0o666, owner: 'root', group: 'tty' },
    '/etc': d(0o755, 'root', 'root'),
    '/etc/passwd': { gen: 'passwd', mode: 0o644, owner: 'root', group: 'root' },
    '/etc/group': { gen: 'group', mode: 0o644, owner: 'root', group: 'root' },
    '/etc/shadow': f(0o640, 'root', 'shadow', 'root:*:19700:0:99999:7:::\nstudent:$y$j9T$…:19700:0:99999:7:::'),
    '/home': d(0o755, 'root', 'root'),
    '/home/demo': d(0o750, 'demo', 'demo'),
    '/home/demo/diary.txt': f(0o600, 'demo', 'demo', 'Dear diary…'),
    '/home/student': d(0o750, 'student', 'student'),
    '/home/student/.env': f(0o664, 'student', 'student', 'API_KEY=sk_live_42'),
    '/home/student/deploy.sh': f(0o664, 'student', 'student', 'echo "🚀 Deploying the website…"\necho "✅ Done!"'),
    '/home/student/notes.txt': f(0o664, 'student', 'student', 'Remember: never chmod 777'),
    '/home/student/report.txt': f(0o664, 'student', 'student', 'Q3 report'),
    '/home/student/site': d(0o775, 'student', 'student'),
    '/home/student/site/index.html': f(0o664, 'student', 'student', '<h1>Hello</h1>'),
    '/home/student/site/style.css': f(0o664, 'student', 'student', 'h1 { color: red }'),
    '/root': d(0o700, 'root', 'root'),
    '/root/secret.txt': f(0o600, 'root', 'root', 'only root can read me'),
    '/tmp': d(0o1777, 'root', 'root'),
    '/tmp/demo-notes.txt': f(0o644, 'demo', 'demo', 'demo’s notes, please don’t delete'),
    '/usr': d(0o755, 'root', 'root'),
    '/usr/bin': d(0o755, 'root', 'root'),
    '/usr/bin/passwd': { ...f(0o4755, 'root', 'root', '(the passwd program)'), size: 68208 },
    '/usr/bin/python3': { link: 'python3.12', mode: 0o777, owner: 'root', group: 'root' },
    '/usr/bin/python3.12': { ...f(0o755, 'root', 'root', '(the Python program)'), size: 6890080 },
    '/var': d(0o755, 'root', 'root'),
    '/var/www': d(0o755, 'root', 'root'),
  }
}

export function makeUsers() {
  return {
    root: { uid: 0, groups: ['root'], home: '/root', shell: '/bin/bash', pw: false },
    student: { uid: 1000, groups: ['student', 'sudo', 'devs'], home: HOME, shell: '/bin/bash', pw: true, comment: 'Student' },
    demo: { uid: 1001, groups: ['demo', 'devs'], home: '/home/demo', shell: '/bin/sh', pw: true },
  }
}

export const makeGroups = () => ({ root: 0, tty: 5, disk: 6, sudo: 27, shadow: 42, student: 1000, demo: 1001, devs: 1002 })

/** A fresh machine. setup(state) may change it (add files, users…) and return it. */
export function makeState(setup) {
  const users = makeUsers()
  const st = {
    cwd: HOME,
    umask: '0002',
    fs: makeFs(),
    users,
    groups: makeGroups(),
    user: 'student',
    sgroups: [...users.student.groups],
    stack: [],
    sudoFor: null,
  }
  return setup ? (setup(st) ?? st) : st
}

export const COMMANDS = [
  'cat', 'cd', 'chgrp', 'chmod', 'chown', 'clear', 'cp', 'echo', 'exit', 'grep', 'groupadd', 'groups', 'help', 'id', 'ls', 'mkdir',
  'newgrp', 'passwd', 'pwd', 'rm', 'su', 'sudo', 'touch', 'umask', 'useradd', 'userdel', 'usermod', 'whoami',
]

/* ---------- Paths ---------- */

export const baseName = (p) => (p === '/' ? '/' : p.slice(p.lastIndexOf('/') + 1))
export const parentOf = (p) => (p === '/' ? '/' : p.slice(0, p.lastIndexOf('/')) || '/')
const join = (dir, n) => (dir === '/' ? '/' + n : dir + '/' + n)

/** /home/student/site → ~/site (for the user whose home is `home`) */
export const shortPath = (p, home = HOME) => (p === home ? '~' : home !== '/' && p.startsWith(home + '/') ? '~' + p.slice(home.length) : p)

export function resolve(cwd, arg, st) {
  const myHome = st?.users?.[st.user]?.home ?? HOME
  if (arg === undefined || arg === '' || arg === '~') return myHome
  let base = arg.startsWith('/') ? [] : cwd.split('/').filter(Boolean)
  const tilde = arg.match(/^~([a-z_][a-z0-9_-]*)?(\/|$)/i)
  if (tilde) {
    const h = tilde[1] ? (st?.users?.[tilde[1]]?.home ?? '/home/' + tilde[1]) : myHome
    base = h.split('/').filter(Boolean)
    arg = arg.slice(tilde[0].length)
  }
  for (const part of arg.split('/').filter(Boolean)) {
    if (part === '..') base.pop()
    else if (part !== '.') base.push(part)
  }
  return '/' + base.join('/')
}

export function children(fs, dir) {
  const pre = dir === '/' ? '/' : dir + '/'
  return Object.keys(fs)
    .filter((p) => p !== '/' && p.startsWith(pre) && !p.slice(pre.length).includes('/'))
    .map(baseName)
    .sort((a, b) => a.replace(/^\./, '').localeCompare(b.replace(/^\./, '')))
}

/* ---------- Permission maths (also used by the widgets) ---------- */

const LETTERS = ['r', 'w', 'x']
export { LETTERS }

/** 0o754 → "rwxr-xr--" (only the nine normal bits) */
export function modeToString(mode) {
  let s = ''
  for (let shift = 6; shift >= 0; shift -= 3) {
    const v = (mode >> shift) & 7
    s += (v & 4 ? 'r' : '-') + (v & 2 ? 'w' : '-') + (v & 1 ? 'x' : '-')
  }
  return s
}

/** The nine letters with the special bits shown the way ls does: s / S, s / S, t / T. */
export function modeToStringFull(mode) {
  const s = modeToString(mode).split('')
  if (mode & 0o4000) s[2] = s[2] === 'x' ? 's' : 'S'
  if (mode & 0o2000) s[5] = s[5] === 'x' ? 's' : 'S'
  if (mode & 0o1000) s[8] = s[8] === 'x' ? 't' : 'T'
  return s.join('')
}

export const typeChar = (n) => n.type ?? (n.dir ? 'd' : n.link ? 'l' : '-')

/** "rwxr-xr--" → 0o754 (returns null if it isn't a valid 9-character string) */
export function stringToMode(s) {
  if (!/^[r-][w-][x-][r-][w-][x-][r-][w-][x-]$/.test(s)) return null
  let m = 0
  for (let i = 0; i < 9; i++) if (s[i] !== '-') m |= 1 << (8 - i)
  return m
}

export const octal = (mode) => (mode & 0o777).toString(8).padStart(3, '0')
export const octal4 = (mode) => (mode & 0o7777).toString(8).padStart(4, '0')

/**
 * Apply "u+x", "g-w,o=r", "a+r", "+x", "g+s", "+t", "755" or "2775" to a mode. Returns null if invalid.
 * Like GNU chmod, a 3-digit number keeps a folder's setuid/setgid bits.
 */
export function applyChmod(mode, spec, isDir = false) {
  if (/^[0-7]{1,4}$/.test(spec)) {
    const v = parseInt(spec, 8)
    return spec.length <= 3 && isDir ? v | (mode & 0o6000) : v
  }
  let m = mode
  for (const part of spec.split(',')) {
    const mm = part.match(/^([ugoa]*)([+\-=])([rwxst]*)$/)
    if (!mm) return null
    const who = mm[1] === '' || mm[1].includes('a') ? 'ugo' : mm[1]
    for (const w of who) {
      const shift = { u: 6, g: 3, o: 0 }[w]
      let bits = 0
      for (const c of mm[3]) {
        if (c in { r: 1, w: 1, x: 1 }) bits |= { r: 4, w: 2, x: 1 }[c] << shift
        else if (c === 's' && w === 'u') bits |= 0o4000
        else if (c === 's' && w === 'g') bits |= 0o2000
        else if (c === 't' && w === 'o') bits |= 0o1000
      }
      const special = { u: 0o4000, g: 0o2000, o: 0o1000 }[w]
      if (mm[2] === '+') m |= bits
      else if (mm[2] === '-') m &= ~bits
      else m = (m & ~((7 << shift) | special)) | bits
    }
  }
  return m & 0o7777
}

/** Which class applies to this user for this file: 'u', 'g' or 'o' (Linux checks in that order). */
export function classFor(node, user, groups = []) {
  if (node.owner === user) return 'u'
  if (groups.includes(node.group)) return 'g'
  return 'o'
}

/** Can `user` (with these session groups) do `what` ('r' | 'w' | 'x') to this node? root can do almost anything. */
export function can(node, user, what, groups = []) {
  if (user === 'root') return what !== 'x' || node.dir || (node.mode & 0o111) !== 0
  const shift = { u: 6, g: 3, o: 0 }[classFor(node, user, groups)]
  const bit = { r: 4, w: 2, x: 1 }[what]
  return ((node.mode >> shift) & bit) !== 0
}

/* ---------- Shell helpers ---------- */

function tokenize(line) {
  const out = []
  const re = /"([^"]*)"|'([^']*)'|(>>|>|\|)|(\S+)/g
  let m
  while ((m = re.exec(line))) out.push(m[1] ?? m[2] ?? m[3] ?? m[4])
  return out
}

const pad = (s, n) => String(s).padEnd(n)
const padL = (s, n) => String(s).padStart(n)

/** The text of a file; /etc/passwd and /etc/group are built from the current users and groups. */
function textOf(st, n) {
  if (n.gen === 'passwd') {
    return Object.entries(st.users)
      .sort((a, b) => a[1].uid - b[1].uid)
      .map(([name, u]) => `${name}:x:${u.uid}:${st.groups[u.groups[0]]}:${u.comment ?? ''}:${u.home}:${u.shell}`)
      .join('\n')
  }
  if (n.gen === 'group') {
    return Object.entries(st.groups)
      .sort((a, b) => a[1] - b[1])
      .map(([g, gid]) => {
        const members = Object.entries(st.users)
          .filter(([, u]) => u.groups.slice(1).includes(g))
          .map(([name]) => name)
        return `${g}:x:${gid}:${members.join(',')}`
      })
      .join('\n')
  }
  return n.text ?? ''
}

const VALID_NAME = /^[a-z_][a-z0-9_-]{0,31}$/

function lsLine(st, p, name) {
  const n = st.fs[p]
  const size = n.dev ?? n.size ?? (n.dir ? 4096 : n.link ? n.link.length : new TextEncoder().encode(textOf(st, n)).length)
  const w = Math.max(7, n.owner.length)
  return `${typeChar(n)}${modeToStringFull(n.mode)} ${n.dir ? 2 : 1} ${pad(n.owner, w)} ${pad(n.group, 7)} ${padL(size, 5)} Nov 29 10:00 ${name}${n.link ? ' -> ' + n.link : ''}`
}

const HELP = [
  'Commands you can try here:',
  '  ls -l [file] · ls -ld folder     permissions, owner and group',
  '  chmod u+x file · chmod 755 file  change permissions (also g+s, +t, 2775)',
  '  ./deploy.sh                      run a script (needs x)',
  '  cat · > file · echo "hi" >> file · touch · mkdir · cp · rm',
  '  whoami · id · groups · umask [value] · pwd · cd · grep',
  '  sudo <command> · sudo -l · sudo -i · su - demo · exit',
  '  sudo chown demo file · sudo chgrp devs file   (-R for folders)',
  '  sudo useradd -m name · sudo passwd name · sudo usermod -aG group name',
  '  sudo userdel -r name · sudo groupadd name · passwd',
  '  clear (or Ctrl + L)',
]

/** Split option words from the rest; `withValue` lists options that take the next word (like -u 1006). */
function parseOpts(words, withValue = '') {
  const opts = {}
  const args = []
  for (let i = 0; i < words.length; i++) {
    const w = words[i]
    if (/^-[a-zA-Z]+$/.test(w)) {
      for (const c of w.slice(1)) {
        if (withValue.includes(c)) opts[c] = words[++i] ?? ''
        else opts[c] = true
      }
    } else args.push(w)
  }
  return { opts, args }
}

/**
 * Run one command line. Returns { out: [{ t, k }], clear, state } where k = 'out' | 'err' | 'dim'.
 */
export function run(line, state) {
  const S = { ...state }
  const out = []
  const say = (t, k = 'out') => String(t).split('\n').forEach((l) => out.push({ t: l, k }))
  const err = (t) => say(t, 'err')
  const dim = (t) => say(t, 'dim')
  let clear = false
  // While sudo runs a command, this remembers who really typed it (so `sudo su -` + exit goes back to you).
  let realMe = null

  const P = (a) => resolve(S.cwd, a, S)
  const canMe = (node, what) => can(node, S.user, what, S.sgroups)
  const isRoot = () => S.user === 'root'
  const setFs = (changes) => {
    S.fs = { ...S.fs, ...changes }
  }

  // Can I reach a path? Needs x on every folder on the way.
  const reach = (p) => {
    let cur = '/'
    for (const part of p.split('/').filter(Boolean).slice(0, -1)) {
      cur = join(cur, part)
      if (S.fs[cur]?.dir && !canMe(S.fs[cur], 'x')) return false
    }
    return true
  }

  // Owner and group for something new inside `parent`. A setgid folder hands down its group.
  const newOwner = (parent) => ({
    owner: S.user,
    group: S.fs[parent].mode & 0o2000 ? S.fs[parent].group : S.sgroups[0],
  })
  const mask = () => parseInt(S.umask, 8)

  const writeFile = (p, text, append, shown) => {
    const parent = parentOf(p)
    if (!S.fs[parent]?.dir) return err(`bash: ${shown}: No such file or directory`)
    if (!reach(p)) return err(`bash: ${shown}: Permission denied`)
    const n = S.fs[p]
    if (n) {
      if (n.dir) return err(`bash: ${shown}: Is a directory`)
      if (n.gen) return err(`bash: ${shown}: Permission denied`)
      if (!canMe(n, 'w')) return err(`bash: ${shown}: Permission denied`)
      setFs({ [p]: { ...n, text: append && n.text ? n.text + '\n' + text : text } })
    } else {
      if (!canMe(S.fs[parent], 'w')) return err(`bash: ${shown}: Permission denied`)
      setFs({ [p]: { ...newOwner(parent), mode: 0o666 & ~mask(), text } })
    }
  }

  const removeTree = (p) => {
    S.fs = Object.fromEntries(Object.entries(S.fs).filter(([k]) => k !== p && !k.startsWith(p + '/')))
  }

  // Start a new login as `target` (su, sudo -i, newgrp). `full` = a login shell (su -): go home, fresh settings.
  const login = (target, full, groups) => {
    const me = realMe ?? { user: S.user, sgroups: S.sgroups }
    S.stack = [...S.stack, { ...me, cwd: S.cwd, umask: S.umask, full }]
    S.user = target
    S.sgroups = groups ?? [...S.users[target].groups]
    if (full) {
      const h = S.users[target].home
      if (S.fs[h]?.dir) S.cwd = h
      else {
        err(`su: warning: cannot change directory to ${h}: No such file or directory`)
        S.cwd = '/'
      }
      S.umask = target === 'root' ? '0022' : '0002'
    }
    realMe = null
  }

  const needRoot = (cmd, file) => {
    if (isRoot()) return false
    err(`${cmd}: Permission denied.`)
    err(`${cmd}: cannot lock ${file}; try again later.`)
    dim('# Changing users and groups needs sudo.')
    return true
  }

  function exec(words) {
    if (!words.length) return

    // cmd | grep word
    const pipe = words.indexOf('|')
    if (pipe > 0) {
      const right = words.slice(pipe + 1)
      if (right[0] !== 'grep' || !right[1]) return err('This practice terminal only understands … | grep word')
      const start = out.length
      exec(words.slice(0, pipe))
      const kept = out.splice(start).filter((l) => l.k !== 'out' || l.t.includes(right[1]))
      out.push(...kept)
      return
    }

    // > file  (the book's way to make an empty file)
    if (words[0] === '>' || words[0] === '>>') {
      if (!words[1]) return err("bash: syntax error near unexpected token `newline'")
      return writeFile(P(words[1]), '', words[0] === '>>', words[1])
    }

    const [cmd, ...rest] = words

    if (cmd === 'sudo') {
      if (!rest.length) return err('usage: sudo <command>   (try sudo -l)')
      if (!isRoot()) {
        if (S.sudoFor !== S.user) dim(`[sudo] password for ${S.user}: `)
        if (!S.sgroups.includes('sudo')) return err(`${S.user} is not in the sudoers file.`)
        S.sudoFor = S.user
      }
      if (rest[0] === '-l') {
        say(`User ${S.user} may run the following commands on ${HOST}:`)
        say('    (ALL : ALL) ALL')
        return
      }
      if (rest[0] === '-i' || (rest[0] === 'su' && (rest.length === 1 || (rest.length === 2 && rest[1] === '-')))) {
        realMe = { user: S.user, sgroups: S.sgroups }
        return login('root', true)
      }
      const saved = { user: S.user, sgroups: S.sgroups, umask: S.umask }
      realMe = { user: S.user, sgroups: S.sgroups }
      S.user = 'root'
      S.sgroups = ['root']
      // sudo adds its own umask 022, so sudo mkdir gives drwxr-xr-x.
      S.umask = (parseInt(S.umask, 8) | 0o022).toString(8).padStart(4, '0')
      const depth = S.stack.length
      exec(rest)
      // A plain command runs as root just once. (If it was su, you stay logged in as that user.)
      if (S.stack.length === depth) Object.assign(S, saved)
      realMe = null
      return
    }

    // ./script.sh or bash script.sh
    if (cmd.startsWith('./') || cmd.startsWith('/') || cmd === 'bash') {
      const target = cmd === 'bash' ? rest[0] : cmd
      if (!target) return err('bash: missing script name')
      const p = P(target)
      const n = S.fs[p]
      if (!n) return err(`bash: ${target}: No such file or directory`)
      if (n.dir) return err(`bash: ${target}: Is a directory`)
      if (!reach(p) || !canMe(n, 'r')) return err(`bash: ${target}: Permission denied`)
      if (cmd !== 'bash' && !canMe(n, 'x')) return err(`bash: ${target}: Permission denied`)
      for (const l of textOf(S, n).split('\n')) say(l.replace(/^echo\s+"?|"$/g, ''))
      return
    }

    const flags = rest.filter((w) => /^-[a-zA-Z]+$/.test(w)).join('')
    const args = rest.filter((w) => !/^-[a-zA-Z]+$/.test(w))

    switch (cmd) {
      case 'help':
        HELP.forEach((h) => dim(h))
        return
      case 'clear':
        clear = true
        return
      case 'pwd':
        return say(S.cwd)
      case 'whoami':
        return say(S.user)
      case 'id': {
        const u = args[0] ?? S.user
        const info = S.users[u]
        if (!info) return err(`id: '${u}': no such user`)
        // Your own session keeps the groups you logged in with; `id name` reads the up-to-date list.
        const gs = args[0] ? info.groups : S.sgroups
        return say(`uid=${info.uid}(${u}) gid=${S.groups[gs[0]]}(${gs[0]}) groups=${gs.map((g) => `${S.groups[g]}(${g})`).join(',')}`)
      }
      case 'groups': {
        const u = args[0] ?? S.user
        if (!S.users[u]) return err(`groups: '${u}': no such user`)
        return say((args[0] ? `${u} : ` : '') + (args[0] ? S.users[u].groups : S.sgroups).join(' '))
      }
      case 'umask':
        if (!args[0]) return say(S.umask)
        if (/^0?[0-7]{3}$/.test(args[0])) S.umask = args[0].padStart(4, '0')
        else err(`bash: umask: ${args[0]}: octal number out of range`)
        return
      case 'echo': {
        const expand = (w) =>
          w.replace(/\$(HOME|USER|SHELL)/g, (_, v) => ({ HOME: S.users[S.user].home, USER: S.user, SHELL: S.users[S.user].shell })[v])
        const i = words.findIndex((w) => w === '>' || w === '>>')
        if (i === -1) return say(words.slice(1).map(expand).join(' '))
        if (!words[i + 1]) return err("bash: syntax error near unexpected token `newline'")
        return writeFile(P(words[i + 1]), words.slice(1, i).map(expand).join(' '), words[i] === '>>', words[i + 1])
      }
      case 'cd': {
        const p = P(args[0])
        if (!S.fs[p]) return err(`bash: cd: ${args[0]}: No such file or directory`)
        if (!S.fs[p].dir) return err(`bash: cd: ${args[0]}: Not a directory`)
        if (!reach(p) || !canMe(S.fs[p], 'x')) return err(`bash: cd: ${args[0]}: Permission denied`)
        S.cwd = p
        return
      }
      case 'ls': {
        const long = flags.includes('l')
        const all = flags.includes('a')
        const targets = args.length ? args : ['.']
        for (const a of targets) {
          const p = P(a)
          const n = S.fs[p]
          if (!n || !reach(p)) {
            err(n ? `ls: cannot access '${a}': Permission denied` : `ls: cannot access '${a}': No such file or directory`)
            continue
          }
          // The shell turns ~demo into /home/demo before ls sees it.
          const shown = a.startsWith('~') ? p : a
          if (!n.dir || flags.includes('d')) {
            say(long ? lsLine(S, p, shown) : shown)
            continue
          }
          if (!canMe(n, 'r')) {
            err(`ls: cannot open directory '${a}': Permission denied`)
            continue
          }
          if (targets.length > 1) say(`${shown}:`)
          const names = children(S.fs, p).filter((c) => all || !c.startsWith('.'))
          // -a also shows . (this folder) and .. (the folder above), like real ls.
          const shownNames = all ? ['.', '..', ...names] : names
          const pathOf = (c) => (c === '.' ? p : c === '..' ? parentOf(p) : join(p, c))
          if (long) {
            say(`total ${shownNames.length * 4}`, 'dim')
            shownNames.forEach((c) => say(lsLine(S, pathOf(c), c)))
          } else if (shownNames.length) say(shownNames.join('  '))
        }
        return
      }
      case 'cat':
      case 'grep': {
        const pat = cmd === 'grep' ? args[0] : null
        const files = cmd === 'grep' ? args.slice(1) : args
        if (cmd === 'grep' && (!pat || !files.length)) return err('usage: grep word file')
        if (!files.length) return err('cat: missing file name (try cat notes.txt)')
        for (const a of files) {
          const p = P(a)
          const n = S.fs[p]
          if (!n) err(`${cmd}: ${a}: No such file or directory`)
          else if (n.dir) err(`${cmd}: ${a}: Is a directory`)
          else if (!reach(p) || !canMe(n, 'r')) err(`${cmd}: ${a}: Permission denied`)
          else
            textOf(S, n)
              .split('\n')
              .filter((l) => !pat || l.includes(pat))
              .forEach((l) => say(l))
        }
        return
      }
      case 'touch':
        if (!args.length) return err('touch: missing file operand')
        for (const a of args) if (!S.fs[P(a)]) writeFile(P(a), '', false, a)
        return
      case 'mkdir':
        if (!args.length) return err('mkdir: missing operand')
        for (const a of args) {
          const p = P(a)
          const parent = parentOf(p)
          if (S.fs[p]) err(`mkdir: cannot create directory '${a}': File exists`)
          else if (!S.fs[parent]?.dir) err(`mkdir: cannot create directory '${a}': No such file or directory`)
          else if (!reach(p) || !canMe(S.fs[parent], 'w')) err(`mkdir: cannot create directory '${a}': Permission denied`)
          // A new folder inside a setgid folder is setgid too, so the group keeps passing down.
          else setFs({ [p]: { dir: true, ...newOwner(parent), mode: (0o777 & ~mask()) | (S.fs[parent].mode & 0o2000) } })
        }
        return
      case 'cp': {
        const [src, dest] = args
        if (!src || !dest) return err('cp: missing file operand (try cp notes.txt ~demo)')
        const sp = P(src)
        const sn = S.fs[sp]
        if (!sn) return err(`cp: cannot stat '${src}': No such file or directory`)
        if (sn.dir) return err(`cp: -r not specified; omitting directory '${src}'`)
        if (!reach(sp) || !canMe(sn, 'r')) return err(`cp: cannot open '${src}' for reading: Permission denied`)
        let dp = P(dest)
        if (S.fs[dp]?.dir) dp = join(dp, baseName(sp))
        const parent = parentOf(dp)
        if (!S.fs[parent]?.dir) return err(`cp: cannot create regular file '${dest}': No such file or directory`)
        if (!reach(dp) || !canMe(S.fs[parent], 'w')) return err(`cp: cannot create regular file '${dest}': Permission denied`)
        const old = S.fs[dp]
        if (old && !canMe(old, 'w')) return err(`cp: cannot create regular file '${dest}': Permission denied`)
        // The copy belongs to whoever made it.
        setFs({ [dp]: old ? { ...old, text: textOf(S, sn) } : { ...newOwner(parent), mode: sn.mode & 0o777 & ~mask(), text: textOf(S, sn) } })
        return
      }
      case 'rm':
        if (!args.length) return err('rm: missing operand')
        for (const a of args) {
          const p = P(a)
          const n = S.fs[p]
          const dir = S.fs[parentOf(p)]
          if (!n) err(`rm: cannot remove '${a}': No such file or directory`)
          else if (n.dir && !flags.includes('r')) err(`rm: cannot remove '${a}': Is a directory`)
          // Deleting needs w on the folder, not on the file!
          else if (!reach(p) || !canMe(dir, 'w')) err(`rm: cannot remove '${a}': Permission denied`)
          // Sticky folder (/tmp): only the file's owner, the folder's owner or root may delete.
          else if (dir.mode & 0o1000 && !isRoot() && n.owner !== S.user && dir.owner !== S.user)
            err(`rm: cannot remove '${a}': Operation not permitted`)
          else removeTree(p)
        }
        return
      case 'chmod': {
        const [spec, ...files] = args
        if (!spec || !files.length) return err('chmod: missing operand (try chmod u+x deploy.sh)')
        for (const a of files) {
          const p = P(a)
          const n = S.fs[p]
          if (!n) {
            err(`chmod: cannot access '${a}': No such file or directory`)
            continue
          }
          if (!isRoot() && n.owner !== S.user) {
            err(`chmod: changing permissions of '${a}': Operation not permitted`)
            continue
          }
          if (applyChmod(n.mode, spec, n.dir) === null) return err(`chmod: invalid mode: '${spec}'`)
          const targets = flags.includes('R') && n.dir ? Object.keys(S.fs).filter((k) => k === p || k.startsWith(p + '/')) : [p]
          const next = {}
          for (const t of targets) next[t] = { ...S.fs[t], mode: applyChmod(S.fs[t].mode, spec, S.fs[t].dir) }
          setFs(next)
        }
        return
      }
      case 'chown':
      case 'chgrp': {
        const [spec, ...files] = args
        if (!spec || !files.length) return err(`${cmd}: missing operand (try sudo ${cmd} ${cmd === 'chown' ? 'demo' : 'devs'} report.txt)`)
        let owner = null
        let group = null
        if (cmd === 'chgrp') group = spec
        else if (spec.includes(':')) {
          const [o, g] = spec.split(':')
          owner = o || null
          group = g || null
          // chown demo:  → demo, and demo's login group
          if (owner && !group && spec.endsWith(':') && S.users[owner]) group = S.users[owner].groups[0]
        } else owner = spec
        if (owner && !S.users[owner]) return err(`chown: invalid user: '${spec}'`)
        if (group && !(group in S.groups)) return err(`${cmd}: invalid group: '${spec}'`)
        for (const a of files) {
          const p = P(a)
          const n = S.fs[p]
          if (!n || !reach(p)) {
            err(`${cmd}: cannot access '${a}': ${n ? 'Permission denied' : 'No such file or directory'}`)
            continue
          }
          const mayGroup = isRoot() || (n.owner === S.user && S.sgroups.includes(group))
          if ((owner && !isRoot()) || (group && !mayGroup)) {
            err(`${cmd}: changing ${owner ? 'ownership' : 'group'} of '${a}': Operation not permitted`)
            if (!isRoot()) dim('# Giving a file away needs sudo.')
            continue
          }
          const targets = flags.includes('R') && n.dir ? Object.keys(S.fs).filter((k) => k === p || k.startsWith(p + '/')) : [p]
          const next = {}
          for (const t of targets) next[t] = { ...S.fs[t], ...(owner ? { owner } : {}), ...(group ? { group } : {}) }
          setFs(next)
        }
        return
      }
      case 'groupadd': {
        if (needRoot('groupadd', '/etc/group')) return
        const g = args[0]
        if (!g) return err('Usage: groupadd [options] GROUP')
        if (!VALID_NAME.test(g)) return err(`groupadd: '${g}' is not a valid group name`)
        if (g in S.groups) return err(`groupadd: group '${g}' already exists`)
        const gid = Math.max(999, ...Object.values(S.groups).filter((x) => x < 60000)) + 1
        S.groups = { ...S.groups, [g]: gid }
        return
      }
      case 'useradd':
      case 'adduser': {
        if (needRoot(cmd, '/etc/passwd')) return
        const { opts, args: a } = parseOpts(rest, 'udsc')
        const name = a[0]
        if (!name) return err(`Usage: ${cmd} [options] LOGIN`)
        // Like Ubuntu: user names are small letters, digits, _ and -, starting with a letter or _.
        if (!VALID_NAME.test(name))
          return err(
            cmd === 'useradd'
              ? `useradd: invalid user name '${name}': use --badname to ignore`
              : 'fatal: Please enter a username matching the regular expression configured via the NAME_REGEX configuration variable.',
          )
        if (S.users[name]) return err(`${cmd}: user '${name}' already exists`)
        const uid = opts.u ? Number(opts.u) : Math.max(999, ...Object.values(S.users).map((u) => u.uid)) + 1
        const gid = name in S.groups ? S.groups[name] : Math.max(999, ...Object.values(S.groups).filter((x) => x < 60000)) + 1
        const home = opts.d || '/home/' + name
        const makeHome = cmd === 'adduser' || opts.m
        S.groups = { ...S.groups, [name]: gid }
        S.users = {
          ...S.users,
          [name]: { uid, groups: [name], home, shell: opts.s || (cmd === 'adduser' ? '/bin/bash' : '/bin/sh'), pw: cmd === 'adduser' },
        }
        if (makeHome && !S.fs[home]) setFs({ [home]: d(0o750, name, name) })
        if (cmd === 'adduser') {
          say(`info: Adding user \`${name}' ...`)
          say(`info: Adding new group \`${name}' (${gid}) ...`)
          say(`info: Adding new user \`${name}' (${uid}) with group \`${name} (${gid})' ...`)
          say(`info: Creating home directory \`${home}' ...`)
          dim('New password: ')
          dim('Retype new password: ')
          say('passwd: password updated successfully')
          dim('# Then it asks for a full name and phone numbers: press Enter to skip them.')
        }
        return
      }
      case 'usermod': {
        if (needRoot('usermod', '/etc/passwd')) return
        const { opts, args: a } = parseOpts(rest, 'Gs')
        const name = a[0]
        if (!name || (!opts.G && !opts.s)) return err('Usage: usermod -aG GROUP LOGIN')
        if (!S.users[name]) return err(`usermod: user '${name}' does not exist`)
        const u = S.users[name]
        let groups = u.groups
        if (opts.G) {
          const list = opts.G.split(',').filter(Boolean)
          const bad = list.find((g) => !(g in S.groups))
          if (bad) return err(`usermod: group '${bad}' does not exist`)
          // -a appends; -G alone REPLACES every secondary group.
          groups = opts.a ? [...new Set([...u.groups, ...list])] : [u.groups[0], ...list.filter((g) => g !== u.groups[0])]
        }
        S.users = { ...S.users, [name]: { ...u, groups, shell: opts.s || u.shell } }
        return
      }
      case 'userdel': {
        if (needRoot('userdel', '/etc/passwd')) return
        const name = args[0]
        if (!name) return err('Usage: userdel [options] LOGIN')
        const u = S.users[name]
        if (!u) return err(`userdel: user '${name}' does not exist`)
        if (name === S.user || S.stack.some((x) => x.user === name) || (realMe && realMe.user === name))
          return err(`userdel: user ${name} is currently used by process 1042`)
        const others = { ...S.users }
        delete others[name]
        S.users = others
        const stillUsed = Object.values(others).some((x) => x.groups.includes(name))
        if (!stillUsed && name in S.groups) {
          const gs = { ...S.groups }
          delete gs[name]
          S.groups = gs
        }
        if (flags.includes('r')) {
          err(`userdel: ${name} mail spool (/var/mail/${name}) not found`)
          if (S.fs[u.home]) removeTree(u.home)
          else err(`userdel: ${name} home directory (${u.home}) not found`)
        }
        return
      }
      case 'passwd': {
        const name = args[0] ?? S.user
        if (!S.users[name]) return err(`passwd: user '${name}' does not exist`)
        if (name !== S.user && !isRoot()) return err(`passwd: You may not view or modify password information for ${name}.`)
        if (!isRoot()) {
          say(`Changing password for ${name}.`)
          dim('Current password: ')
        }
        dim('New password: ')
        dim('Retype new password: ')
        say('passwd: password updated successfully')
        S.users = { ...S.users, [name]: { ...S.users[name], pw: true } }
        return
      }
      case 'su': {
        let full = false
        let c = null
        let target = 'root'
        for (let i = 0; i < rest.length; i++) {
          const w = rest[i]
          if (w === '-' || w === '-l' || w === '--login') full = true
          else if (w === '-c') c = rest[++i]
          else target = w
        }
        if (!S.users[target]) return err(`su: user ${target} does not exist or the user entry does not contain all the required fields`)
        if (!isRoot()) {
          dim('Password: ')
          if (!S.users[target].pw) {
            err('su: Authentication failure')
            if (target === 'root') dim('# Ubuntu locks root’s password. Use sudo -i (or sudo su -) instead.')
            return
          }
        }
        if (c !== null) {
          const saved = { user: S.user, sgroups: S.sgroups, cwd: S.cwd }
          S.user = target
          S.sgroups = [...S.users[target].groups]
          exec(tokenize(c))
          Object.assign(S, saved)
          return
        }
        return login(target, full)
      }
      case 'newgrp': {
        const g = args[0]
        if (!g || !(g in S.groups)) return err(`newgrp: group '${g ?? ''}' does not exist`)
        if (!isRoot() && !S.users[S.user].groups.includes(g)) {
          dim('Password: ')
          return err('newgrp: failed to crypt password with previous salt: Invalid argument')
        }
        return login(S.user, false, [g, ...S.users[S.user].groups.filter((x) => x !== g)])
      }
      case 'exit':
      case 'logout': {
        if (!S.stack.length) return dim('# This would close the terminal window. Nothing to exit here.')
        const prev = S.stack[S.stack.length - 1]
        S.stack = S.stack.slice(0, -1)
        if (prev.full) say('logout')
        S.user = prev.user
        S.sgroups = prev.sgroups
        S.cwd = prev.cwd
        S.umask = prev.umask
        return
      }
      default:
        err(`${cmd}: command not found (type help)`)
    }
  }

  exec(tokenize(line.trim()))
  return { out, clear, state: S }
}

/** Tab completion for the last word (commands first, then file names). */
export function complete(input, st) {
  const words = input.split(' ')
  const last = words[words.length - 1]
  if ((words.length === 1 || (words.length === 2 && words[0] === 'sudo')) && !last.startsWith('./') && !last.startsWith('/')) {
    const hit = COMMANDS.filter((c) => c.startsWith(last))
    if (hit.length !== 1) return input
    words[words.length - 1] = hit[0] + ' '
    return words.join(' ')
  }
  const raw = last.startsWith('./') ? last.slice(2) : last
  const slash = raw.lastIndexOf('/')
  const dirPart = slash >= 0 ? raw.slice(0, slash + 1) : ''
  const base = raw.slice(slash + 1)
  const dir = resolve(st.cwd, dirPart || '.', st)
  const hits = children(st.fs, dir).filter((n) => n.startsWith(base) && (base.startsWith('.') || !n.startsWith('.')))
  if (hits.length !== 1) return input
  const full = join(dir, hits[0])
  words[words.length - 1] = (last.startsWith('./') ? './' : '') + dirPart + hits[0] + (st.fs[full]?.dir ? '/' : '')
  return words.join(' ')
}

/** What the prompt shows: student@laptop:~$  or  root@laptop:~#  */
export function promptParts(st) {
  const home = st.users[st.user]?.home ?? HOME
  return { user: `${st.user}@${HOST}`, dir: shortPath(st.cwd, home), sign: st.user === 'root' ? '#' : '$' }
}

/* Helpers for practice-terminal task checks */
export const ran = (st, re, ok = true) => st.events.some((e) => re.test(e.line) && (!ok || e.ok))
export const node = (st, path) => st.fs[path]
