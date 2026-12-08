/*
 * Suggestions for the HTML editor, like VS Code's:
 *   <di      → tags that start with “di” (Enter or Tab puts in <div></div> with the cursor inside)
 *   <a hr    → that tag's attributes (href="" with the cursor between the quotes)
 *   </       → the tag that is still open
 *   !        → on an empty line: the HTML boilerplate (VS Code's “!” + Tab)
 * suggest(textBeforeCaret) returns { from, items: [{ label, detail, text, caret }] } or null.
 * from = where the typed word starts (it gets replaced); caret = where the cursor goes inside `text`.
 */

const BOILER = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title></title>
</head>
<body>
</body>
</html>`

// [name, what it is, snippet after “<” (| marks the cursor; default: name>|</name>, or name>| for empty tags)]
const TAGS = [
  ['a', 'A link', 'a href="|"></a>'],
  ['article', 'A piece that makes sense on its own'],
  ['aside', 'Side content'],
  ['audio', 'A sound file', 'audio src="|" controls></audio>'],
  ['b', 'Bold text (looks only)'],
  ['blockquote', 'A long quotation'],
  ['body', 'Everything visitors see'],
  ['br', 'Line break (empty tag)'],
  ['button', 'A button'],
  ['caption', 'Title of a table'],
  ['code', 'A piece of code'],
  ['dd', 'Description in a description list'],
  ['div', 'A box that groups content (block)'],
  ['dl', 'Description list'],
  ['dt', 'Term in a description list'],
  ['em', 'Stressed text (italic)'],
  ['figcaption', 'Caption of a figure'],
  ['figure', 'A picture with a caption'],
  ['footer', 'Bottom of a page or section'],
  ['form', 'A form', 'form action="|"></form>'],
  ['h1', 'Heading level 1 (main heading)'],
  ['h2', 'Heading level 2'],
  ['h3', 'Heading level 3'],
  ['h4', 'Heading level 4'],
  ['h5', 'Heading level 5'],
  ['h6', 'Heading level 6'],
  ['head', 'Information about the page'],
  ['header', 'Top of a page or section'],
  ['hr', 'Horizontal line (empty tag)'],
  ['html', 'The root of the page', 'html lang="en">|</html>'],
  ['i', 'Italic text (looks only)'],
  ['iframe', 'Another page inside this one', 'iframe src="|" title=""></iframe>'],
  ['img', 'An image (empty tag)', 'img src="|" alt="">'],
  ['input', 'A box to type in (empty tag)', 'input type="|">'],
  ['label', 'Label for a form field', 'label for="|"></label>'],
  ['li', 'A list item'],
  ['link', 'Link a CSS file (empty tag)', 'link rel="stylesheet" href="|">'],
  ['main', 'The main content of the page'],
  ['meta', 'Data about the page (empty tag)', 'meta charset="UTF-8">|'],
  ['nav', 'Navigation links'],
  ['ol', 'Numbered list'],
  ['option', 'A choice in a select'],
  ['p', 'Paragraph'],
  ['pre', 'Text that keeps its spaces'],
  ['script', 'JavaScript'],
  ['section', 'A section of the page'],
  ['select', 'A drop-down list'],
  ['small', 'Small print'],
  ['span', 'A piece of text (inline)'],
  ['strong', 'Important text (bold)'],
  ['style', 'CSS inside the page'],
  ['table', 'A table'],
  ['tbody', 'Body rows of a table'],
  ['td', 'A table cell'],
  ['textarea', 'A box for long text'],
  ['th', 'A table heading cell'],
  ['thead', 'Heading rows of a table'],
  ['title', 'Text on the browser tab'],
  ['tr', 'A table row'],
  ['ul', 'Bullet list'],
  ['video', 'A video', 'video src="|" controls></video>'],
]

const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr'])

const GLOBAL = [
  ['class', 'A name CSS can style'],
  ['id', 'A unique name for this element'],
  ['title', 'Tooltip on hover'],
  ['style', 'CSS for this element only'],
  ['lang', 'Language of the content'],
]

const ATTRS = {
  a: [['href', 'Where the link goes'], ['target', '_blank opens a new tab'], ['download', 'Download instead of open']],
  audio: [['src', 'Which sound file'], ['controls', 'Show play / pause']],
  button: [['type', 'button, submit or reset']],
  form: [['action', 'Where the form is sent'], ['method', 'get or post']],
  html: [['lang', 'Language of the page']],
  iframe: [['src', 'Which page to show'], ['width', 'Width'], ['height', 'Height']],
  img: [['src', 'Which image file'], ['alt', 'Describes the image'], ['width', 'Width in pixels'], ['height', 'Height in pixels']],
  input: [['type', 'text, email, password…'], ['name', 'Name sent with the form'], ['placeholder', 'Hint text'], ['value', 'Starting value'], ['required', 'Must be filled in']],
  label: [['for', 'id of the field it labels']],
  link: [['rel', 'stylesheet, icon…'], ['href', 'Which file']],
  meta: [['charset', 'Character set, UTF-8'], ['name', 'description, viewport…'], ['content', 'The value']],
  ol: [['start', 'First number'], ['type', '1, A, a, I or i']],
  script: [['src', 'Which JavaScript file']],
  td: [['colspan', 'Cells to span across'], ['rowspan', 'Rows to span down']],
  th: [['colspan', 'Cells to span across'], ['rowspan', 'Rows to span down']],
  textarea: [['name', 'Name sent with the form'], ['rows', 'Height in lines'], ['placeholder', 'Hint text']],
  video: [['src', 'Which video file'], ['controls', 'Show play / pause'], ['width', 'Width']],
}
const BARE = new Set(['controls', 'required', 'download'])

/** A snippet with | at the cursor → { text, caret }. */
function snip(s) {
  const at = s.indexOf('|')
  return { text: s.replace('|', ''), caret: at }
}

/** The last tag opened before this point that isn't closed yet. */
function unclosed(text) {
  const open = []
  for (const m of text.replace(/<!--[\s\S]*?-->/g, '').matchAll(/<(\/?)([a-zA-Z][\w-]*)[^<>]*>/g)) {
    const name = m[2].toLowerCase()
    if (m[1]) {
      const i = open.lastIndexOf(name)
      if (i >= 0) open.length = i
    } else if (!VOID.has(name) && !m[0].endsWith('/>')) open.push(name)
  }
  return open.at(-1)
}

export function suggest(before) {
  if (/(^|\n)[ \t]*!$/.test(before)) {
    return { from: before.length - 1, items: [{ label: '!', detail: 'HTML boilerplate: a full empty page', text: BOILER, caret: BOILER.indexOf('</title>') }] }
  }

  const close = before.match(/<\/([a-zA-Z][\w-]*)?$/)
  if (close) {
    const name = unclosed(before.slice(0, close.index))
    if (!name || !name.startsWith((close[1] ?? '').toLowerCase())) return null
    return { from: close.index + 2, items: [{ label: `/${name}`, detail: 'Close the open tag', text: `${name}>`, caret: name.length + 1 }] }
  }

  const tag = before.match(/<([a-zA-Z][\w-]*)?$/)
  if (tag) {
    const p = (tag[1] ?? '').toLowerCase()
    const items = TAGS.filter(([n]) => n.startsWith(p)).map(([n, detail, s]) => ({
      label: n,
      detail,
      ...snip(s ?? (VOID.has(n) ? `${n}>|` : `${n}>|</${n}>`)),
    }))
    return items.length ? { from: tag.index + 1, items } : null
  }

  // Inside an opening tag, after a space, and not inside a "value"
  const attr = before.match(/<([a-zA-Z][\w-]*)(\s[^<>]*)?\s([a-zA-Z-]*)$/)
  if (attr && ((attr[2] ?? '').match(/"/g) ?? []).length % 2 === 0) {
    const name = attr[1].toLowerCase()
    const p = attr[3].toLowerCase()
    const used = new Set([...(attr[2] ?? '').matchAll(/([a-zA-Z-]+)\s*=?/g)].map((m) => m[1].toLowerCase()))
    const items = [...(ATTRS[name] ?? []), ...GLOBAL]
      .filter(([n], k, all) => n.startsWith(p) && !used.has(n) && all.findIndex(([x]) => x === n) === k)
      .map(([n, detail]) => (BARE.has(n) ? { label: n, detail, text: n, caret: n.length } : { label: n, detail, text: `${n}=""`, caret: n.length + 2 }))
    return items.length ? { from: before.length - attr[3].length, items } : null
  }
  return null
}

// Self-check (runs once in development): the cases students hit most.
if (import.meta.env?.DEV) {
  const t = (b) => suggest(b)?.items.map((i) => i.label).join(',') ?? 'none'
  console.assert(t('<di') === 'div', 'tag prefix')
  console.assert(t('<a hr') === 'href', 'attribute prefix')
  console.assert(t('<a href="x" ') .startsWith('target'), 'used attribute left out')
  console.assert(t('<a href="ht') === 'none', 'inside a value')
  console.assert(t('<p><strong>Hi</') === '/strong', 'close the open tag')
  console.assert(t('<p>Hi</p>\n!') === '!', 'boilerplate')
  console.assert(t('<p>Hi</p>') === 'none', 'nothing after a closed tag')
}
