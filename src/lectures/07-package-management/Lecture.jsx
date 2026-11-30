import './lecture.css'
import AptDpkg from './sections/AptDpkg'
import Cleanup from './sections/Cleanup'
import { BeforeYouType, FindInstall } from './sections/Commands'
import Deps from './sections/Deps'
import DevLife from './sections/DevLife'
import DpkgTools from './sections/DpkgTools'
import InTerminal from './sections/InTerminal'
import Intro from './sections/Intro'
import Manager from './sections/Manager'
import OtherWays from './sections/OtherWays'
import Package from './sections/Package'
import Practice from './sections/Practice'
import Repos from './sections/Repos'
import UpdateUpgrade from './sections/UpdateUpgrade'
import WebContext from './sections/WebContext'

// Order follows The Linux Command Line, ch. 14, and the deck: what a package is → how it works → the commands → dpkg → other formats → Linux on the web → final lab.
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
      <DpkgTools />
      <InTerminal part={5} />
      <OtherWays />
      <WebContext />
      <InTerminal part={6} />
      <Practice />
      <DevLife />
    </div>
  )
}
