// Turns long lesson strings into short, readable pieces. Pure functions, no React.

const SPLIT_ABOVE = 320;
const PARAGRAPH_TARGET = 240;
const LEAD_MAX = 90;

// A space after . ! or ? when the next sentence starts with a capital, "(" or a Malayalam letter.
const SENTENCE_BREAK = /(?<=[.!?][)"']?)\s+(?=[A-Z("']|\p{Script=Malayalam})/u;
const ENDS_WITH_ABBREVIATION = /(?:\be\.g|\bi\.e|\bvs|\betc)\.$/i;

/**
 * Splits prose into paragraphs. Blank lines written by the author always win. Older lessons
 * have none, so a long block is grouped into paragraphs of a few whole sentences each.
 */
export function splitParagraphs(text: string): string[] {
  const authored = text
    .split(/\n\s*\n/)
    .map((part) => part.trim())
    .filter(Boolean);
  if (authored.length !== 1) return authored;

  const only = authored[0] ?? "";
  if (only.length <= SPLIT_ABOVE) return authored;

  const paragraphs: string[] = [];
  let current = "";
  for (const sentence of only.split(SENTENCE_BREAK)) {
    const joined = current ? `${current} ${sentence}` : sentence;
    if (current && joined.length > PARAGRAPH_TARGET && !ENDS_WITH_ABBREVIATION.test(current)) {
      paragraphs.push(current);
      current = sentence;
    } else {
      current = joined;
    }
  }
  if (current) paragraphs.push(current);
  return paragraphs;
}

/** Splits "Short title: the story" so the title can be shown in bold. No short title: no lead. */
export function splitLead(text: string): { lead?: string; rest: string } {
  const colon = text.indexOf(": ");
  if (colon <= 0 || colon > LEAD_MAX) return { rest: text };
  return { lead: text.slice(0, colon + 1), rest: text.slice(colon + 2) };
}
