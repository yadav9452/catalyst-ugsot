/** Turns HTML source into coloured spans (classes hl-*, styled in src/index.css). Used by HtmlCode and HtmlEditor. */
const TOKEN = /(<!--[\s\S]*?(?:-->|$))|(<!DOCTYPE[^>]*>?)|(<\/?)([a-zA-Z][\w-]*)([^<>]*?)(\/?>|$)|([^<]+|<)/gi
const ATTR = /(\s+)([^\s=/>]+)(?:(\s*=\s*)("[^"]*"?|'[^']*'?|[^\s>]+))?/g

function attrs(src, key) {
  const out = []
  let m
  let last = 0
  ATTR.lastIndex = 0
  while ((m = ATTR.exec(src))) {
    if (m.index > last) out.push(src.slice(last, m.index))
    out.push(m[1], <span key={`${key}n${m.index}`} className="hl-attr">{m[2]}</span>)
    if (m[3]) out.push(<span key={`${key}e${m.index}`} className="hl-punct">{m[3]}</span>, <span key={`${key}v${m.index}`} className="hl-val">{m[4]}</span>)
    last = ATTR.lastIndex
  }
  if (last < src.length) out.push(src.slice(last))
  return out
}

export function highlight(code) {
  const out = []
  let m
  TOKEN.lastIndex = 0
  while ((m = TOKEN.exec(code)) && m[0] !== '') {
    const k = m.index
    if (m[1]) out.push(<span key={k} className="hl-comment">{m[1]}</span>)
    else if (m[2]) out.push(<span key={k} className="hl-doctype">{m[2]}</span>)
    else if (m[4])
      out.push(
        <span key={k} className="hl-tag">
          <span className="hl-punct">{m[3]}</span>
          <span className="hl-name">{m[4]}</span>
          {attrs(m[5], k)}
          <span className="hl-punct">{m[6]}</span>
        </span>,
      )
    else out.push(m[7])
  }
  return out
}
