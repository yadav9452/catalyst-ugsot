import './lecture.css'
import { BlockInlinePart, Parse } from './sections/Browser'
import Comments from './sections/Comments'
import DevLife from './sections/DevLife'
import Elements from './sections/Elements'
import FirstPage from './sections/FirstPage'
import InEditor from './sections/InEditor'
import Intro from './sections/Intro'

// Order follows the sheet: what HTML is and is not → how browsers parse HTML → document anatomy
// (first page + structure) → elements, tags, attributes (+ nesting from the deck) → block vs inline → comments.
// Each topic ends with a red “Practice · Parts …” section (HTML editor with examples + 2 questions), as in the Linux lectures.
export default function Lecture() {
  return (
    <div className="l11">
      <Intro />
      <Parse />
      <FirstPage />
      <InEditor part={1} />
      <Elements />
      <InEditor part={2} />
      <BlockInlinePart />
      <Comments />
      <InEditor part={3} />
      <DevLife />
    </div>
  )
}
