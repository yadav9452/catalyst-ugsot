/* Lecture details used by the shared LectureLayout (hero, chapters, wrap-up, quiz). */
import HeroHtml from './sections/HeroHtml'

export const hero = {
  title: 'HTML Basics: the skeleton of every',
  accent: 'web page',
  subtitle: 'Every website starts as an HTML file. Learn what HTML is, write your first page, and see how the browser turns tags into what you see.',
  visual: HeroHtml,
}

export const goals = [
  ['What HTML is', 'What HTML does, and what it leaves to CSS and JavaScript'],
  ['How the browser reads it', 'How the browser turns your HTML text into a DOM tree, and how to see it with Inspect'],
  ['A page’s skeleton', 'Write a full page: DOCTYPE, html, head, meta charset, title and body'],
  ['Tags and elements', 'Paired and empty tags, attributes, nesting, block vs inline, and comments'],
]

// Top-bar links. Each id must match a <Section id="..."> in the lecture.
export const chapters = [
  { id: 'warmup', label: 'Warm-up' },
  { id: 'what', label: 'What is HTML?' },
  { id: 'not', label: 'What it isn’t' },
  { id: 'parse', label: 'Browser & DOM' },
  { id: 'first', label: 'First page' },
  { id: 'structure', label: 'Structure' },
  { id: 'elements', label: 'Elements' },
  { id: 'attributes', label: 'Attributes' },
  { id: 'nesting', label: 'Nesting' },
  { id: 'block-inline', label: 'Block & inline' },
  { id: 'comments', label: 'Comments' },
  { id: 'dev', label: 'Real bugs' },
]

export const why = [
  ['🏗️', 'Every website and web app, including every React app, starts as an HTML file'],
  ['♿', 'Good HTML (alt text, lang, real headings) lets screen readers explain your page to blind users'],
  ['🔍', 'Search engines read your HTML to understand what your page is about'],
  ['🎨', 'CSS and JavaScript both work on the DOM the browser builds from your HTML'],
]

export const recap = [
  'HTML describes what content is. CSS styles it and JavaScript makes it react.',
  'The browser reads your HTML text and builds a DOM tree. Inspect shows that tree.',
  'Every page has the same skeleton: DOCTYPE, html, head and body. <title> names the tab; <meta charset="UTF-8"> keeps text readable.',
  'An element is an opening tag, content and a closing tag. Empty tags like <img> have no closing tag.',
  'Attributes go in the opening tag as name="value", like src and alt.',
  'Close nested tags in reverse order: the tag opened last closes first.',
  'Block elements start a new line; inline elements stay in the line.',
  '<!-- comments --> are hidden on the page but visible in View source.',
]

export const quiz = [
  {
    q: 'You want the price on a shop page to be shown in red. Which language does that?',
    options: ['HTML', 'CSS', 'JavaScript', 'None: HTML does it automatically'],
    a: 1,
    why: 'Colour is about looks, and looks are CSS’s job. HTML only says what the content is.',
  },
  {
    q: 'You open Inspect on a page. What are you looking at?',
    options: ['Your HTML file, exactly as you typed it', 'The DOM: the tree the browser built from your HTML', 'The CSS file', 'A copy of the server'],
    a: 1,
    why: 'The browser reads your file and builds a tree of nodes, the DOM. Inspect shows that tree; View source shows the file you wrote.',
  },
  {
    q: 'Your page shows “cafÃ©” instead of “café”. What is most likely missing?',
    options: ['<!DOCTYPE html>', '<meta charset="UTF-8">', '<html lang="en">', '<title>'],
    a: 1,
    why: 'Without the UTF-8 charset, the browser can read the letters the wrong way and show gibberish.',
  },
  {
    q: 'Which of these is an empty (void) tag with no closing tag?',
    options: ['<p>', '<title>', '<br>', '<a>'],
    a: 2,
    why: '<br> is a line break with nothing to wrap, so it has no </br>. The others all wrap content.',
  },
  {
    q: 'Which line is written correctly?',
    options: ['<img src=cat.jpg alt=A cat>', '<img src="cat.jpg" alt="A cat">', '<img src="cat.jpg"></img alt="A cat">', '<img "cat.jpg" "A cat">'],
    a: 1,
    why: 'Attributes go inside the opening tag as name="value", separated by spaces. Without quotes, the browser cuts the value at the first space, so alt would be just “A”.',
  },
  {
    q: 'Which is correctly nested?',
    options: ['<p><em>Hi</p></em>', '<p><em>Hi</em></p>', '<em><p>Hi</em></p>', '<p>Hi<em></p></em>'],
    a: 1,
    why: 'The tag opened last closes first: <em> opened after <p>, so </em> comes before </p>.',
  },
  {
    q: 'You add a <span> and then a <p> to a page. What happens?',
    options: ['Both sit on one line', 'The <span> stays inline; the <p> starts a new line', 'The <span> starts a new line; the <p> stays inline', 'Both start new lines'],
    a: 1,
    why: '<span> is inline (stays in the line); <p> is block (new line, full width).',
  },
  {
    q: 'A teammate wrote <!-- admin password: 1234 --> in the HTML. Why is that a problem?',
    options: ['Comments break the page', 'Anyone can read comments with View source', 'The browser shows comments in red', 'It isn’t a problem: comments are secret'],
    a: 1,
    why: 'Comments aren’t shown on the page, but they’re still in the file the browser downloads. Anyone can read them.',
  },
]

export const nextTeaser = 'Structuring content: headings, paragraphs, lists, links and images.'
