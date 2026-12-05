import { useState } from 'react'

/* Light / dark switch for the top bar. index.html sets data-theme before the page paints (no flash);
   this button flips it and remembers the choice. */
export default function ThemeToggle() {
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme || 'light')
  const dark = theme === 'dark'
  const flip = () => {
    const next = dark ? 'light' : 'dark'
    document.documentElement.dataset.theme = next
    try {
      localStorage.setItem('theme', next)
    } catch {
      /* private mode: the choice just isn't saved */
    }
    setTheme(next)
  }
  return (
    <button type="button" className="theme-toggle" onClick={flip} aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}>
      <span aria-hidden="true">{dark ? '☀️' : '🌙'}</span>
      <b>{dark ? 'Light' : 'Dark'}</b>
    </button>
  )
}
