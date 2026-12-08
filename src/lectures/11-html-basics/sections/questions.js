/*
 * Questions for the red “Practice” sections (see InEditor.jsx), same pattern as the Linux lectures' questions.js.
 * Each group: id, title, examples: [[label, code, what it shows]…], tasks: two questions
 * { title, label, steps, see, initial, answer (the full code), hint: [[code, why]…], tests: [[label, (doc, src) => boolean]…] }.
 * How to write a question (user, 7 Dec 2026):
 *   label  one plain sentence that says what to do. No “Use case:” and no story in front of it.
 *   steps  one action each, in the order of the code, with the exact tag, attribute and text to type.
 *   see    what the preview should show when it’s right.
 *   tests  one per step, worded like the step. Every test must FAIL on the starting code, so 0 / N shows before any typing.
 * doc = the parsed page; src = the raw text. DOMParser always adds html/head/body, so tests that need a TYPED tag read src.
 */

const has = (re) => (_, src) => re.test(src)
const text = (el) => el?.textContent.trim() ?? ''

/** The boilerplate every question starts from, with `body` lines (if any) indented inside <body>. */
const page = (title, body = '') => `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>${title}</title>
</head>
<body>
${body
  .trim()
  .split('\n')
  .filter(Boolean)
  .map((l) => '  ' + l + '\n')
  .join('')}</body>
</html>
`

const HELLO = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>My First Page</title>
</head>
<body>
  <h1>Hello World</h1>
  <p>This is my first web page.</p>
</body>
</html>`

export const PARTS = {
  1: {
    id: 'try-page',
    title: 'Read and write a whole page',
    examples: [
      ['Hello World', HELLO, 'The full skeleton of a page'],
      ['Missing </p>', '<p>First paragraph\n<p>Second paragraph', 'The browser closes them for you'],
      ['No <title>', HELLO.replace('  <title>My First Page</title>\n', ''), 'Look at the tab: it shows the file name'],
      [
        'A longer page',
        HELLO.replace('  <p>This is my first web page.</p>', '  <p>I’m learning HTML.</p>\n  <p>Next I’ll learn CSS.</p>\n  <p>Then JavaScript.</p>'),
        'More paragraphs inside <body>',
      ],
    ],
    tasks: [
      {
        title: 'Fill in your first page',
        label: 'The skeleton below is empty. Give the page a title, a heading and a paragraph.',
        steps: [
          'Inside <title>, type My Portfolio.',
          'Inside <body>, add an <h1> with your name, for example <h1>Riya Sharma</h1>.',
          'Under the heading, add a <p> with one sentence about you.',
        ],
        see: 'The tab says My Portfolio. The page shows your name in big bold letters, with your sentence under it.',
        initial: page(''),
        answer: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>My Portfolio</title>
</head>
<body>
  <h1>Riya Sharma</h1>
  <p>I’m learning full stack development.</p>
</body>
</html>
`,
        hint: [
          ['<title>My Portfolio</title>', '<title> is in <head>, so it shows on the tab, not on the page.'],
          ['<h1>Riya Sharma</h1>', 'Everything visitors see goes in <body>. <h1> is the main heading.'],
          ['<p>I’m learning full stack development.</p>', 'A paragraph under the heading.'],
        ],
        tests: [
          ['The <title> says My Portfolio', (doc) => /^my portfolio$/i.test(text(doc.querySelector('head title')))],
          ['An <h1> with your name inside <body>', (doc) => !!text(doc.body.querySelector('h1'))],
          ['A <p> with a sentence under the heading', (doc) => !!text(doc.body.querySelector('h1 ~ p'))],
        ],
      },
      {
        title: 'Fix the bakery’s head',
        label: 'This page is missing three things. Add them so the page is complete.',
        steps: ['Change <html> to <html lang="en">.', 'Inside <head>, add <meta charset="UTF-8">.', 'Under it, add <title>Riya’s Bakery</title>.'],
        see: 'The tab changes from index.html to Riya’s Bakery. The page itself looks the same.',
        initial: `<!DOCTYPE html>
<html>
<head>
</head>
<body>
  <h1>Riya’s Bakery</h1>
  <p>Fresh cakes every morning.</p>
</body>
</html>
`,
        answer: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Riya’s Bakery</title>
</head>
<body>
  <h1>Riya’s Bakery</h1>
  <p>Fresh cakes every morning.</p>
</body>
</html>
`,
        hint: [
          ['<html lang="en">', 'lang goes on the opening html tag as name="value".'],
          ['  <meta charset="UTF-8">', 'The first thing inside <head>, so every letter after it is read correctly.'],
          ['  <title>Riya’s Bakery</title>', 'Also inside <head>. Watch the tab change.'],
        ],
        tests: [
          ['<html lang="en">', has(/<html[^>]*\slang=["']en["']/i)],
          ['<meta charset="UTF-8"> is inside <head>', has(/<head>[\s\S]*<meta\s+charset=["']?utf-8["']?\s*\/?>[\s\S]*<\/head>/i)],
          ['The <title> says Riya’s Bakery', (doc) => /riya.s bakery/i.test(text(doc.querySelector('head title')))],
        ],
      },
    ],
  },
  2: {
    id: 'try-elements',
    title: 'Tags, attributes and nesting',
    examples: [
      ['<p>…</p>', '<p>A paragraph wraps text.</p>\n<p>Each one is a separate block.</p>', 'Paired tags wrap content'],
      ['<br> and <hr>', '<p>Line one<br>Line two</p>\n<hr>\n<p>Below the line</p>', 'Empty tags: nothing inside'],
      ['<a href>', '<p><a href="https://example.com">Visit example.com</a></p>\n<p><a>No href: not a link</a></p>', 'A link needs href'],
      ['<img src alt>', '<img src="cat.jpg" alt="A sleeping cat">\n<p>No file called cat.jpg here, so the alt text shows.</p>', 'alt shows when the picture fails'],
      ['Nesting', '<p>Read <strong>this <em>now</em></strong>.</p>', 'Close in reverse order'],
    ],
    tasks: [
      {
        title: 'Complete a profile card',
        label: 'Add a photo, a bold word and a link to this profile card.',
        steps: [
          'Under the <h1>, add an image: <img src="me.jpg" alt="Photo of Riya">.',
          'In the paragraph, wrap the word developer in <strong> and </strong>.',
          'Under the paragraph, add a link to https://github.com with the text My GitHub.',
        ],
        see: 'The words “Photo of Riya” where the picture would be (there’s no me.jpg file here), a bold “developer”, and a blue My GitHub link.',
        initial: page('', '<h1>Riya Sharma</h1>\n<p>Future full stack developer.</p>'),
        answer: page('', `<h1>Riya Sharma</h1>
<img src="me.jpg" alt="Photo of Riya">
<p>Future full stack <strong>developer</strong>.</p>
<a href="https://github.com">My GitHub</a>`),
        hint: [
          ['<img src="me.jpg" alt="Photo of Riya">', '<img> is an empty tag: src (which file) and alt (what it shows) go inside it.'],
          ['<p>Future full stack <strong>developer</strong>.</p>', '<strong> sits inside <p>, so </strong> closes first.'],
          ['<a href="https://github.com">My GitHub</a>', 'href says where the link goes; the words between the tags are what you click.'],
        ],
        tests: [
          ['An <img> with src="me.jpg"', (doc) => doc.querySelector('img')?.getAttribute('src') === 'me.jpg'],
          ['The image has alt text', (doc) => !!doc.querySelector('img')?.getAttribute('alt')?.trim()],
          ['developer is inside <strong>, inside the <p>', (doc) => [...doc.querySelectorAll('p strong')].some((s) => /developer/i.test(s.textContent))],
          ['A link to https://github.com that says My GitHub', (doc) => [...doc.querySelectorAll('a')].some((a) => /^https:\/\/github\.com\/?/.test(a.getAttribute('href') ?? '') && /my github/i.test(a.textContent))],
        ],
      },
      {
        title: 'Fix the sale banner',
        label: 'This banner has three mistakes, one on each line inside <body>. Fix all three.',
        steps: [
          'Line with Big sale: the closing tags cross. Close </strong> before </p>.',
          'Line with Shop now: the link goes nowhere. Add href="/shop" to the <a> tag.',
          'Line with <img>: put quotes around sale.jpg and add alt="Shoes at 50% off".',
        ],
        see: 'A bold “Big sale”, a blue underlined Shop now link, and the words “Shoes at 50% off” where the picture would be.',
        initial: page('', '<p><strong>Big sale</p></strong>\n<a>Shop now</a>\n<img src=sale.jpg>'),
        answer: page('', `<p><strong>Big sale</strong></p>
<a href="/shop">Shop now</a>
<img src="sale.jpg" alt="Shoes at 50% off">`),
        hint: [
          ['<p><strong>Big sale</strong></p>', '<strong> opened last, so it closes first.'],
          ['<a href="/shop">Shop now</a>', 'Without href, the browser shows plain text, not a link.'],
          ['<img src="sale.jpg" alt="Shoes at 50% off">', 'Attribute values go in quotes; alt describes the picture.'],
        ],
        tests: [
          ['</strong> closes before </p>', has(/<p>\s*<strong>[^<]*<\/strong>\s*<\/p>/i)],
          ['The link has href="/shop"', (doc) => doc.querySelector('a')?.getAttribute('href') === '/shop'],
          ['sale.jpg is in quotes', has(/<img[^>]*src=["']sale\.jpg["']/i)],
          ['The image has alt text', (doc) => !!doc.querySelector('img')?.getAttribute('alt')?.trim()],
        ],
      },
    ],
  },
  3: {
    id: 'try-browser',
    title: 'Boxes and comments',
    examples: [
      ['Block elements', '<h2>A heading</h2>\n<p>A paragraph</p>\n<div>A div</div>', 'Each starts on a new line'],
      ['Inline elements', '<span>a span</span>\n<a href="#">a link</a>\n<strong>bold words</strong>', 'All stay on one line'],
      ['A comment', '<!-- This note is hidden -->\n<p>Only this shows.</p>', 'Comments never show on the page'],
      ['Comment out code', '<h1>Shop</h1>\n<!-- <p>Old offer</p> -->\n<p>New offer</p>', 'Hide code without deleting it'],
    ],
    tasks: [
      {
        title: 'Clean up the bakery page',
        label: 'Fix one mistake on this page, hide the sale, and add a label for the contact line.',
        steps: [
          'Line with Welcome: the closing tags cross. Close </em> before </p>.',
          'The sale is over. Put <!-- before the Sale paragraph and --> after it, so it stays in the file but leaves the page.',
          'On a new line just above the Call us paragraph, add the comment <!-- Contact -->.',
        ],
        see: 'Only the heading, an italic Welcome and the phone number. The sale line is gone from the page.',
        initial: page('', '<h1>Riya’s Bakery</h1>\n<p><em>Welcome</p></em>\n<p>Sale: 20% off all cakes!</p>\n<p>Call us: 98765 43210</p>'),
        answer: page('', `<h1>Riya’s Bakery</h1>
<p><em>Welcome</em></p>
<!-- <p>Sale: 20% off all cakes!</p> -->
<!-- Contact -->
<p>Call us: 98765 43210</p>`),
        hint: [
          ['<p><em>Welcome</em></p>', '<em> opened last, so it closes first.'],
          ['<!-- <p>Sale: 20% off all cakes!</p> -->', 'The whole line sits inside <!-- and -->, so the browser skips it.'],
          ['<!-- Contact -->\n<p>Call us: 98765 43210</p>', 'A comment on its own line labels the code under it for your team.'],
        ],
        tests: [
          ['</em> closes before </p>', has(/<p>\s*<em>[^<]*<\/em>\s*<\/p>/i)],
          ['The Sale paragraph is inside a comment (not on the page)', (doc, src) => /<!--[\s\S]*sale[\s\S]*-->/i.test(src) && ![...doc.querySelectorAll('p')].some((p) => /sale/i.test(p.textContent))],
          ['<!-- Contact --> sits just above the Call us paragraph', has(/<!--\s*contact\s*-->\s*<p>\s*call us/i)],
        ],
      },
      {
        title: 'Build a café menu',
        label: 'Inside <body>, build a one-item menu: a note for your team, a heading and one line.',
        steps: [
          'As the first line inside <body>, add the comment <!-- Prices change in May -->.',
          'Under it, add a heading: <h2>Menu</h2>.',
          'Under the heading, add one <p> that holds three things: <strong>Coffee</strong>, the price ₹120, and a link <a href="#order">Order</a>.',
        ],
        see: 'A Menu heading, then one line with a bold Coffee, ₹120 and a blue Order link side by side. The comment doesn’t show.',
        initial: page(''),
        answer: page('', `<!-- Prices change in May -->
<h2>Menu</h2>
<p><strong>Coffee</strong> ₹120 · <a href="#order">Order</a></p>`),
        hint: [
          ['<!-- Prices change in May -->', 'A note for your team. It won’t show on the page.'],
          ['<h2>Menu</h2>', 'A block element: it gets its own line.'],
          ['<p><strong>Coffee</strong> ₹120 · <a href="#order">Order</a></p>', '<strong> and <a> are inline, so they stay on one line inside the block <p>.'],
        ],
        tests: [
          ['The comment <!-- Prices change in May -->', has(/<!--\s*prices change in may\s*-->/i)],
          ['An <h2> that says Menu', (doc) => /^menu$/i.test(text(doc.querySelector('h2')))],
          ['One <p> holds <strong>Coffee</strong>, ₹120 and a link to #order', (doc) => [...doc.querySelectorAll('p')].some((p) => /coffee/i.test(text(p.querySelector('strong'))) && /₹\s?120/.test(p.textContent) && p.querySelector('a[href="#order"]'))],
        ],
      },
    ],
  },
}
