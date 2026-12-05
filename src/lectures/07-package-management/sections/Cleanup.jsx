import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { Reveal, Section, Step } from "../../../design-system";
import { SimPair } from "./TermWin";

const blocks = [
  ["bin", "⚙️", "nginx program", "/usr/sbin/nginx"],
  ["conf", "🛠", "Your settings", "/etc/nginx/nginx.conf"],
  ["dep", "🧩", "Dependency", "nginx-common"],
];

const full = { bin: true, conf: true, dep: true };

function CleanLab() {
  const [has, setHas] = useState(full);
  const [msg, setMsg] = useState(
    "nginx is installed. Try each command and watch what disappears.",
  );

  // Every button works in every state, and says what real apt would say.
  function act(cmd) {
    const { bin, conf, dep } = has;
    const depHint = dep
      ? " nginx-common is now unused: autoremove clears it."
      : "";
    if (cmd === "remove") {
      if (!bin)
        return setMsg(
          "Package ‘nginx’ is not installed, so not removed." +
            (conf ? " Its settings are still here: purge deletes them." : ""),
        );
      setHas({ ...has, bin: false });
      setMsg("remove took the program away but kept your settings." + depHint);
    } else if (cmd === "purge") {
      if (!bin && !conf)
        return setMsg(
          "Package ‘nginx’ is not installed, so not removed. No settings left to delete either.",
        );
      setHas({ ...has, bin: false, conf: false });
      setMsg(
        (bin
          ? "purge removed the program AND deleted your settings."
          : "The program was already gone. purge deleted the settings remove had left behind.") +
          depHint,
      );
    } else if (cmd === "autoremove") {
      if (!dep) return setMsg("0 to remove: there are no unused dependencies.");
      if (bin)
        return setMsg(
          "0 to remove: nginx still needs nginx-common, so it stays.",
        );
      setHas({ ...has, dep: false });
      setMsg(
        "autoremove deleted nginx-common: nothing needed it any more." +
          (conf ? " Your settings are still here: purge deletes them." : ""),
      );
    } else {
      if (bin && conf && dep)
        return setMsg("nginx is already installed. Nothing to do.");
      setHas(full);
      setMsg(
        conf && !bin
          ? "nginx is installed again, and it found your old settings."
          : "nginx is installed again, with fresh settings.",
      );
    }
  }

  return (
    <div className="l7-clean">
      <div className="l7-clean-disk" aria-label="What is on the disk">
        <AnimatePresence>
          {blocks.map(
            ([k, icon, name, path]) =>
              has[k] && (
                <motion.div
                  key={k}
                  className={`l7-clean-block ${k === "dep" && !has.bin ? "is-orphan" : ""}`}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.6, y: 20 }}
                  transition={{ duration: 0.4 }}
                >
                  <span aria-hidden="true">{icon}</span>
                  <strong>{name}</strong>
                  <code>{path}</code>
                  {k === "dep" && !has.bin && (
                    <small>orphan: nobody needs me</small>
                  )}
                </motion.div>
              ),
          )}
        </AnimatePresence>
        {!has.bin && !has.conf && !has.dep && (
          <p className="l7-clean-empty">
            🧼 Spotless. Not a trace of nginx left.
          </p>
        )}
      </div>
      <div className="l7-clean-side">
        {[
          ["remove", "sudo apt remove nginx"],
          ["purge", "sudo apt purge nginx"],
          ["autoremove", "sudo apt autoremove"],
        ].map(([k, c]) => (
          <button
            key={k}
            type="button"
            className="l7-cmdbtn"
            onClick={() => act(k)}
          >
            {c}
          </button>
        ))}
        <button
          type="button"
          className="l7-link-btn"
          onClick={() => act("install")}
        >
          ↺ Reinstall nginx
        </button>
        <p className="l7-msg" aria-live="polite">
          {msg}
        </p>
      </div>
    </div>
  );
}

const WITH_GIT = ["sudo apt update", "sudo apt install git"];
const REMOVE = ["sudo apt remove git"];
const AUTO = ["sudo apt autoremove"];
const AFTER_REMOVE = [
  "sudo apt update",
  "sudo apt install git",
  "sudo apt remove git",
];

export default function Cleanup() {
  return (
    <Section
      id="cleanup"
      eyebrow="Part 8 · Remove software"
      title="remove, purge or autoremove?"
      intro="Three commands. Each one removes a bit more."
      steps={1}
    >
      <ul className="l7-trio">
        <li>
          <code>sudo apt remove nginx</code>
          <ul className="l7-points">
            <li>Deletes the program, keeps its settings.</li>
            <li>Reinstall later and your old settings come back.</li>
          </ul>
        </li>
        <li>
          <code>sudo apt purge nginx</code>
          <ul className="l7-points">
            <li>Deletes the program and its settings.</li>
            <li>Reinstall later and you start fresh.</li>
          </ul>
        </li>
        <li>
          <code>sudo apt autoremove</code>
          <ul className="l7-points">
            <li>Deletes dependencies nothing needs any more.</li>
            <li>Run it after remove or purge to free space.</li>
          </ul>
        </li>
      </ul>
      <p className="l7-main">Try them on nginx and watch what disappears.</p>
      <Reveal>
        <CleanLab />
      </Reveal>
      <Step n={1}>
        <SimPair
          main="In a real terminal: remove leaves the dependencies behind…"
          prep={WITH_GIT}
          cmds={REMOVE}
          short
        >
          git is gone, but git-man and liberror-perl stay. apt says they’re “no
          longer required”.
        </SimPair>
        <SimPair
          main="…and autoremove clears them."
          prep={AFTER_REMOVE}
          cmds={AUTO}
          short
        >
          It removes every package installed only as a dependency that nothing
          needs now.
        </SimPair>
      </Step>
    </Section>
  );
}
