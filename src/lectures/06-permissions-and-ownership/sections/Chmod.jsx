import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { Callout, Reveal, Section, Step } from "../../../design-system";
import { applyChmod, modeToString, octal } from "./permSim";
import TermWin, { Cmd, Prompt } from "./TermWin";
import InTerminal from "./InTerminal";

/* ---------- Symbolic mode builder ---------- */

function StringDiff({ before, after }) {
  const a = modeToString(before);
  const b = modeToString(after);
  return (
    <div className="l6-diff" aria-label={`Before ${a}, after ${b}`}>
      <span className="l6-diff-row">
        <small className="l6-diff-tag">before</small>
        <code>
          {("-" + a).split("").map((ch, i) => (
            <span key={i} className={ch === "-" ? "is-dash" : ""}>
              {ch}
            </span>
          ))}
        </code>
      </span>
      <span className="l6-diff-row">
        <small className="l6-diff-tag is-after">after</small>
        <code>
          <span className="is-dash">-</span>
          {b.split("").map((ch, i) => (
            <motion.span
              key={i + ch}
              className={
                ch !== a[i]
                  ? ch === "-"
                    ? "is-off"
                    : "is-new"
                  : ch === "-"
                    ? "is-dash"
                    : ""
              }
              initial={{ y: ch !== a[i] ? -10 : 0 }}
              animate={{ y: 0 }}
            >
              {ch}
            </motion.span>
          ))}
        </code>
      </span>
    </div>
  );
}

/* ---------- The three parts of a letters command, explained before the builder ---------- */

const SYM_PARTS = [
  {
    k: "who",
    title: "1 · Who",
    items: [
      ["u", "user: the file’s owner"],
      ["g", "group: the file’s group"],
      ["o", "others: everyone else"],
      ["a", "all: u, g and o together"],
    ],
  },
  {
    k: "sign",
    title: "2 · Sign",
    items: [
      ["+", "add these letters, keep the rest"],
      ["-", "remove these letters, keep the rest"],
      ["=", "set exactly these, clear the rest (for that who)"],
    ],
  },
  {
    k: "what",
    title: "3 · Which letters",
    items: [
      ["r", "read: open and look"],
      ["w", "write: change it"],
      ["x", "execute: run it (enter, for a folder)"],
    ],
  },
];

function SymbolicParts() {
  return (
    <div className="l6-sp">
      <p
        className="l6-sp-cmd"
        aria-label="chmod u+x deploy.sh: who u, sign plus, letters x, then the file"
      >
        <span>
          chmod<small>command</small>
        </span>
        <span className="is-who">
          u<small>who</small>
        </span>
        <span className="is-sign">
          +<small>sign</small>
        </span>
        <span className="is-what">
          x<small>letters</small>
        </span>
        <span>
          deploy.sh<small>file</small>
        </span>
      </p>
      <div className="l6-sp-cards">
        {SYM_PARTS.map((part) => (
          <div key={part.k} className={`l6-sp-card is-${part.k}`}>
            <p className="l6-sp-title">{part.title}</p>
            <dl>
              {part.items.map(([sym, say]) => (
                <div key={sym}>
                  <dt>{sym}</dt>
                  <dd>{say}</dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------- Press a button, the command runs in the terminal ---------- */

/** steps: [{ btn, cmds: [{ c, out: [] }], note }]. ordered: buttons must be pressed in turn. */
function ButtonTerm({ steps, ordered = false, label }) {
  const [ran, setRan] = useState([]);
  return (
    <div className="l6-bt">
      <div className="l6-bt-side">
        <div className="l6-bt-btns" role="group" aria-label={label}>
          {steps.map((st, k) => {
            const done = ran.includes(k);
            const ready = !done && (!ordered || k === ran.length);
            return (
              <button
                key={k}
                type="button"
                className={`l6-bt-btn ${done ? "is-done" : ""} ${ready ? "is-ready" : ""}`}
                disabled={!ready}
                onClick={() => setRan([...ran, k])}
              >
                <span className="l6-bt-n">{done ? "✓" : k + 1}</span>
                <span className="l6-bt-txt">
                  <code>{st.cmds[0].c}</code>
                  <small>{st.btn}</small>
                </span>
              </button>
            );
          })}
        </div>
        <ul className="l6-bt-notes" aria-live="polite">
          {ran.length === 0 && (
            <li className="is-hint">
              {ordered
                ? "Press the buttons in order, starting with 1."
                : "Press a button to run it."}
            </li>
          )}
          {ran.map((k) => (
            <motion.li
              key={k}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
            >
              {steps[k].note}
            </motion.li>
          ))}
        </ul>
        {ran.length > 0 && (
          <button
            type="button"
            className="btn btn-ghost btn-sm l6-bt-reset"
            onClick={() => setRan([])}
          >
            ↺ Start again
          </button>
        )}
      </div>
      <TermWin className="l6-bt-term">
        {ran.flatMap((k) =>
          steps[k].cmds.map((c, i) => (
            <motion.div
              key={`${k}-${i}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: i * 0.6 }}
            >
              <Cmd>{c.c}</Cmd>
              {c.out?.map((o) => (
                <motion.p
                  key={o}
                  className="l6-tw-out is-out"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: i * 0.6 + 0.3 }}
                >
                  {o}
                </motion.p>
              ))}
            </motion.div>
          )),
        )}
        <p className="l6-tw-cmd">
          <Prompt /> <span className="l6-bt-cursor" aria-hidden="true" />
        </p>
      </TermWin>
    </div>
  );
}

const realRun = [
  {
    btn: "Look first",
    cmds: [
      {
        c: "ls -l backup.sh",
        out: ["-rw-rw-r-- 1 student student 0 Nov 29 09:31 backup.sh"],
      },
    ],
    note: (
      <>
        The owner’s three letters are <code>rw-</code>: no x yet.
      </>
    ),
  },
  {
    btn: "Add x for the owner",
    cmds: [{ c: "chmod u+x backup.sh" }],
    note: (
      <>
        <code>u</code> picks the owner, <code>+x</code> switches x on there.
        chmod prints nothing when it works.
      </>
    ),
  },
  {
    btn: "Look again",
    cmds: [
      {
        c: "ls -l backup.sh",
        out: ["-rwxrw-r-- 1 student student 0 Nov 29 09:31 backup.sh"],
      },
    ],
    note: (
      <>
        Owner is now <code>rwx</code>. Group <code>rw-</code> and others{" "}
        <code>r--</code> didn’t change.
      </>
    ),
  },
];

const shortcutRun = [
  {
    btn: "No who = everyone",
    cmds: [
      { c: "chmod +x deploy.sh" },
      {
        c: "ls -l deploy.sh",
        out: ["-rwxr-xr-x 1 student student 53 Nov 29 10:00 deploy.sh"],
      },
    ],
    note: (
      <>
        <code>+x</code> with no letter in front is the same as <code>a+x</code>:
        owner, group and others all get x.
      </>
    ),
  },
  {
    btn: "A comma = two changes",
    cmds: [
      { c: "chmod g+w,o-r notes.txt" },
      {
        c: "ls -l notes.txt",
        out: ["-rw-rw---- 1 student student 25 Nov 29 10:00 notes.txt"],
      },
    ],
    note: (
      <>
        Group gets w, others lose r, in one command. No space after the comma.
      </>
    ),
  },
];

/** What a chmod changed, per class: [{ k, name, gained: ["x (run)"], lost: [...] }] (only classes that changed). */
const CLASS_NAMES = ["owner", "group", "others"];
const CLASS_CSS = ["l6c-u", "l6c-g", "l6c-o"];
const LETTER_NAMES = { r: "read", w: "write", x: "run" };
function changes(from, to) {
  const a = modeToString(from);
  const b = modeToString(to);
  return CLASS_NAMES.map((name, k) => {
    const gained = [];
    const lost = [];
    for (let i = k * 3; i < k * 3 + 3; i++) {
      const l = "rwx"[i % 3];
      if (a[i] === "-" && b[i] !== "-")
        gained.push(`${l} (${LETTER_NAMES[l]})`);
      if (a[i] !== "-" && b[i] === "-") lost.push(`${l} (${LETTER_NAMES[l]})`);
    }
    return { k, name, gained, lost };
  }).filter((c) => c.gained.length || c.lost.length);
}

/** A permission string coloured by class; with `from`, gained letters are boxed green and lost ones red. */
function PermStr({ mode, from }) {
  const b = modeToString(mode);
  const a = from === undefined ? b : modeToString(from);
  return (
    <code className="l6-ps">
      {b.split("").map((ch, i) => (
        <span
          key={i}
          className={`${CLASS_CSS[Math.floor(i / 3)]} ${ch === a[i] ? "" : ch === "-" ? "is-lose" : "is-gain"}`}
        >
          {ch}
        </span>
      ))}
    </code>
  );
}

function SymbolicBuilder() {
  const [who, setWho] = useState("u");
  const [op, setOp] = useState("+");
  const [perms, setPerms] = useState("x");
  const [mode, setMode] = useState(0o644);
  // The last command run, so its result stays on screen after the file changes.
  const [last, setLast] = useState(null);
  const sort = (v) =>
    [...v].sort((x, y) => "ugorwx".indexOf(x) - "ugorwx".indexOf(y)).join("");
  const pickWho = (c) => {
    setLast(null);
    if (c === "a") return setWho(who === "a" ? "" : "a");
    const base = who.replace("a", "");
    setWho(base.includes(c) ? base.replace(c, "") : sort(base + c));
  };
  const pickPerm = (c) => {
    setLast(null);
    setPerms(perms.includes(c) ? perms.replace(c, "") : sort(perms + c));
  };
  const spec = `${who}${op}${perms}`;
  const valid = op === "=" || perms.length > 0;
  const after = valid ? applyChmod(mode, spec) : mode;
  const canRun = Boolean(who) && valid && after !== mode;
  const run = () => {
    setLast({ spec, from: mode, to: after });
    setMode(after);
  };
  const reset = () => {
    setMode(0o644);
    setLast(null);
  };
  return (
    <div className="l6-sym">
      <div className="l6-sym-pick">
        <div>
          <p className="l6-pick-label">1 · Whose permissions?</p>
          {[
            ["u", "user"],
            ["g", "group"],
            ["o", "others"],
            ["a", "all"],
          ].map(([c, t]) => (
            <button
              key={c}
              type="button"
              className={`l6-chip ${who.includes(c) ? "is-on" : ""}`}
              onClick={() => pickWho(c)}
              aria-pressed={who.includes(c)}
            >
              {c}
              <small>{t}</small>
            </button>
          ))}
        </div>
        <div>
          <p className="l6-pick-label">2 · Add, remove or set exactly?</p>
          {[
            ["+", "add"],
            ["-", "remove"],
            ["=", "set exactly"],
          ].map(([c, t]) => (
            <button
              key={c}
              type="button"
              className={`l6-chip ${op === c ? "is-on" : ""}`}
              onClick={() => {
                setOp(c);
                setLast(null);
              }}
              aria-pressed={op === c}
            >
              {c}
              <small>{t}</small>
            </button>
          ))}
        </div>
        <div>
          <p className="l6-pick-label">3 · Which permissions?</p>
          {["r", "w", "x"].map((c) => (
            <button
              key={c}
              type="button"
              className={`l6-chip ${perms.includes(c) ? "is-on" : ""}`}
              onClick={() => pickPerm(c)}
              aria-pressed={perms.includes(c)}
            >
              {c}
              <small>{{ r: "read", w: "write", x: "execute" }[c]}</small>
            </button>
          ))}
        </div>
      </div>
      <div className="l6-sym-out">
        <TermWin compact className="l6-cmdwin">
          <Cmd>
            chmod <b className="l6-hl">{who || "?"}</b>
            <b className="l6-hl op">{op}</b>
            <b className="l6-hl">{perms}</b> deploy.sh
          </Cmd>
        </TermWin>
        <StringDiff before={mode} after={after} />
        <div className="l6-sym-btns">
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={run}
            disabled={!canRun}
          >
            Run it
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={reset}
            disabled={mode === 0o644 && !last}
          >
            ↺ Back to rw-r--r--
          </button>
        </div>
        {last ? (
          <div className="l6-sym-done" aria-live="polite">
            <p className="l6-sym-done-title">
              ✓ Done: <code>chmod {last.spec} deploy.sh</code>
            </p>
            <ul>
              <li>
                Before: <PermStr mode={last.from} />
              </li>
              <li>
                After: <PermStr mode={last.to} from={last.from} />
              </li>
              {changes(last.from, last.to).map((c) => (
                <li key={c.name}>
                  <b className={`l6-ps-who ${CLASS_CSS[c.k]}`}>{c.name}</b>
                  {c.gained.length > 0 && <> gained {c.gained.join(", ")}</>}
                  {c.gained.length > 0 && c.lost.length > 0 && " ·"}
                  {c.lost.length > 0 && <> lost {c.lost.join(", ")}</>}
                </li>
              ))}
              <li>
                Next chmod starts from <PermStr mode={last.to} />
              </li>
            </ul>
          </div>
        ) : (
          <p className="l6-sym-status" aria-live="polite">
            {!who
              ? "Pick who first (u, g, o or a)."
              : !valid
                ? "Pick at least one permission (r, w or x)."
                : after === mode
                  ? `Nothing would change: deploy.sh is already ${modeToString(mode)}. Try another choice.`
                  : "Press Run it to apply this to deploy.sh."}
          </p>
        )}
        {op === "=" && (
          <p className="small">
            = wipes that class first, then sets only what you picked.
          </p>
        )}
      </div>
    </div>
  );
}

/* ---------- Six chmod examples (TLCL Table 9-6) ---------- */

const bookSpecs = [
  ["u+x", 0o644, "Add execute for the owner"],
  ["u-x", 0o755, "Remove execute from the owner"],
  ["+x", 0o644, "Add execute for everyone (same as a+x)"],
  ["o-rw", 0o666, "Take read and write away from others"],
  ["go=rw", 0o755, "Group and others get exactly rw. Their x is wiped."],
  ["u+x,go=rx", 0o600, "Two changes at once, split by a comma (no spaces!)"],
];

function BookSpecs() {
  const [i, setI] = useState(0);
  const [spec, start, meaning] = bookSpecs[i];
  const after = applyChmod(start, spec);
  return (
    <div className="l6-bookspec">
      <div
        className="l6-bookspec-btns"
        role="group"
        aria-label="chmod examples"
      >
        {bookSpecs.map(([sp], k) => (
          <button
            key={sp}
            type="button"
            className={`l6-chip ${i === k ? "is-on" : ""}`}
            onClick={() => setI(k)}
            aria-pressed={i === k}
          >
            {sp}
          </button>
        ))}
      </div>
      {/* key = spec on one plain wrapper: every tap starts fresh and types the lines again, one by one */}
      <div key={spec} className="l6-bookspec-run">
        <motion.p
          className="l6-bookspec-say"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <strong>{spec}</strong> · {meaning}
        </motion.p>
        <TermWin>
          {[
            ["cmd", "ls -l foo.txt"],
            [
              "out",
              `-${modeToString(start)} 1 student student 0 Nov 29 10:00 foo.txt`,
            ],
            ["cmd", `chmod ${spec} foo.txt`],
            ["cmd", "ls -l foo.txt"],
            [
              "out",
              `-${modeToString(after)} 1 student student 0 Nov 29 10:00 foo.txt`,
            ],
          ].map(([kind, text], k) => (
            <motion.div
              key={k}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 + k * 0.4 }}
            >
              {kind === "cmd" ? (
                <Cmd>{text}</Cmd>
              ) : (
                <p className="l6-tw-out is-out">{text}</p>
              )}
            </motion.div>
          ))}
        </TermWin>
      </div>
    </div>
  );
}

/* ---------- Numeric mode: add up 4, 2, 1 ---------- */

const VAL = { r: 4, w: 2, x: 1 };

export function OctalGrid({ mode, setMode, readOnly = false }) {
  const digits = octal(mode);
  return (
    <div className="l6-oct">
      <div
        className="l6-oct-grid"
        role="table"
        aria-label="Permission calculator"
      >
        <div className="l6-oct-row l6-oct-th" role="row">
          <span role="columnheader" />
          {["r", "w", "x"].map((p) => (
            <span key={p} role="columnheader">
              {p} <small>= {VAL[p]}</small>
            </span>
          ))}
          <span role="columnheader">sum</span>
        </div>
        {[
          ["u", "user", 6],
          ["g", "group", 3],
          ["o", "others", 0],
        ].map(([c, label, shift], k) => (
          <div key={c} className={`l6-oct-row l6c-${c}`} role="row">
            <span role="rowheader">{label}</span>
            {["r", "w", "x"].map((p) => {
              const bit = VAL[p] << shift;
              const on = (mode & bit) !== 0;
              return (
                <span key={p} role="cell">
                  <motion.button
                    type="button"
                    className={`l6-bit ${on ? "is-on" : ""}`}
                    onClick={() => setMode(mode ^ bit)}
                    disabled={readOnly}
                    aria-pressed={on}
                    aria-label={`${label} ${p}`}
                    whileTap={{ scale: 0.85 }}
                  >
                    {on ? VAL[p] : 0}
                  </motion.button>
                </span>
              );
            })}
            <span role="cell" className="l6-oct-sum">
              <AnimatePresence mode="popLayout">
                <motion.b
                  key={digits[k]}
                  initial={{ y: -14, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: 14, opacity: 0 }}
                >
                  {digits[k]}
                </motion.b>
              </AnimatePresence>
            </span>
          </div>
        ))}
      </div>
      <div className="l6-oct-result">
        <code className="l6-oct-big">{digits}</code>
        <code>-{modeToString(mode)}</code>
        <span className="l6-prompt">chmod {digits} file</span>
      </div>
    </div>
  );
}

/* ---------- Why 4, 2 and 1? Three on/off switches, each place worth double the next ---------- */

const BITS = [
  ["r", "read", 4],
  ["w", "write", 2],
  ["x", "execute", 1],
];

const WORDS = [
  "nothing",
  "run only",
  "write only",
  "write + run",
  "read only",
  "read + run",
  "read + write",
  "read, write + run",
];

const MIXES = ["---", "--x", "-w-", "-wx", "r--", "r-x", "rw-", "rwx"];

/* Part 8 opener: why the numbers are "octal" — decimal vs octal, 8 mixes, 755 split */
function OctalWhy() {
  return (
    <div className="l6-ow">
      <h4 className="l6-ow-title">Why is it called “octal”?</h4>

      <div className="l6-ow-row">
        <p className="l6-ow-step">
          <b>1</b> Two ways to count
        </p>
        <div className="l6-ow-count">
          <span className="l6-ow-lbl">Decimal (everyday)</span>
          <span className="l6-ow-digits">
            {[...Array(10)].map((_, n) => (
              <span key={n}>{n}</span>
            ))}
          </span>
          <span className="l6-ow-lbl">Octal (“oct” = eight 🐙)</span>
          <span className="l6-ow-digits">
            {[...Array(10)].map((_, n) => (
              <span key={n} className={n > 7 ? "is-off" : "is-on"}>
                {n}
              </span>
            ))}
          </span>
        </div>
        <p className="l6-ow-note">
          Octal has only 8 digits: 0 to 7. There is no 8 or 9.
        </p>
      </div>

      <div className="l6-ow-row">
        <p className="l6-ow-step">
          <b>2</b> Why eight? 3 switches, each on or off: 2 × 2 × 2 = 8 mixes
        </p>
        <div className="l6-ow-mixes">
          {MIXES.map((m, n) => (
            <span key={m} className="l6-ow-mix">
              <code>
                {[...m].map((ch, k) => (
                  <span
                    key={k}
                    className={ch === "-" ? "is-dash" : `l6-k-${ch}`}
                  >
                    {ch}
                  </span>
                ))}
              </code>
              <b>{n}</b>
            </span>
          ))}
        </div>
        <p className="l6-ow-note">
          8 mixes, 8 digits: one digit says exactly what one class can do.
        </p>
      </div>

      <div className="l6-ow-row">
        <p className="l6-ow-step">
          <b>3</b> Three classes, so three digits
        </p>
        <div className="l6-ow-755">
          {[
            ["7", "user", "rwx", "l6c-u"],
            ["5", "group", "r-x", "l6c-g"],
            ["5", "others", "r-x", "l6c-o"],
          ].map(([d, who, letters, c], k) => (
            <span key={k} className={`l6-ow-cls ${c}`}>
              <b>{d}</b>
              <small>{who}</small>
              <code>{letters}</code>
            </span>
          ))}
        </div>
      </div>

      <p className="l6-ow-abs">
        Also called <strong>absolute mode</strong>: <code>chmod 755</code> sets
        all nine permissions exactly. <code>u+x</code> only adds one.
      </p>
    </div>
  );
}

function WhyNumbers() {
  const [n, setN] = useState(5);
  const on = (v) => (n & v) !== 0;
  return (
    <div className="l6-w421">
      <div className="l6-w421-text">
        <p className="l6-w421-title">Why 4, 2 and 1?</p>
        <ul>
          <li>Each letter is a switch: on or off.</li>
          <li>Three switches, so three places, like digits in a number.</li>
          <li>
            Each place is worth double the one on its right: 1, then 2, then 4.
          </li>
          <li>Add up the places that are on: r-x = 4 + 0 + 1 = 5.</li>
          <li>All three on (rwx): 4 + 2 + 1 = 7, the biggest digit.</li>
          <li>All three off (---): 0 + 0 + 0 = 0, the smallest.</li>
          <li>
            Every mix in between gives its own number, so one digit is enough.
          </li>
        </ul>
      </div>
      <div className="l6-w421-play">
        <div
          className="l6-w421-switches"
          role="group"
          aria-label="Turn r, w and x on or off"
        >
          {BITS.map(([l, name, v]) => (
            <button
              key={l}
              type="button"
              className={`l6-w421-sw l6-k-${l} ${on(v) ? "is-on" : ""}`}
              aria-pressed={on(v)}
              onClick={() => setN(n ^ v)}
            >
              <b>{on(v) ? l : "-"}</b>
              <small>{name}</small>
              <span>{on(v) ? v : 0}</span>
            </button>
          ))}
        </div>
        <p className="l6-w421-how">
          {BITS.map(([l, , v], i) => (
            <span key={l}>
              {i > 0 && <i>+</i>}
              <span className={`l6-k-${l} ${on(v) ? "" : "is-off"}`}>
                {l} {on(v) ? "on" : "off"} → {on(v) ? 1 : 0} × {v}
              </span>
            </span>
          ))}
        </p>
        <p className="l6-w421-sum" aria-live="polite">
          {BITS.map(([l, , v], i) => (
            <span key={l}>
              {i > 0 && " + "}
              <span className={`l6-k-${l} ${on(v) ? "" : "is-off"}`}>
                {on(v) ? v : 0}
              </span>
            </span>
          ))}{" "}
          = <b>{n}</b>{" "}
          <code>
            {BITS.map(([l, , v]) => (
              <span key={l} className={`l6-k-${l} ${on(v) ? "" : "is-off"}`}>
                {on(v) ? l : "-"}
              </span>
            ))}
          </code>
        </p>
        <p className="l6-w421-words">
          {n} means: <strong>{WORDS[n]}</strong>
        </p>
        <div
          className="l6-w421-all"
          role="group"
          aria-label="All eight combinations"
        >
          {Array.from({ length: 8 }, (_, k) => (
            <button
              key={k}
              type="button"
              className={k === n ? "is-on" : ""}
              aria-pressed={k === n}
              onClick={() => setN(k)}
            >
              <b>{k}</b>
              <code>
                {BITS.map(([l, , v]) => (
                  <span
                    key={l}
                    className={`l6-k-${l} ${k & v ? "" : "is-off"}`}
                  >
                    {k & v ? l : "-"}
                  </span>
                ))}
              </code>
              <small>{WORDS[k]}</small>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ---------- 9 letters shrink into 3 digits (and grow back): one branch per class ---------- */

const CLASS3 = [
  ["user", "l6c-u"],
  ["group", "l6c-g"],
  ["others", "l6c-o"],
];
const SHRINK_EXAMPLES = [0o755, 0o644, 0o600, 0o750];

function ShrinkTree() {
  const [mode, setMode] = useState(0o755);
  const [open, setOpen] = useState([true, true, true]);
  const str = modeToString(mode);
  const all = (v) => setOpen([v, v, v]);
  const fold = {
    initial: { opacity: 0, y: 30, scale: 0.6 },
    animate: { opacity: 1, y: 0, scale: 1 },
    exit: { opacity: 0, y: 30, scale: 0.6 },
  };
  return (
    <div className="l6-shr">
      <div
        className="l6-shr-term"
        aria-label={`ls -l shows -${str}, chmod uses ${octal(mode)}`}
      >
        <p>
          <span className="l6-gs-prompt">student@laptop:~$</span> ls -l
          deploy.sh
        </p>
        <p>
          -
          {CLASS3.map(([, c], k) => (
            <span
              key={c}
              className={`l6-shr-set ${c} ${open[k] ? "is-lit" : ""}`}
            >
              {str.slice(k * 3, k * 3 + 3)}
            </span>
          ))}{" "}
          1 student student 53 Nov 29 10:00 deploy.sh
        </p>
        <p>
          <span className="l6-gs-prompt">student@laptop:~$</span> chmod{" "}
          {CLASS3.map(([, c], k) => (
            <span
              key={c}
              className={`l6-shr-set ${c} ${open[k] ? "" : "is-lit"}`}
            >
              {octal(mode)[k]}
            </span>
          ))}{" "}
          deploy.sh
        </p>
      </div>
      <div className="l6-shr-bar">
        <div className="l6-seg" role="group" aria-label="Example permissions">
          {SHRINK_EXAMPLES.map((m) => (
            <button
              key={m}
              type="button"
              className={m === mode ? "is-on" : ""}
              aria-pressed={m === mode}
              onClick={() => setMode(m)}
            >
              {octal(m)}
            </button>
          ))}
        </div>
        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={() => all(false)}
          disabled={!open.some(Boolean)}
        >
          Shrink all ↓
        </button>
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={() => all(true)}
          disabled={open.every(Boolean)}
        >
          Expand all ↑
        </button>
      </div>
      <div className="l6-shr-tree">
        {CLASS3.map(([name, c], k) => {
          const letters = str.slice(k * 3, k * 3 + 3).split("");
          const digit = octal(mode)[k];
          return (
            <div key={name} className={`l6-shr-branch ${c}`}>
              <p className="l6-shr-name">{name}</p>
              <AnimatePresence initial={false}>
                {open[k] && (
                  <motion.div key="open" className="l6-shr-open" {...fold}>
                    <div className="l6-shr-row">
                      {letters.map((l, i) => (
                        <span
                          key={i}
                          className={`l6-shr-letter ${l === "-" ? "is-off" : ""}`}
                        >
                          {l}
                        </span>
                      ))}
                    </div>
                    <div className="l6-shr-row l6-shr-vals">
                      {letters.map((l, i) => (
                        <span key={i}>{l === "-" ? 0 : [4, 2, 1][i]}</span>
                      ))}
                    </div>
                    <p className="l6-shr-sum">
                      {letters
                        .map((l, i) => (l === "-" ? 0 : [4, 2, 1][i]))
                        .join(" + ")}{" "}
                      =
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
              <motion.button
                layout
                type="button"
                className="l6-shr-digit"
                aria-expanded={open[k]}
                aria-label={`${name}: ${digit}. ${open[k] ? "Shrink" : "Expand"} it`}
                onClick={() => setOpen(open.map((o, i) => (i === k ? !o : o)))}
              >
                {digit}
                <small>{open[k] ? "tap to shrink" : "tap to expand"}</small>
              </motion.button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function NumericPlay() {
  const [mode, setMode] = useState(0o755);
  const [typed, setTyped] = useState("755");
  const set = (m) => {
    setMode(m);
    setTyped(octal(m));
  };
  return (
    <div className="l6-num">
      <OctalGrid mode={mode} setMode={set} />
      <label className="l6-dec-input">
        …or type a number
        <input
          value={typed}
          inputMode="numeric"
          maxLength={3}
          onChange={(e) => {
            const v = e.target.value.replace(/[^0-7]/g, "");
            setTyped(v);
            if (v.length === 3) setMode(parseInt(v, 8));
          }}
        />
      </label>
    </div>
  );
}

/* ---------- Real-world values ---------- */

const common = [
  ["644", "Normal files", "HTML, CSS, images, notes", "📄"],
  ["755", "Scripts & folders", "deploy.sh, site/, src/", "▶️"],
  ["600", "Private files", ".env, SSH keys", "🔐"],
  ["700", "Private folders", "~/.ssh", "🗄"],
  ["777", "Anyone, anything", "Avoid it!", "☠️"],
];

function CommonValues() {
  const [mode, setMode] = useState(0o644);
  return (
    <div className="l6-common">
      <div className="l6-common-cards">
        {common.map(([n, t, e, i]) => (
          <button
            key={n}
            type="button"
            className={`l6-common-card ${octal(mode) === n ? "is-on" : ""} ${n === "777" ? "is-danger" : ""}`}
            onClick={() => setMode(parseInt(n, 8))}
          >
            <b>{n}</b>
            <span>
              <span aria-hidden="true">{i}</span> {t}
            </span>
            <small>{e}</small>
          </button>
        ))}
      </div>
      <OctalGrid mode={mode} setMode={setMode} />
    </div>
  );
}

/* ---------- Challenge 3: write the command ---------- */

const ch3 = [
  ["Let the group edit notes.txt", "letters", "chmod g+w notes.txt"],
  ["Stop others from reading notes.txt", "letters", "chmod o-r notes.txt"],
  [
    "deploy.sh: everyone may run it, only you may edit it",
    "numbers",
    "chmod 755 deploy.sh",
  ],
  ["Make .env private to you", "numbers", "chmod 600 .env"],
];

function Challenge3() {
  const [open, setOpen] = useState([]);
  return (
    <ol className="l6-ch3">
      {ch3.map(([task, how, ans], i) => (
        <li key={task}>
          <span>
            {task} <em>({how})</em>
          </span>
          {open.includes(i) ? (
            <motion.code
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
            >
              {ans}
            </motion.code>
          ) : (
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => setOpen((o) => [...o, i])}
            >
              Show answer
            </button>
          )}
        </li>
      ))}
    </ol>
  );
}

export default function Chmod() {
  return (
    <>
      <Section
        id="chmod"
        eyebrow="Part 7 · chmod with letters"
        title="chmod in letters: who, add or remove, what"
        intro="chmod means change mode. Symbolic mode is perfect for small changes: chmod u+x deploy.sh lets the owner run the script."
        steps={3}
      >
        <p className="l6-main">
          A letters command has three parts, always in this order: who, sign,
          letters.
        </p>
        <Reveal>
          <SymbolicParts />
        </Reveal>
        <p className="l6-main">
          Build a chmod command in three clicks: who → add or remove → which
          letter. Run it and watch the string change.
        </p>
        <Reveal>
          <SymbolicBuilder />
        </Reveal>
        <Step n={1}>
          <p className="l6-main">
            Run it for real: press the buttons and watch the terminal.
          </p>
          <ButtonTerm
            steps={realRun}
            ordered
            label="Run chmod u+x on backup.sh, step by step"
          />
        </Step>
        <Step n={2}>
          <p className="l6-main">
            Two shortcuts: leave out who to mean everyone, and use a comma to
            make several changes at once.
          </p>
          <ButtonTerm steps={shortcutRun} label="Try the two chmod shortcuts" />
          <p className="small">
            Only the file’s owner (or root) can chmod a file.
          </p>
        </Step>
        <Step n={3}>
          <p className="l6-main">
            Six more examples: tap one to see what it does to foo.txt, before
            and after.
          </p>
          <BookSpecs />
        </Step>
      </Section>

      <InTerminal part={3} />

      <Section
        id="numeric"
        eyebrow="Part 8 · chmod with numbers"
        title="r = 4, w = 2, x = 1. Add them up."
        intro="Numeric mode sets all nine permissions at once with three digits: one each for user, group and others."
        tone="alt"
        steps={3}
      >
        <OctalWhy />
        <p className="l6-main">
          First, where do 4, 2 and 1 come from? Tap the switches.
        </p>
        <Reveal>
          <WhyNumbers />
        </Reveal>
        <p className="l6-main">
          Nine letters shrink into three digits, one per class. Tap a digit to
          open or shrink it.
        </p>
        <Reveal>
          <ShrinkTree />
        </Reveal>
        <p className="l6-main">
          Now tap the cells: each class adds up to one digit.
        </p>
        <Reveal>
          <NumericPlay />
        </Reveal>
        <Step n={1}>
          <p className="l6-main">
            To remove a permission, leave it out of the sum. You only ever need
            five digits.
          </p>
          <Callout label="To remove a permission">
            Just leave it out of the sum. chmod with a number replaces the whole
            setting, so 644 turns any x off.
          </Callout>
          <Callout label="Letters or numbers?">
            Letters (u+x) change one permission and leave the rest alone.
            Numbers (755) replace all nine at once. Use letters for a quick fix,
            numbers when you want an exact result.
          </Callout>
          <div className="l6-digits">
            {[
              ["7", "rwx", "read, write, run"],
              ["6", "rw-", "read, write"],
              ["5", "r-x", "read, run"],
              ["4", "r--", "read only"],
              ["0", "---", "nothing"],
            ].map(([n, str, say]) => (
              <div key={n} className="l6-digit">
                <b>{n}</b>
                <code>{str}</code>
                <small>{say}</small>
              </div>
            ))}
          </div>
          <ul className="l6-umask-what l6-ex600">
            <li>
              Example: <code>&gt; foo.txt</code> makes an empty file.
            </li>
            <li>
              <code>chmod 600</code> means 6 (rw-) for the owner, 0 (---) for
              the group, 0 for others.
            </li>
          </ul>
          <TermWin
            lines={[
              "$ > foo.txt",
              "$ ls -l foo.txt",
              "-rw-rw-r-- 1 student student 0 Nov 29 14:52 foo.txt",
              "$ chmod 600 foo.txt",
              "$ ls -l foo.txt",
              "-rw------- 1 student student 0 Nov 29 14:52 foo.txt",
            ]}
          />
        </Step>
        <Step n={2}>
          <p className="l6-main">
            Tap the values you’ll actually use, like 644 for web pages and 600
            for secrets.
          </p>
          <CommonValues />
        </Step>
        <Step n={3}>
          <p className="l6-main">
            Challenge 3: write the chmod command for each task, then show the
            answer.
          </p>
          <Challenge3 />
        </Step>
      </Section>

      <InTerminal part={4} />
    </>
  );
}
