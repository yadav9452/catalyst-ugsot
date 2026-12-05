import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { Callout, Reveal, Section, Step } from "../../../design-system";
import TermWin, { Cmd, Out } from "./TermWin";
import InTerminal from "./InTerminal";

/* ---------- Account lifecycle: five numbered steps, the system view updates after each ---------- */

const FLOW = [
  {
    label: "Add riya",
    cmd: (o) => `sudo useradd ${o.m ? "-m " : ""}-s /bin/bash riya`,
    note: (o) =>
      o.m
        ? "riya gets a UID (1001), her own group, and a home folder."
        : "riya exists, but has no home folder. That’s why we normally add -m.",
  },
  {
    label: "Give her a password",
    cmd: () => "sudo passwd riya",
    out: "passwd: password updated successfully",
    note: () => "Now riya can log in.",
  },
  {
    label: "Make a team",
    cmd: () => "sudo groupadd design",
    note: () => "A new group appears in /etc/group. No members yet.",
  },
  {
    label: "Add riya to the team",
    cmd: () => "sudo usermod -aG design riya",
    note: () => "design is added to riya’s groups. Her other groups stay.",
  },
  {
    label: "Remove riya",
    cmd: (o) => `sudo userdel ${o.r ? "-r " : ""}riya`,
    note: (o) =>
      o.r
        ? "riya and her home folder are gone. design stays, now empty."
        : "riya is gone, but /home/riya is left behind. Use -r next time.",
  },
];

// The system after the first n steps (pure, so Reset and options just recompute it).
function systemAfter(n, o) {
  const riya = n >= 1 && n < 5;
  return {
    users: [
      { name: "student", uid: 1000, pw: true, groups: ["student", "sudo"] },
      ...(riya
        ? [
            {
              name: "riya",
              uid: 1001,
              pw: n >= 2,
              groups: ["riya", ...(n >= 4 ? ["design"] : [])],
            },
          ]
        : []),
    ],
    groups: [
      ["student", "student"],
      ["sudo", "student"],
      ...(riya ? [["riya", "riya"]] : []),
      ...(n >= 3 ? [["design", n >= 4 && riya ? "riya" : ""]] : []),
    ],
    homes: ["student", ...(n >= 1 && o.m && !(n >= 5 && o.r) ? ["riya"] : [])],
  };
}

function AdminConsole() {
  const [n, setN] = useState(0);
  const [o, setO] = useState({ m: true, r: true });
  const sys = systemAfter(n, o);
  const orphan = n >= 5 && sys.homes.includes("riya");

  return (
    <div className="l6-flow">
      <ol className="l6-flow-steps">
        {FLOW.map((f, i) => {
          const state = i < n ? "is-done" : i === n ? "is-now" : "is-later";
          return (
            <li key={i} className={`l6-flow-step ${state}`}>
              <span className="l6-flow-num" aria-hidden="true">
                {i < n ? "✓" : i + 1}
              </span>
              <div className="l6-flow-body">
                <p className="l6-flow-label">{f.label}</p>
                <button
                  type="button"
                  className="l6-cmdbtn"
                  onClick={() => setN(i + 1)}
                  disabled={i !== n}
                >
                  <b>{f.cmd(o)}</b>
                </button>
                {i === 0 && n === 0 && (
                  <label className="l6-check">
                    <input
                      type="checkbox"
                      checked={o.m}
                      onChange={(e) => setO({ ...o, m: e.target.checked })}
                    />{" "}
                    -m: make the home folder
                  </label>
                )}
                {i === 4 && n === 4 && (
                  <label className="l6-check">
                    <input
                      type="checkbox"
                      checked={o.r}
                      onChange={(e) => setO({ ...o, r: e.target.checked })}
                    />{" "}
                    -r: also delete the home folder
                  </label>
                )}
                {i < n && (
                  <motion.p
                    className="l6-flow-note"
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                  >
                    {f.note(o)}
                  </motion.p>
                )}
              </div>
            </li>
          );
        })}
        <li className="l6-flow-end">
          {n === 5 && <strong>That’s the whole life of an account. </strong>}
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => setN(0)}
            disabled={n === 0}
          >
            ↺ Start again
          </button>
        </li>
      </ol>

      <div className="l6-flow-sys" aria-live="polite">
        <div className="l6-admin-box">
          <p className="l6-pick-label">Users · /etc/passwd</p>
          <AnimatePresence initial={false}>
            {sys.users.map((u) => (
              <motion.div
                key={u.name}
                className="l6-admin-user"
                layout
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
              >
                <strong>{u.name}</strong>{" "}
                <span className="small">UID {u.uid}</span>
                <span className={`l6-pill ${u.pw ? "is-ok" : "is-warn"}`}>
                  {u.pw ? "password set" : "no password yet"}
                </span>
                <span className="l6-admin-groups">
                  <span className="small">groups:</span>
                  {u.groups.map((g) => (
                    <motion.code
                      key={g}
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                    >
                      {g}
                    </motion.code>
                  ))}
                </span>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
        <div className="l6-admin-box">
          <p className="l6-pick-label">Groups · /etc/group</p>
          <div className="l6-flow-groups">
            <AnimatePresence initial={false}>
              {sys.groups.map(([g, who]) => (
                <motion.span
                  key={g}
                  className={`l6-flow-group ${g === "design" ? "is-new" : ""}`}
                  layout
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  exit={{ scale: 0 }}
                >
                  <code>{g}</code>
                  <small>{who || "no members"}</small>
                </motion.span>
              ))}
            </AnimatePresence>
          </div>
        </div>
        <div className="l6-admin-box">
          <p className="l6-pick-label">Home folders · /home</p>
          <div className="l6-admin-homes">
            <AnimatePresence initial={false}>
              {sys.homes.map((h) => (
                <motion.span
                  key={h}
                  className={`l6-admin-home ${orphan && h === "riya" ? "is-orphan" : ""}`}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  exit={{ scale: 0 }}
                >
                  📁 {h}/
                </motion.span>
              ))}
            </AnimatePresence>
          </div>
          {orphan && (
            <p className="l6-warn">
              Left behind: nobody owns /home/riya any more.
            </p>
          )}
        </div>
        <TermWin compact className="l6-admin-log">
          {n === 0 && (
            <Out kind="dim">
              # Press step 1. Most of these commands print nothing when they
              work.
            </Out>
          )}
          {FLOW.slice(0, n).map((f, i) => (
            <div key={i}>
              <Cmd>{f.cmd(o)}</Cmd>
              {f.out && <Out>{f.out}</Out>}
            </div>
          ))}
        </TermWin>
      </div>
    </div>
  );
}

/* ---------- The -G trap ---------- */

function GTrap() {
  const [flag, setFlag] = useState("-aG");
  const [done, setDone] = useState(false);
  const before = ["riya", "sudo", "design"];
  const after = flag === "-aG" ? [...before, "web"] : ["riya", "web"];
  const list = done ? after : before;
  return (
    <div className="l6-trap">
      <div className="l6-seg" role="group" aria-label="Option">
        {["-aG", "-G"].map((f) => (
          <button
            key={f}
            type="button"
            className={flag === f ? "is-on" : ""}
            onClick={() => {
              setFlag(f);
              setDone(false);
            }}
            aria-pressed={flag === f}
          >
            {f}
          </button>
        ))}
      </div>
      <TermWin compact className="l6-cmdwin">
        <Cmd>sudo usermod {flag} web riya</Cmd>
      </TermWin>
      <div className="l6-trap-groups">
        <span className="small">groups riya →</span>
        <AnimatePresence mode="popLayout">
          {list.map((g) => (
            <motion.code
              key={g}
              layout
              className={g === "web" ? "is-new" : g === "sudo" ? "is-sudo" : ""}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0, y: 20 }}
            >
              {g}
            </motion.code>
          ))}
        </AnimatePresence>
      </div>
      <div className="l6-sym-btns">
        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={() => setDone(true)}
          disabled={done}
        >
          Run it
        </button>
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={() => setDone(false)}
        >
          ↺ Undo
        </button>
      </div>
      {done && (
        <motion.p
          className={`l6-del-msg ${flag === "-G" ? "is-bad" : ""}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          {flag === "-G"
            ? "Ouch: -G without -a replaced the whole list. riya lost sudo and design!"
            : "web was appended. riya kept sudo and design."}
        </motion.p>
      )}
    </div>
  );
}

const CHEAT = [
  {
    title: "Accounts",
    icon: "👤",
    rows: [
      [
        "sudo useradd -m -s /bin/bash riya",
        "Add a person, with a home folder and bash",
      ],
      ["sudo passwd riya", "Give them a password, so they can log in"],
      ["sudo userdel -r riya", "Remove them and their home folder"],
    ],
  },
  {
    title: "Groups",
    icon: "👥",
    rows: [
      ["sudo groupadd design", "Make a team"],
      [
        "sudo usermod -aG design riya",
        "Add riya to the team, keep her other groups",
      ],
    ],
  },
];

export default function Accounts() {
  return (
    <>
      <Section
        id="accounts"
        eyebrow="Part 12 · Accounts and groups"
        title="Add people, then put them in teams"
        intro="Five commands do the whole job. They all need sudo, because they change the system for everyone."
        tone="alt"
        steps={3}
      >
        <div className="l6-acc-cheat">
          {CHEAT.map((c) => (
            <div key={c.title} className="l6-acc-card">
              <h4>
                <span aria-hidden="true">{c.icon}</span> {c.title}
              </h4>
              <ul>
                {c.rows.map(([cmd, say]) => (
                  <li key={cmd}>
                    <code>{cmd}</code>
                    <span>{say}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <p className="l6-main">
          Run the five commands in order. After each one, the right side shows
          what changed on the system.
        </p>
        <Reveal>
          <AdminConsole />
        </Reveal>

        <Step n={1}>
          <h3 className="sub">1 · useradd: two options to remember</h3>
          <ul className="l6-umask-what l6-ex600">
            <li>
              <code>-m</code> makes the home folder. Without it, the person has
              nowhere to keep files.
            </li>
            <li>
              <code>-s /bin/bash</code> gives them the bash shell. Without it,
              they get a very basic one.
            </li>
            <li>
              <code>id riya</code> checks the result: her UID and groups.
            </li>
          </ul>
          <TermWin
            lines={[
              "$ sudo useradd -m -s /bin/bash riya",
              "$ id riya",
              "uid=1001(riya) gid=1001(riya) groups=1001(riya)",
            ]}
          />
          <Callout label="Good to know">
            <ul className="l6-umask-what">
              <li>
                Easier on Ubuntu: <code>sudo adduser riya</code> asks a few
                questions and does it all, password included.
              </li>
              <li>
                Change your own password: <code>passwd</code> (no sudo).
              </li>
              <li>
                Mac: these commands don’t exist on macOS. Use Ubuntu (WSL).
              </li>
            </ul>
          </Callout>
        </Step>

        <Step n={2}>
          <h3 className="sub">2 · A new group lives in /etc/group</h3>
          <TermWin
            lines={[
              "$ sudo groupadd design",
              "$ grep design /etc/group",
              "design:x:1004:",
            ]}
          />
          <ul className="l6-forms l6-acc-forms">
            {[
              ["design", "the group’s name"],
              ["x", "an old password field, not used"],
              ["1004", "the GID: the group’s ID number"],
              ["(empty)", "the members. Nobody yet!"],
            ].map(([o, t]) => (
              <li key={o}>
                <code>{o}</code>
                <span>{t}</span>
              </li>
            ))}
          </ul>
        </Step>

        <Step n={3}>
          <h3 className="sub">3 · Add people with -aG, never -G alone</h3>
          <ul className="l6-umask-what l6-ex600">
            <li>
              <code>-a</code> means append: add this group, keep the others.
            </li>
            <li>
              <code>-G</code> alone replaces the whole list. The person can lose
              sudo!
            </li>
          </ul>
          <GTrap />
          <Callout label="After joining a group">
            Log out and back in (on WSL: close and reopen Ubuntu) before the new
            group works for you.
          </Callout>
        </Step>
      </Section>

      <InTerminal part={7} />
    </>
  );
}
