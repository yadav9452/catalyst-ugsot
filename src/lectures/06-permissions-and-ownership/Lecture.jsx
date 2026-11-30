import './lecture.css'
import Accounts from './sections/Accounts'
import Chmod from './sections/Chmod'
import DevLife from './sections/DevLife'
import InTerminal from './sections/InTerminal'
import Intro from './sections/Intro'
import Ownership from './sections/Ownership'
import Practice from './sections/Practice'
import Reading from './sections/Reading'
import Rwx from './sections/Rwx'
import Special from './sections/Special'
import Su from './sections/Su'
import Umask from './sections/Umask'
import Users, { SudoPart } from './sections/Users'

// Order by how the ideas build on each other (like The Linux Command Line, ch. 9):
// who you are → reading permissions → changing them → defaults → admin power → managing users, groups, owners → special bits → lab.
export default function Lecture() {
  return (
    <div className="l6">
      <Intro />
      <Users />
      <InTerminal part={1} />
      <Rwx />
      <Reading />
      <InTerminal part={2} />
      <Chmod />
      <Umask />
      <InTerminal part={5} />
      <SudoPart />
      <Su />
      <InTerminal part={6} />
      <Accounts />
      <Ownership />
      <InTerminal part={9} />
      <Special />
      <InTerminal part={10} />
      <Practice />
      <DevLife />
    </div>
  )
}
