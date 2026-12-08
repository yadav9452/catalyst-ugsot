/**
 * Colours HTML source like a code editor: tags, attribute names, values, comments and the DOCTYPE.
 * <HtmlCode code="<p>Hi</p>" /> renders spans only (put it inside a <pre> or <code>).
 * Text that isn't valid HTML (half-typed tags, a lone "<") still shows as plain text.
 */
import { highlight } from './highlightHtml'

export default function HtmlCode({ code }) {
  return <>{highlight(code)}</>
}
