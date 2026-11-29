import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { Callout, Reveal, Section, Step } from "../../../design-system";
import { img } from "../images";
import { Prompt } from './TermWin'

/* ---------- Digital filing cabinet: click a drawer to open it ---------- */

const drawers = [
  { k: "Documents", files: ["reports.txt", "essays/", "presentation.ppt"] },
  { k: "Projects", files: ["portfolio/", "todo-app/", "README.md"] },
  { k: "Research", files: ["data.csv", "sources.txt", "charts/"] },
];

function Cabinet() {
  const [open, setOpen] = useState("Documents");
  return (
    <div className="l5-cabinet">
      {drawers.map((d) => {
        const on = open === d.k;
        return (
          <div key={d.k} className={`l5-drawer ${on ? "is-open" : ""}`}>
            <button
              type="button"
              className="l5-drawer-front"
              onClick={() => setOpen(on ? null : d.k)}
              aria-expanded={on}
            >
              <span className="l5-drawer-handle" aria-hidden="true" />
              {d.k}/
            </button>
            <AnimatePresence initial={false}>
              {on && (
                <motion.ul
                  className="l5-drawer-files"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.35 }}
                >
                  {d.files.map((f) => (
                    <li key={f} className={f.endsWith("/") ? "is-dir" : ""}>
                      <span aria-hidden="true">
                        {f.endsWith("/") ? "📁" : "📄"}
                      </span>{" "}
                      {f}
                    </li>
                  ))}
                </motion.ul>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}

/* ---------- What a file system does: five jobs ---------- */

const jobs = [
  [
    "Storage",
    "Decides where each file’s bytes sit on the disk, and finds them again quickly.",
  ],
  [
    "Naming",
    "Gives every file a name and a path, so you can ask for “notes.txt” instead of “block 48213”.",
  ],
  ["Organisation", "Folders inside folders: one tidy tree instead of a pile."],
  [
    "Metadata",
    "Keeps facts about each file: size, when it was changed, who owns it.",
  ],
  [
    "Security",
    "Decides who may read, change or run each file. That’s Lecture 6!",
  ],
];

function Jobs() {
  const [on, setOn] = useState(0);
  return (
    <div className="l5-jobs">
      <figure className="l5-jobs-fig">
        <img
          src={img["fs-jobs"]}
          alt="The parts of a file system: disk management, naming, organisation, metadata and security"
        />
      </figure>
      <div>
        <div
          className="l5-jobs-tabs"
          role="tablist"
          aria-label="Jobs of a file system"
        >
          {jobs.map(([t], i) => (
            <button
              key={t}
              type="button"
              role="tab"
              aria-selected={on === i}
              className={`l5-chip ${on === i ? "is-on" : ""}`}
              onClick={() => setOn(i)}
            >
              {i + 1}. {t}
            </button>
          ))}
        </div>
        <AnimatePresence mode="wait">
          <motion.p
            key={on}
            className="l5-jobs-text"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
          >
            {jobs[on][1]}
          </motion.p>
        </AnimatePresence>
      </div>
    </div>
  );
}

/* ---------- Extensions: change the label, the inside stays the same ---------- */

const webExts = [
  [".html", "a web page"],
  [".css", "styles"],
  [".js", "code"],
  [".png  .jpg", "a picture"],
  [".txt", "plain text"],
];

const labels = {
  ".png": { ok: true, app: "🖼 Opens in Photos" },
  ".txt": { ok: false, app: "📝 Opens in Notepad: ‰PNG▯▯IHDR▯… gibberish" },
  ".mp3": { ok: false, app: "🎵 Music player: “Can’t play this file”" },
};

const devPoints = [
  [
    "🧑‍💻",
    "Your editor reads it",
    "VS Code sees .js and colours the code as JavaScript.",
    ["App.js", "index.html"],
  ],
  [
    "🌐",
    "The browser reads it",
    "The server sends .css as styles. A style.txt won’t be used as styles.",
    ["style.css ✓", "style.txt ✗"],
  ],
  [
    "⚠️",
    "Watch for double extensions",
    "With extensions hidden, both of these look normal.",
    ["index.html.txt", "invoice.pdf.exe"],
  ],
  [
    "👀",
    "Turn extensions on",
    "So you always see the real name.",
    [
      "Windows: File Explorer › View › Show › File name extensions",
      "Mac: Finder › Settings › Advanced › Show all filename extensions",
    ],
  ],
];

function Extensions() {
  const [ext, setExt] = useState(".png");
  const changed = ext !== ".png";
  return (
    <div className="l5-ext">
      <div className="l5-ext-top">
        <div className="l5-ext-file" aria-live="polite">
          <span className="l5-ext-pic" aria-hidden="true">
            🌄
          </span>
          <code>
            photo<b>{ext}</b>
          </code>
        </div>
        <div>
          <p className="eyebrow">Change the label</p>
          <div className="l5-seg" role="group" aria-label="Extension">
            {Object.keys(labels).map((e) => (
              <button
                key={e}
                type="button"
                aria-pressed={ext === e}
                className={ext === e ? "is-on" : ""}
                onClick={() => setExt(e)}
              >
                {e}
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="l5-ext-views" aria-live="polite">
        <div className={`l5-ext-view ${labels[ext].ok ? "is-ok" : "is-bad"}`}>
          <p className="eyebrow">Windows &amp; Mac read the label</p>
          <AnimatePresence mode="wait">
            <motion.p
              key={ext}
              className="l5-ext-res"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
            >
              {labels[ext].app}
            </motion.p>
          </AnimatePresence>
        </div>
        <div className="l5-ext-view is-linux">
          <p className="eyebrow">Linux looks inside</p>
          <pre>
            <Prompt /> file photo{ext}
            {"\n"}
            <b>PNG image</b> ✓
          </pre>
        </div>
      </div>
      <AnimatePresence>
        {changed && (
          <motion.p
            className="l5-ext-moral"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
          >
            The label changed. The picture inside did not.
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ---------- Does the extension mean anything to Linux? Files with no extension ---------- */

const noExt = [
  { n: "photo", inside: "🌄", what: "A picture" },
  { n: "notes", inside: "Buy milk\nPay fees\nCall Riya", what: "Text", text: true },
  { n: "ls", inside: "⚙️", what: "A program: the ls command!" },
];

function NoExt() {
  const [open, setOpen] = useState([]);
  return (
    <div className="l5-noext">
      {noExt.map(({ n, inside, what, text }) => {
        const on = open.includes(n);
        return (
          <button
            key={n}
            type="button"
            className={`l5-card3 ${on ? "is-on" : ""}`}
            onClick={() =>
              setOpen((o) => (on ? o.filter((x) => x !== n) : [...o, n]))
            }
            aria-pressed={on}
            aria-label={on ? `${n} is ${what}` : `${n}: tap to look inside`}
          >
            <span className="l5-card3-in" aria-hidden="true">
              <span className="l5-card3-face">
                <span className="l5-noext-icon">📄</span>
                <code>{n}</code>
                <small>Tap to look inside</small>
              </span>
              <span className="l5-card3-back">
                <span className={text ? "l5-noext-text" : "l5-noext-big"}>
                  {inside}
                </span>
                <strong>{what}</strong>
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}

export default function Basics() {
  return (
    <>
      <Section
        id="basics"
        eyebrow="Part 1 · Files and folders"
        title="What is a file system?"
        intro="Every photo, song and line of code on your computer is a file. The file system is how the computer keeps them all in order."
        steps={3}
      >
        <div className="l5-ff">
          <Reveal className="l5-ff-card">
            <img src={img.file} alt="" />
            <h3>File</h3>
            <p>Stores data: text, a picture, a program.</p>
          </Reveal>
          <Reveal className="l5-ff-vs" delay={0.1}>
            vs
          </Reveal>
          <Reveal className="l5-ff-card" delay={0.15}>
            <img src={img.folder} alt="" />
            <h3>Folder (directory)</h3>
            <p>Organises files, and other folders.</p>
          </Reveal>
        </div>
        <Step n={1}>
          <h3 className="sub">
            Think of it as a digital filing cabinet. Open a drawer:
          </h3>
          <Cabinet />
        </Step>
        <Step n={2}>
          <h3 className="sub">What does a file system actually do?</h3>
          <Jobs />
        </Step>
        <Step n={3}>
          <Callout label="Words to know">
            In Linux we usually say directory instead of folder. They mean
            exactly the same thing.
          </Callout>
        </Step>
      </Section>
      <Section
        id="extensions"
        eyebrow="File extensions"
        title="photo.png: what is the .png?"
        intro="The part after the dot is the extension. It’s a label that says what’s inside."
        tone="alt"
        steps={3}
      >
        <div className="l5-ext-intro">
          <Reveal className="l5-ext-fig">
            <img
              src={img.extensions}
              alt="File icons, each with its extension on top: DOC, PNG, JPG, ZIP, TXT, SVG, PSD, CSS and PHP"
            />
          </Reveal>
          <Reveal delay={0.1}>
            <p className="eyebrow">The ones you’ll use most</p>
            <ul className="l5-ext-list">
              {webExts.map(([e, t]) => (
                <li key={e}>
                  <code>{e}</code>
                  <span>{t}</span>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
        <Step n={1}>
          <h3 className="sub">Change the label. Does the file change?</h3>
          <Extensions />
        </Step>
        <Step n={2}>
          <h3 className="sub">So does the extension mean anything to Linux?</h3>
          <p className="l5-noext-answer">
            <strong>No.</strong> It’s just part of the name. Linux looks inside
            the file instead.
          </p>
          <p className="l5-noext-answer">
            These files have <strong>no extension</strong>. Tap to look inside:
          </p>
          <NoExt />
        </Step>
        <Step n={3}>
          <div className="l5-devext">
            <p className="l5-devext-label">As a developer</p>
            <div className="l5-devext-grid">
              {devPoints.map(([icon, t, d, eg]) => (
                <div key={t} className="l5-devext-card">
                  <span className="l5-devext-icon" aria-hidden="true">
                    {icon}
                  </span>
                  <h4>{t}</h4>
                  <p>{d}</p>
                  <div className="l5-devext-eg">
                    {eg.map((e) => (
                      <code key={e}>{e}</code>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Step>
      </Section>
    </>
  );
}
