/* Lecture details used by the shared LectureLayout (hero, chapters, wrap-up, quiz). */
import HeroTree from "./sections/HeroTree";

export const hero = {
  title: "Linux File System",
  accent: "Structure",
  subtitle:
    "One tree, starting at /. Learn where everything lives, how to give directions with paths, and how to create, copy, move and delete files without fear.",
  visual: HeroTree,
};

export const goals = [
  ["One tree", "How Linux organises everything under a single root, /"],
  [
    "The key folders",
    "/home, /etc, /var, /bin, /usr, /tmp and what lives in each",
  ],
  ["Paths", "Absolute vs relative paths, and the shortcuts . .. ~"],
  ["Hands on files", "Create, edit, copy, move, rename and delete, safely"],
  ["Names and wildcards", "Name files well and work with many files at once"],
];

// Top-bar links. Each id must match a <Section id="..."> in the lecture.
export const chapters = [
  { id: "warmup", label: "Warm-up" },
  { id: "basics", label: "Files & folders" },
  { id: "tree", label: "One tree" },
  { id: "fhs", label: "Key folders" },
  { id: "paths", label: "Paths" },
  { id: "commands", label: "Commands" },
  { id: "operations", label: "File jobs" },
  { id: "navigate", label: "Move around" },
  { id: "look", label: "Look around" },
  { id: "mkdir", label: "Create" },
  { id: "names", label: "Names" },
  { id: "editors", label: "Edit" },
  { id: "wildcards", label: "Wildcards" },
  { id: "file-ops", label: "Copy · move · delete" },
  { id: "dev", label: "Real errors" },
];

export const why = [
  [
    "📁",
    "Every project you build is a folder tree: src/, public/, node_modules/, package.json",
  ],
  [
    "🧭",
    "Paths are everywhere in code: imports, image links, config files and terminal commands",
  ],
  [
    "🖥",
    "On a server you have no Finder or Explorer: cd, ls, cp and mv are how you get around",
  ],
  ["🪵", "When a website breaks, the first place you look is /var/log"],
];

export const recap = [
  {
    title: "Linux keeps everything in one tree.",
    rows: [["/", "the top of the tree (the root folder)"]],
    note: "Extra disks and USB drives show up as folders inside it.",
  },
  {
    title: "Three names that look alike:",
    rows: [
      ["/", "the root folder, top of the tree"],
      ["root", "the admin user"],
      ["/root", "the admin’s home folder"],
    ],
  },
  {
    title: "Folders to know:",
    rows: [
      ["/home", "each user’s own folder"],
      ["/etc", "settings"],
      ["/var", "logs and data that keeps changing"],
      ["/bin, /usr/bin", "programs (commands)"],
      ["/tmp", "temporary files"],
    ],
  },
  {
    title: "Paths: how you write where a file is.",
    rows: [
      ["/home/student", "absolute: starts at /"],
      ["notes", "relative: starts from where you are"],
      [".", "this folder"],
      ["..", "one folder up"],
      ["~", "your home folder"],
    ],
  },
  {
    title: "Find your way around:",
    rows: [
      ["pwd", "where am I?"],
      ["cd", "go to a folder"],
      ["ls", "list what’s here"],
      ["ls -l", "list with details"],
      ["ls -a", "show hidden files too"],
      ["ls -R", "list everything inside, folder by folder"],
    ],
  },
  {
    title: "Make and edit files:",
    rows: [
      ["touch", "make an empty file"],
      [">", "write into a file (replaces what was there)"],
      [">>", "add to the end of a file"],
      ["nano, vim", "open a file and edit it"],
      ["mkdir -p", "make folders inside folders in one go"],
    ],
  },
  {
    title: "Copy, move and delete:",
    rows: [
      ["cp", "copy (cp -r for folders)"],
      ["mv", "move or rename"],
      ["rm", "delete for good (no bin)"],
      ["-i", "ask me first (cp, mv, rm)"],
      ["-n", "never overwrite a file (cp, mv)"],
    ],
  },
  {
    title: "Good names and wildcards:",
    rows: [
      ["my-file.txt", "use - or _ instead of spaces and special characters"],
      ["*", "any letters"],
      ["?", "exactly one letter"],
      ["[ ]", "one of the letters inside"],
    ],
  },
];

export const quiz = [
  {
    q: "What is the difference between / and /root?",
    options: [
      "They are the same folder",
      "/ is the top of the whole tree; /root is the admin user’s home folder",
      "/root is the top of the tree; / is a shortcut for home",
      "/ holds programs; /root holds logs",
    ],
    a: 1,
    why: "Every path starts at /. /root is just one folder inside it: the home folder of the root (admin) user.",
  },
  {
    q: "You are in /home/student. Which is the relative path to /home/student/scripts/run.sh?",
    options: [
      "/scripts/run.sh",
      "scripts/run.sh",
      "../scripts/run.sh",
      "~/home/student/scripts/run.sh",
    ],
    a: 1,
    why: "A relative path starts from where you are and never begins with /. scripts/run.sh (or ./scripts/run.sh) is right.",
  },
  {
    q: 'You run echo "hi" > notes.txt twice. How many lines does notes.txt have?',
    options: ["Zero", "One", "Two", "It depends on the file size"],
    a: 1,
    why: '> empties the file first every time, so only the last "hi" is left. Use >> to append.',
  },
  {
    q: "Which command creates ai-project/src even if ai-project doesn’t exist yet?",
    options: [
      "mkdir ai-project/src",
      "mkdir -r ai-project/src",
      "mkdir -p ai-project/src",
      "touch ai-project/src",
    ],
    a: 2,
    why: "-p (parents) creates any missing folders on the way.",
  },
  {
    q: "How do you rename draft.txt to final.txt?",
    options: [
      "rename draft.txt final.txt",
      "cp draft.txt final.txt",
      "mv draft.txt final.txt",
      "rm draft.txt final.txt",
    ],
    a: 2,
    why: "Renaming is moving a file to a new name, so mv does it. cp would leave two files.",
  },
  {
    q: "Which files does ls file?.txt match?",
    options: [
      "file1.txt and file10.txt",
      "file1.txt and fileA.txt",
      "Only file10.txt",
      "Every .txt file",
    ],
    a: 1,
    why: "? matches exactly one character, so file10.txt (two characters) is not matched.",
  },
  {
    q: "You want to move report.txt into archive/ but never overwrite a file that is already there. Which option?",
    options: ["mv -f", "mv -i", "mv -n", "mv -r"],
    a: 2,
    why: "-n means no-clobber: if archive/report.txt exists, mv does nothing. -i would ask you; -f would overwrite.",
  },
];

export const nextTeaser =
  "Permissions and Ownership: who is allowed to read, write and run each file, and why it matters on a server.";
