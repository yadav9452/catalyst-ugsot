import './lecture.css'
import Basics from './sections/Basics'
import Commands from './sections/Commands'
import Create from './sections/Create'
import DevLife from './sections/DevLife'
import Editors from './sections/Editors'
import FileOps from './sections/FileOps'
import Fhs from './sections/Fhs'
import Folders from './sections/Folders'
import Hook from './sections/Hook'
import InTerminal from './sections/InTerminal'
import LookAround from './sections/LookAround'
import Names, { WildcardsPart } from './sections/Names'
import Navigate from './sections/Navigate'
import Operations from './sections/Operations'
import Paths, { ShortcutsPart } from './sections/Paths'
import Tree from './sections/Tree'

// Parts 5–11 follow the order of The Linux Command Line (William Shotts), chapters 2–4:
// move around → look around → names → create → edit → wildcards → copy/move/delete.
export default function Lecture() {
  // The l5 wrapper scopes this lecture's id-based styles so they can't reach other lectures' sections.
  return (
    <div className="l5">
      <Hook />
      <Basics />
      <Tree />
      <Fhs />
      <Paths />
      <Commands />
      <ShortcutsPart />
      <Operations />
      <Navigate />
      <InTerminal part={5} />
      <LookAround />
      <InTerminal part={6} />
      <Folders />
      <Create />
      <InTerminal part={7} />
      <Names />
      <InTerminal part={8} />
      <Editors />
      <InTerminal part={9} />
      <WildcardsPart />
      <InTerminal part={10} />
      <FileOps />
      <InTerminal part={11} />
      <DevLife />
    </div>
  )
}
