/*
 * Questions for the “Practice · Parts …” sections (see InTerminal.jsx).
 * Each group: covers (which lecture parts it practises), id, title, quick: [[command, what it does]…], setup?, tasks: two questions
 * { title, label (use case), steps, see, hint: [[command, why]…], setup?, tests: [[label, (state) => boolean]…] }.
 * state: pkgs, rc, fresh (apt update has run) and events [{ line, cmd, sub, args, sudo, ok }].
 */
import { run, upgradable } from './aptSim'

/** Did a command matching re run (ok: true = worked, false = failed, null = either)? */
const did = (st, re, ok = true) => st.events.some((e) => re.test(e.line) && (ok === null || e.ok === ok))
const firstAt = (st, re, ok = null) => st.events.findIndex((e) => re.test(e.line) && (ok === null || e.ok === ok))
const lastAt = (st, re, ok = null) => st.events.findLastIndex((e) => re.test(e.line) && (ok === null || e.ok === ok))
/** Something matching `then` worked after the last command matching `first`. */
const after = (st, first, then) => {
  const i = lastAt(st, first)
  return i >= 0 && st.events.slice(i + 1).some((e) => e.ok && then.test(e.line))
}
const has = (st, n) => !!st.pkgs[n] && !st.pkgs[n].broken

/* Starting machines. sudoAsked: the password was already typed once, so the output stays short. */
const exec = (st, cmds) => cmds.reduce((s, c) => run(c, s).state, { ...st, sudoAsked: true })
const updated = (st) => ({ ...st, fresh: true })
const withNginx = (st) => ({ ...exec(updated(st), ['sudo apt install nginx']), sudoAsked: false })
const withNginxGit = (st) => ({ ...exec(updated(st), ['sudo apt install nginx git']), sudoAsked: false })
const upgradedOnce = (st) => ({ ...exec(updated(st), ['sudo apt upgrade']), sudoAsked: false })

export const PARTS = {
  1: {
    covers: 'Parts 3–5',
    id: 'try-how',
    title: 'Look inside before you install',
    setup: updated,
    note: 'This computer has already run sudo apt update, so apt knows every package in the repository.',
    quick: [
      ['apt show git', 'Details, including Depends'],
      ['apt show git-man', 'One of git’s dependencies'],
      ['apt show curl', 'curl needs libssl3t64'],
      ['apt show openssl', 'openssl needs it too'],
      ['apt list --installed', 'Everything that’s installed'],
      ['apt list --installed git', 'Is git installed?'],
      ['apt list --installed libssl3t64', 'The shared library'],
    ],
    tasks: [
      {
        title: 'What comes with git?',
        label: 'Use case: your project needs git on a small server. Before you install it, find out what else it will bring.',
        steps: ['Read git’s details. Which packages does it depend on?', 'Read the details of one of those dependencies.', 'Check: is git installed yet?'],
        see: 'Depends: libc6 (>= 2.34), git-man, liberror-perl, and an empty list for apt list --installed git.',
        hint: [
          ['apt show git', 'The Depends line lists what git needs: git-man and liberror-perl (libc6 is already on every Ubuntu).'],
          ['apt show git-man', 'git’s manual pages: a package of its own.'],
          ['apt list --installed git', 'Nothing listed: git isn’t installed yet. apt show works anyway, because it reads the repository.'],
        ],
        tests: [
          ['You read git’s details', (st) => did(st, /^apt(-cache)?\s+show\s+git$/)],
          ['You read one of git’s dependencies', (st) => did(st, /^apt(-cache)?\s+show\s+(git-man|liberror-perl)$/)],
          ['You checked whether git is installed', (st) => did(st, /^(apt\s+list\s+--installed|dpkg\s+-(l|s))\s+git$/, null)],
        ],
      },
      {
        title: 'One library, two programs',
        label: 'Use case: curl and openssl are both on this computer. Do they share a library, and is there one copy of it or two?',
        steps: ['Read curl’s details: what does it depend on?', 'Do the same for openssl.', 'Check how many copies of that library are installed.'],
        see: 'Both depend on libssl3t64, and apt list --installed shows it once: libssl3t64 [installed,automatic].',
        hint: [
          ['apt show curl', 'Depends: libc6 (>= 2.34), libssl3t64'],
          ['apt show openssl', 'The same libssl3t64: a shared library.'],
          ['apt list --installed libssl3t64', 'One copy, used by both programs. Removing it would break them both, so apt protects it.'],
        ],
        tests: [
          ['You read curl’s details', (st) => did(st, /^apt(-cache)?\s+show\s+curl$/)],
          ['You read openssl’s details', (st) => did(st, /^apt(-cache)?\s+show\s+openssl$/)],
          ['You checked libssl3t64 is installed', (st) => did(st, /^(apt\s+list\s+--installed|dpkg\s+-(l|s))\s+libssl3t64$/)],
        ],
      },
    ],
  },
  2: {
    covers: 'Parts 6–7',
    id: 'try-install',
    title: 'Install your first programs',
    quick: [
      ['apt install tree', 'Refused: needs sudo'],
      ['sudo apt install tree', 'Unable to locate: no list yet'],
      ['sudo apt update', 'Get the latest list'],
      ['apt search tree', 'Find packages by a word'],
      ['apt show tree', 'Read before you install'],
      ['sudo apt install tree', 'Install it'],
      ['tree', 'Run it'],
      ['which tree', 'Where the program lives'],
      ['sudo apt install -y git cowsay', 'Several at once, no question'],
      ['cowsay Hello', 'Try the new program'],
    ],
    tasks: [
      {
        title: 'Your first install',
        label: 'Use case: a brand-new Ubuntu. You want tree, a program that draws your folders as a tree.',
        steps: ['Try to install tree without sudo. What does the error say?', 'Try again with sudo. Why can’t apt find it?', 'Fix that, install tree, and run it.'],
        see: '“are you root?”, then “Unable to locate package tree”, then the tree of your home folder.',
        hint: [
          ['apt install tree', 'Refused: installing changes the whole system, so it needs root.'],
          ['sudo apt install tree', 'Unable to locate package: this Ubuntu has never downloaded the package list.'],
          ['sudo apt update', 'Now apt knows what the repository holds.'],
          ['sudo apt install tree', 'Found, downloaded and set up.'],
          ['tree', 'It runs.'],
        ],
        tests: [
          ['Installing without sudo was refused', (st) => st.events.some((e) => e.cmd === 'apt' && e.sub === 'install' && !e.sudo && !e.ok)],
          ['You refreshed the package list', (st) => st.fresh],
          ['tree is installed', (st) => has(st, 'tree')],
          ['tree ran', (st) => did(st, /^tree\b/)],
        ],
      },
      {
        title: 'Find the right tool',
        label: 'Use case: your server feels slow. You need a program that shows the running processes (like Task Manager), but you don’t know its name.',
        steps: ['Search the repository for the word processes.', 'Read the details of the package you found.', 'Install it, then check where its program lives.'],
        see: 'htop: interactive processes viewer, and /usr/bin/htop.',
        setup: updated,
        hint: [
          ['apt search processes', 'Searches names and descriptions. htop is the “interactive processes viewer”.'],
          ['apt show htop', 'Version, size and what it depends on.'],
          ['sudo apt install htop', 'It also brings libnl-3-200, a library it needs.'],
          ['which htop', 'Prints /usr/bin/htop: where the program was installed.'],
        ],
        tests: [
          ['You searched with a word, not the name', (st) => did(st, /^apt(-cache)?\s+search\s+(?!htop\b)\S+/)],
          ['You read htop’s details', (st) => did(st, /^apt(-cache)?\s+show\s+htop$/)],
          ['htop is installed', (st) => has(st, 'htop')],
          ['You found where htop lives', (st) => has(st, 'htop') && after(st, /install/, /^which\s+htop$/)],
        ],
      },
    ],
  },
  3: {
    covers: 'Part 8',
    id: 'try-remove',
    title: 'Remove software cleanly',
    setup: withNginxGit,
    quick: [
      ['apt list --installed nginx', 'nginx is installed'],
      ['sudo apt remove nginx', 'Program gone, settings kept'],
      ['ls /etc/nginx', 'The settings are still there'],
      ['apt list --installed nginx', 'Not listed any more'],
      ['sudo apt purge nginx', 'Delete the settings too'],
      ['ls /etc/nginx', 'Gone'],
      ['sudo apt remove git', 'Leaves its helpers behind'],
      ['sudo apt autoremove', 'Clear what nobody needs'],
    ],
    tasks: [
      {
        title: 'Remove, but keep the settings',
        label: 'Use case: you don’t need nginx this week, but you spent hours on its settings. Remove it and keep them, then tidy up.',
        steps: ['Remove nginx, keeping its settings.', 'Prove the settings are still there.', 'Remove the dependency apt says nobody needs any more.'],
        see: 'The files still in /etc/nginx, and nginx-common removed by autoremove.',
        setup: withNginx,
        hint: [
          ['sudo apt remove nginx', 'The program goes; /etc/nginx stays. apt mentions nginx-common is no longer required.'],
          ['ls /etc/nginx', 'nginx.conf and friends are still there.'],
          ['sudo apt autoremove', 'Removes nginx-common: nothing needs it now.'],
        ],
        tests: [
          ['nginx is removed', (st) => !st.pkgs.nginx],
          ['Its settings are still on the disk', (st) => !!st.rc.nginx],
          ['You looked at /etc/nginx after removing', (st) => after(st, /apt\s+remove\s+nginx/, /^ls\s+\/etc\/nginx\/?$/)],
          ['nginx-common is gone too', (st) => !st.pkgs['nginx-common']],
        ],
      },
      {
        title: 'A fresh start',
        label: 'Use case: nginx’s settings are broken beyond repair, and git isn’t needed on this server. Leave nothing behind.',
        steps: ['Delete nginx and its settings in one command.', 'Remove git.', 'Clear every dependency nobody needs.', 'Check that /etc/nginx is gone too.'],
        see: '“No such file or directory” for /etc/nginx at the end.',
        hint: [
          ['sudo apt purge nginx', 'purge = remove + delete the settings.'],
          ['sudo apt remove git', 'git-man and liberror-perl stay behind…'],
          ['sudo apt autoremove', '…until autoremove clears them, with nginx-common.'],
          ['ls /etc/nginx', 'No such file or directory: nothing left.'],
        ],
        tests: [
          ['nginx and its settings are gone', (st) => !st.pkgs.nginx && !st.rc.nginx],
          ['git is removed', (st) => !st.pkgs.git],
          ['No leftover dependencies', (st) => !st.pkgs['git-man'] && !st.pkgs['liberror-perl'] && !st.pkgs['nginx-common']],
          ['You checked /etc/nginx is gone', (st) => !st.pkgs.nginx && !st.rc.nginx && lastAt(st, /^ls\s+\/etc\/nginx\/?$/) > lastAt(st, /apt\s+(purge|remove|autoremove)/)],
        ],
      },
    ],
  },
  4: {
    covers: 'Part 9',
    id: 'try-update',
    title: 'Keep a system up to date',
    quick: [
      ['sudo apt upgrade', 'Nothing? The list is old'],
      ['sudo apt update', 'Get the latest list'],
      ['apt list --upgradable', 'What has a newer version'],
      ['sudo apt upgrade', 'Install the newer versions'],
      ['apt list --upgradable', 'One is kept back'],
      ['sudo apt full-upgrade', 'Allowed to add new packages'],
    ],
    tasks: [
      {
        title: 'Monday morning updates',
        label: 'Use case: you haven’t updated this laptop for weeks. Bring every program up to date, the right way round.',
        steps: ['Refresh the package list.', 'See which packages can be upgraded.', 'Upgrade them.'],
        see: 'curl, openssl and libssl3t64 upgraded, and linux-generic “kept back”.',
        hint: [
          ['sudo apt update', 'First the list: without it, apt thinks you’re up to date.'],
          ['apt list --upgradable', 'curl, libssl3t64, linux-generic, openssl.'],
          ['sudo apt upgrade', 'Three are upgraded. linux-generic needs a new package, so upgrade keeps it back.'],
        ],
        tests: [
          ['You refreshed the list before upgrading', (st) => st.fresh && firstAt(st, /apt\s+update/) >= 0 && firstAt(st, /apt\s+update/) < lastAt(st, /apt\s+(full-)?upgrade/)],
          ['You listed what can be upgraded', (st) => after(st, /apt\s+update/, /^apt\s+list\s+--upgradable$/)],
          ['curl, openssl and libssl3t64 are up to date', (st) => st.fresh && ['curl', 'openssl', 'libssl3t64'].every((n) => !upgradable(st).includes(n))],
        ],
      },
      {
        title: 'Kept back',
        label: 'Use case: upgrade finished, but apt says “The following packages have been kept back: linux-generic”. Finish the job.',
        steps: ['See what’s still waiting.', 'Upgrade it with the command that may add new packages.', 'Check nothing is left.'],
        see: 'A new package, linux-image-6.8.0-51-generic, is installed, and apt list --upgradable is empty.',
        setup: upgradedOnce,
        hint: [
          ['apt list --upgradable', 'Only linux-generic.'],
          ['sudo apt full-upgrade', 'It installs the new kernel package linux-generic needs, then upgrades it.'],
          ['apt list --upgradable', 'Nothing left.'],
        ],
        tests: [
          ['You looked first', (st) => firstAt(st, /^apt\s+list\s+--upgradable$/) >= 0 && (firstAt(st, /full-upgrade/) < 0 || firstAt(st, /^apt\s+list\s+--upgradable$/) < firstAt(st, /full-upgrade/))],
          ['You used full-upgrade', (st) => did(st, /apt(-get)?\s+(full|dist)-upgrade/)],
          ['Nothing is waiting any more', (st) => st.fresh && upgradable(st).length === 0],
          ['You checked again afterwards', (st) => after(st, /(full|dist)-upgrade/, /^apt\s+list\s+--upgradable$/)],
        ],
      },
    ],
  },
}
