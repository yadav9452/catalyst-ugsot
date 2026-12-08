import { HtmlCode } from '../../../design-system'

/** A real mini page in a browser window: the browser renders the HTML, so what students see is truly that code. */
export default function Mini({ html, title = 'Preview', height = 200, url = 'index.html', scripts = false }) {
  const page = `<!DOCTYPE html><html><head><meta charset="UTF-8"><style>body{font-family:system-ui,sans-serif;margin:14px;color:#222}</style></head><body>${html}</body></html>`
  return (
    <div className="l11-win">
      <div className="l11-win-bar" aria-hidden="true">
        <span className="l11-win-dots">
          <i />
          <i />
          <i />
        </span>
        <span className="l11-win-url">🔒 {url}</span>
      </div>
      <iframe className="l11-mini" title={title} srcDoc={page} sandbox={scripts ? 'allow-scripts' : ''} style={{ height }} />
    </div>
  )
}

/** A dark code panel with HTML colours. label: small caption on top (e.g. the file name). */
export function Src({ code, label = 'index.html', sm = false, className = '' }) {
  return (
    <figure className={`l11-src ${sm ? 'is-sm' : ''} ${className}`}>
      {label && (
        <figcaption>
          <span className="l11-src-dot" aria-hidden="true" /> {label}
        </figcaption>
      )}
      <pre className="l11-code">
        <HtmlCode code={code} />
      </pre>
    </figure>
  )
}
