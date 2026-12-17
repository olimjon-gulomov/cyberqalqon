/**
 * Lesson markdown often opens with a heading that repeats the page title (the
 * title is already shown above the two panes). Drop that one heading, and only
 * when it really is the same text, so a genuine first section is never lost.
 */
// Punctuation and whitespace are ignored; letters of any alphabet are kept as they are.
const norm = (s: string) => s.toLowerCase().replace(/[\s.,:;!?'"`\u2018\u2019\u02bb\u02bc()\[\]\-\u2013\u2014/\\]+/g, ' ').trim();

export function stripLeadingTitle(markdown: string, title: string): string {
  const m = markdown.match(/^\s*#{1,3}[ \t]+(.+?)[ \t]*(?:\r?\n|$)/);
  if (!m || norm(m[1]) !== norm(title)) return markdown;
  return markdown.slice(m[0].length).replace(/^\s+/, '');
}

/** Separates the short intro from the in-depth part. A link definition, so any
 *  markdown renderer draws nothing for it. Written by backend/curriculum/index.js. */
export const DEEP_MARK = '[//]: # (deep)';

export interface LessonSection {
  title: string;
  body: string;
}

/** First heading of a markdown text, and the text without it. */
function takeHeading(md: string, fallback: string): LessonSection {
  const m = md.match(/^\s*##[ \t]+(.+?)[ \t]*(?:\r?\n|$)/);
  if (!m) return { title: fallback, body: md.trim() };
  return { title: m[1].replace(/[*`]/g, ''), body: md.slice(m[0].length).trim() };
}

/**
 * A lesson as steps: the intro, then one step per `##` heading of the in-depth
 * part. Headings inside code fences do not split.
 */
export function splitLesson(markdown: string, title: string): LessonSection[] {
  const [intro, deep = ''] = markdown.split(DEEP_MARK);
  const out = [takeHeading(stripLeadingTitle(intro, title), title)];
  let fenced = false;
  let current: string[] = [];
  const flush = () => {
    const text = current.join('\n').trim();
    if (text) out.push(takeHeading(text, title));
    current = [];
  };
  for (const line of deep.split('\n')) {
    if (line.startsWith('```')) fenced = !fenced;
    if (!fenced && line.startsWith('## ')) flush();
    current.push(line);
  }
  flush();
  return out;
}
