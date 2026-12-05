import { AnimatePresence, motion } from 'framer-motion'
import { useState } from 'react'
import { Reveal, Section, Step } from '../../../design-system'

// The same packages and versions as the terminals on this page.
const PKGS = [
  ['curl', '8.5.0-2ubuntu10.1', '8.5.0-2ubuntu10.6'],
  ['openssl', '3.0.13-0ubuntu3.1', '3.0.13-0ubuntu3.5'],
  ['libssl3t64', '3.0.13-0ubuntu3.1', '3.0.13-0ubuntu3.5'],
  ['python3', '3.12.3-0ubuntu2', '3.12.3-0ubuntu2'],
]

const start = () => ({ list: PKGS.map((p) => p[1]), inst: PKGS.map((p) => p[1]), msg: 'Your computer’s list was downloaded weeks ago. The repository has moved on. Try the two commands in any order.', bad: false })

function UpdateLab() {
  const [s, setS] = useState(start)
  const update = () =>
    setS((x) => {
      const list = PKGS.map((p) => p[2])
      const n = list.filter((v, k) => v !== x.inst[k]).length
      return { ...x, list, msg: `apt update downloaded the new list. Nothing was installed, but now apt knows: ${n} package${n === 1 ? '' : 's'} can be upgraded.`, bad: false }
    })
  const upgrade = () =>
    setS((x) => {
      const n = x.list.filter((v, k) => v !== x.inst[k]).length
      if (!n)
        return {
          ...x,
          msg:
            x.list[0] === PKGS[0][1]
              ? '0 upgraded. Your old list says everything is up to date, so apt upgrade does nothing. Run apt update first!'
              : '0 upgraded: you already have everything on your list.',
          bad: x.list[0] === PKGS[0][1],
        }
      return { ...x, inst: [...x.list], msg: `apt upgrade installed ${n} newer version${n === 1 ? '' : 's'}. Your computer now matches the repository.`, bad: false }
    })

  return (
    <div className="l7-uu">
      <div className="table-wrap l7-table">
        <table className="compare l7-uu-table">
          <thead>
            <tr>
              <th scope="col">Package</th>
              <th scope="col">☁️ Repository has</th>
              <th scope="col">📋 Your list says</th>
              <th scope="col">💻 Installed</th>
            </tr>
          </thead>
          <tbody>
            {PKGS.map((p, k) => (
              <tr key={p[0]}>
                <th scope="row">
                  <code>{p[0]}</code>
                </th>
                <td>{p[2]}</td>
                <td>
                  <motion.span key={s.list[k]} className={s.list[k] !== p[1] ? 'l7-new' : ''} initial={{ scale: 1.3 }} animate={{ scale: 1 }}>
                    {s.list[k]}
                  </motion.span>
                </td>
                <td>
                  <motion.span key={s.inst[k]} className={s.inst[k] === p[2] ? 'l7-uptodate' : 'l7-old'} initial={{ scale: 1.3 }} animate={{ scale: 1 }}>
                    {s.inst[k]} {s.inst[k] === p[2] ? '✓' : '⌛'}
                  </motion.span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="l7-uu-btns">
        <button type="button" className="l7-cmdbtn" onClick={update}>
          sudo apt update <small>refresh the list</small>
        </button>
        <button type="button" className="l7-cmdbtn" onClick={upgrade}>
          sudo apt upgrade <small>install newer versions</small>
        </button>
        <button type="button" className="l7-link-btn" onClick={() => setS(start())}>
          ↺ Reset
        </button>
      </div>
      <AnimatePresence mode="wait">
        <motion.p key={s.msg} className={`l7-msg ${s.bad ? 'is-bad' : ''}`} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} aria-live="polite">
          {s.msg}
        </motion.p>
      </AnimatePresence>
    </div>
  )
}


export default function UpdateUpgrade() {
  return (
    <Section
      id="update"
      eyebrow="Part 9 · Keep it up to date"
      title="update first, then upgrade"
      intro="Two commands that always go together."
      tone="alt"
      steps={2}
    >
      <ul className="l7-trio">
        <li>
          <code>sudo apt update</code>
          <span>Downloads the latest list of versions. Installs nothing. (Like getting today’s menu.)</span>
        </li>
        <li>
          <code>sudo apt upgrade</code>
          <span>Installs the newer versions from that list. (Like ordering from it.)</span>
        </li>
      </ul>
      <p className="l7-main">Try them in both orders: upgrade with an old list does nothing.</p>
      <Reveal>
        <UpdateLab />
      </Reveal>
      <Step n={1}>
        <h3 className="sub">The everyday habit</h3>
        <div className="l7-cmd l7-cmd-big">
          <span className="l7-p">~$</span> sudo apt update <b className="op">&amp;&amp;</b> sudo apt upgrade
        </div>
        <ul className="l7-points l7-mt">
          <li>
            <code>&amp;&amp;</code> means: if the first command worked, run the second.
          </li>
          <li>
            <strong>Why both?</strong> update gets the newest list. upgrade installs from that list. Without update first, upgrade sees nothing new.
          </li>
          <li>
            <strong>Why regularly?</strong> Most security fixes arrive this way. A server that’s never updated stays open to known attacks.
          </li>
        </ul>
      </Step>
      <Step n={2}>
        <h3 className="sub">Two more you’ll meet</h3>
        <ul className="l7-points">
          <li>
            <code>apt list --upgradable</code> shows what has a newer version waiting.
          </li>
          <li>
            <strong>Why?</strong> See what will change before you upgrade, which matters on a live server.
          </li>
          <li>
            <code>sudo apt full-upgrade</code> may add or remove packages to finish the job.
          </li>
          <li>
            <strong>Why?</strong> upgrade “keeps back” updates that need a new package, often the Linux kernel. full-upgrade installs them.
          </li>
        </ul>
      </Step>
    </Section>
  )
}
