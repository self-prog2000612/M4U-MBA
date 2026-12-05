// Small helpers for reading Astro's well-formed output (validity is checked separately).
const TAG =
  /<([a-zA-Z][\w:-]*)((?:\s+[^\s"'>/=]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s"'>]+))?)*)\s*\/?>/g;
const ATTRIBUTE = /([^\s"'>/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g;

export const decode = (text) =>
  text
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(Number.parseInt(n, 16)))
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');

export function attributesByTag(html) {
  return [...html.replace(/<!--[\s\S]*?-->/g, '').matchAll(TAG)].map(([, tag, source]) => ({
    tag: tag.toLowerCase(),
    attrs: new Map(
      [...source.matchAll(ATTRIBUTE)].map((m) => [
        m[1].toLowerCase(),
        decode(m[2] ?? m[3] ?? m[4] ?? ''),
      ]),
    ),
  }));
}

export const visibleText = (html) =>
  decode(
    html
      .replace(/<(script|style|svg)\b[^>]*>[\s\S]*?<\/\1>/g, (block) =>
        block.startsWith('<svg') ? block.replace(/<[^>]+>/g, ' ') : ' ',
      )
      .replace(/<[^>]+>/g, ' '),
  )
    .replace(/\s+/g, ' ')
    .trim();
