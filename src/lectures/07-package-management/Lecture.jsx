import './lecture.css'
import AptDpkg from './sections/AptDpkg'
import Cleanup from './sections/Cleanup'
import { BeforeYouType, FindInstall } from './sections/Commands'
import Deps from './sections/Deps'
import DevLife from './sections/DevLife'
import InTerminal from './sections/InTerminal'
import Intro from './sections/Intro'
import Manager from './sections/Manager'
import OtherWays from './sections/OtherWays'
import Package from './sections/Package'
import Repos from './sections/Repos'
import UpdateUpgrade from './sections/UpdateUpgrade'

// Order follows The Linux Command Line, ch. 14, and the deck: what a package is → how it works → the commands → other package managers.
export default function Lecture() {
  return (
    <div className="l7">
      <Intro />
      <Package />
      <Manager />
      <Repos />
      <Deps />
      <AptDpkg />
      <InTerminal part={1} />
      <BeforeYouType />
      <FindInstall />
      <InTerminal part={2} />
      <Cleanup />
      <InTerminal part={3} />
      <UpdateUpgrade />
      <InTerminal part={4} />
      <OtherWays />
      <DevLife />
    </div>
  )
}
