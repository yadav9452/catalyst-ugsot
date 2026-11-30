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
/** A live web server that hasn’t been looked after for a while. */
const oldServer = (st) => ({
  ...st,
  pkgs: {
    ...st.pkgs,
    nginx: { v: '1.24.0-2ubuntu7', auto: false },
    'nginx-common': { v: '1.24.0-2ubuntu7', auto: true },
    'libnl-3-200': { v: '3.7.0-0.3build1', auto: true },
  },
})

const DEB = 'code_1.95.3-1731513102_amd64.deb'

export const PARTS = {
  1: {
    covers: 'Parts 4–6',
    id: 'try-how',
    title: 'Look inside before you install',
    setup: updated,
    note: 'This computer has already run sudo apt update, so apt knows every package in the repository.',
    quick: [
      ['apt show git', 'Details, including Depends'],
      ['apt show git-man', 'One of git’s dependencies'],
      ['apt show curl', 'curl needs libssl3t64'],
      ['apt show openssl', 'openssl needs it too'],
      ['dpkg -l', 'dpkg’s list: what’s installed'],
      ['dpkg -l git', 'Is git installed?'],
      ['dpkg -l libssl3t64', 'The shared library'],
    ],
    tasks: [
      {
        title: 'What comes with git?',
        label: 'Use case: your project needs git on a small server. Before you install it, find out what else it will bring.',
        steps: ['Read git’s details. Which packages does it depend on?', 'Read the details of one of those dependencies.', 'Check with dpkg: is git installed yet?'],
        see: 'Depends: libc6 (>= 2.34), git-man, liberror-perl, and “no packages found matching git”.',
        hint: [
          ['apt show git', 'The Depends line lists what git needs: git-man and liberror-perl (libc6 is already on every Ubuntu).'],
          ['apt show git-man', 'git’s manual pages: a package of its own.'],
          ['dpkg -l git', 'dpkg only knows installed packages, so it finds nothing. apt knows the repository; dpkg knows your disk.'],
        ],
        tests: [
          ['You read git’s details', (st) => did(st, /^apt(-cache)?\s+show\s+git$/)],
          ['You read one of git’s dependencies', (st) => did(st, /^apt(-cache)?\s+show\s+(git-man|liberror-perl)$/)],
          ['You asked dpkg about git', (st) => did(st, /^dpkg\s+-(l|s)\s+git$/, null)],
        ],
      },
      {
        title: 'One library, two programs',
        label: 'Use case: curl and openssl are both on this computer. Do they share a library, and is there one copy of it or two?',
        steps: ['Read curl’s details: what does it depend on?', 'Do the same for openssl.', 'Ask dpkg about the library they share.'],
        see: 'Both depend on libssl3t64, and dpkg lists it once: ii libssl3t64.',
        hint: [
          ['apt show curl', 'Depends: libc6 (>= 2.34), libssl3t64'],
          ['apt show openssl', 'The same libssl3t64: a shared library.'],
          ['dpkg -l libssl3t64', 'One copy, used by both programs. Removing it would break them both, so apt protects it.'],
        ],
        tests: [
          ['You read curl’s details', (st) => did(st, /^apt(-cache)?\s+show\s+curl$/)],
          ['You read openssl’s details', (st) => did(st, /^apt(-cache)?\s+show\s+openssl$/)],
          ['You asked dpkg about libssl3t64', (st) => did(st, /^dpkg\s+-(l|s)\s+libssl3t64$/)],
        ],
      },
    ],
  },
  2: {
    covers: 'Parts 7–8',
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
    covers: 'Part 9',
    id: 'try-remove',
    title: 'Remove software cleanly',
    setup: withNginxGit,
    quick: [
      ['dpkg -l nginx', 'ii: installed'],
      ['sudo apt remove nginx', 'Program gone, settings kept'],
      ['ls /etc/nginx', 'The settings are still there'],
      ['dpkg -l nginx', 'rc: only config files left'],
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
        see: 'rc nginx in dpkg -l, the files in /etc/nginx, and nginx-common removed by autoremove.',
        setup: withNginx,
        hint: [
          ['sudo apt remove nginx', 'The program goes; /etc/nginx stays. apt mentions nginx-common is no longer required.'],
          ['ls /etc/nginx', 'nginx.conf and friends are still there.'],
          ['dpkg -l nginx', 'rc = removed, config files kept.'],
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
        steps: ['Delete nginx and its settings in one command.', 'Remove git.', 'Clear every dependency nobody needs.', 'Check that dpkg knows nothing about nginx.'],
        see: '“no packages found matching nginx” at the end.',
        hint: [
          ['sudo apt purge nginx', 'purge = remove + delete the settings.'],
          ['sudo apt remove git', 'git-man and liberror-perl stay behind…'],
          ['sudo apt autoremove', '…until autoremove clears them, with nginx-common.'],
          ['dpkg -l nginx', 'Not even an rc line: nothing left.'],
        ],
        tests: [
          ['nginx and its settings are gone', (st) => !st.pkgs.nginx && !st.rc.nginx],
          ['git is removed', (st) => !st.pkgs.git],
          ['No leftover dependencies', (st) => !st.pkgs['git-man'] && !st.pkgs['liberror-perl'] && !st.pkgs['nginx-common']],
          ['dpkg found nothing for nginx', (st) => !st.pkgs.nginx && !st.rc.nginx && lastAt(st, /^dpkg\s+-l\s+nginx$/, false) > lastAt(st, /apt\s+(purge|remove|autoremove)/)],
        ],
      },
    ],
  },
  4: {
    covers: 'Part 10',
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
  5: {
    covers: 'Part 11',
    id: 'try-dpkg',
    title: 'dpkg in a real terminal',
    setup: updated,
    quick: [
      ['dpkg -l', 'Every installed package'],
      ['dpkg -s curl', 'One package’s status'],
      ['dpkg -S /usr/bin/curl', 'Which package owns this file?'],
      ['dpkg -L curl', 'Every file of a package'],
      ['ls Downloads', 'A file you downloaded'],
      [`sudo dpkg -i Downloads/${DEB}`, 'dpkg installs it… almost'],
      ['sudo apt install -f', 'apt fixes the missing pieces'],
      ['code --version', 'VS Code works'],
    ],
    tasks: [
      {
        title: 'Who owns this file?',
        label: 'Use case: you find /usr/sbin/nginx and /usr/bin/curl on a server you didn’t set up. Which packages put them there?',
        steps: ['Ask dpkg which package owns /usr/sbin/nginx.', 'Do the same for /usr/bin/curl.', 'Show the status of that package.', 'List every file nginx put on the disk.'],
        see: 'nginx: /usr/sbin/nginx, curl: /usr/bin/curl, Status: install ok installed.',
        setup: withNginx,
        hint: [
          ['dpkg -S /usr/sbin/nginx', '-S searches: which installed package owns this file?'],
          ['dpkg -S /usr/bin/curl', 'curl.'],
          ['dpkg -s curl', '-s = status: version, what it depends on, and “install ok installed”.'],
          ['dpkg -L nginx', '-L lists the files.'],
        ],
        tests: [
          ['You found the owner of /usr/sbin/nginx', (st) => did(st, /^dpkg\s+(-S|--search)\s+\/usr\/sbin\/nginx$/)],
          ['You found the owner of /usr/bin/curl', (st) => did(st, /^dpkg\s+(-S|--search)\s+\/usr\/bin\/curl$/)],
          ['You showed curl’s status', (st) => did(st, /^dpkg\s+(-s|--status)\s+curl$/)],
          ['You listed nginx’s files', (st) => did(st, /^dpkg\s+(-L|--listfiles)\s+nginx$/)],
        ],
      },
      {
        title: 'Install a downloaded .deb',
        label: 'Use case: VS Code isn’t in Ubuntu’s repositories, so you downloaded its .deb file from the website. Install it with dpkg.',
        steps: ['Find the file in your Downloads folder.', 'Install it with dpkg.', 'Read the error: what’s missing? Let apt fix it.', 'Check that VS Code runs.'],
        see: 'dpkg: dependency problems…, then apt installs libsecret-1-0 and libxkbfile1, then 1.95.3.',
        hint: [
          ['ls Downloads', DEB],
          [`sudo dpkg -i Downloads/${DEB}`, 'dpkg unpacks it but stops: it doesn’t fetch dependencies.'],
          ['sudo apt install -f', '-f = fix broken: apt downloads the missing libraries and finishes the job.'],
          ['code --version', '1.95.3: it works. (Next time: sudo apt install ./Downloads/… does both steps at once.)'],
        ],
        tests: [
          ['You found the file', (st) => did(st, /^ls\s+(\.\/|~\/)?Downloads\/?$/)],
          ['You tried dpkg -i', (st) => did(st, /^sudo\s+dpkg\s+(-i|--install)\s/, null)],
          ['VS Code and its libraries are installed', (st) => has(st, 'code') && has(st, 'libxkbfile1') && has(st, 'libsecret-1-0')],
          ['code --version ran', (st) => did(st, /^code\s+(--version|-v)$/)],
        ],
      },
    ],
  },
  6: {
    covers: 'Parts 13–15',
    id: 'try-server',
    title: 'Run a web server',
    quick: [
      ['sudo apt update', 'Always first'],
      ['sudo apt install nginx', 'The web server'],
      ['systemctl status nginx', 'Is it running?'],
      ['curl localhost', 'Ask it for the home page'],
      ['ls /var/www/html', 'Where the page lives'],
      ['nginx -v', 'Which version?'],
    ],
    tasks: [
      {
        title: 'Put a website online',
        label: 'Use case: you just rented a cloud server running Ubuntu. Get a web server running and check it answers.',
        steps: ['Refresh the package list.', 'Install nginx.', 'Check that it’s running.', 'Ask it for its home page.', 'Find the file it sends.'],
        see: 'active (running), then the “Welcome to nginx!” HTML, then index.nginx-debian.html.',
        hint: [
          ['sudo apt update', 'A new server has an old list.'],
          ['sudo apt install nginx', 'Ubuntu starts the web server for you straight away.'],
          ['systemctl status nginx', 'Active: active (running).'],
          ['curl localhost', 'curl asks this server for its home page, like a browser would.'],
          ['ls /var/www/html', 'The page nginx sends. Your website will go here.'],
        ],
        tests: [
          ['You refreshed the list', (st) => st.fresh],
          ['nginx is installed', (st) => has(st, 'nginx')],
          ['You checked it’s running', (st) => did(st, /^systemctl\s+status\s+nginx(\.service)?$/)],
          ['The home page answered', (st) => did(st, /^curl\s+(https?:\/\/)?(localhost|127\.0\.0\.1)\/?$/)],
          ['You found the page file', (st) => did(st, /^ls\s+\/var\/www\/html\/?$/)],
        ],
      },
      {
        title: 'Patch day in production',
        label: 'Use case: a live web server that nobody has updated for a while. Install every update, clean up, and make sure the site still works.',
        steps: ['Refresh the list and see what can be upgraded.', 'Install every update, including anything kept back.', 'Remove packages nobody needs.', 'Check the website still answers.'],
        see: 'nginx upgraded, libnl-3-200 removed, and the Welcome to nginx! page at the end.',
        setup: oldServer,
        hint: [
          ['sudo apt update', 'The newest list.'],
          ['apt list --upgradable', 'nginx, nginx-common, curl, openssl… and linux-generic.'],
          ['sudo apt full-upgrade', 'Everything, including the kept-back one, in one go.'],
          ['sudo apt autoremove', 'libnl-3-200 was left behind by an old htop.'],
          ['curl localhost', 'Still answering: patch day done.'],
        ],
        tests: [
          ['You listed the upgrades after updating', (st) => after(st, /apt\s+update/, /^apt\s+list\s+--upgradable$/)],
          ['Nothing is waiting to be upgraded', (st) => st.fresh && upgradable(st).length === 0],
          ['Unused packages are removed', (st) => !st.pkgs['libnl-3-200']],
          ['The site answered after the updates', (st) => after(st, /apt\s+(full-|dist-)?upgrade|autoremove/, /^curl\s+(https?:\/\/)?(localhost|127\.0\.0\.1)\/?$/)],
        ],
      },
    ],
  },
}
