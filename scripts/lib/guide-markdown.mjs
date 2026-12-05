// Converts the small, regular HTML used by the prototype's guides into Markdown.
const inline = (html) =>
  html
    .replace(/<b>(.*?)<\/b>/g, '**$1**')
    .replace(/<i>(.*?)<\/i>/g, '*$1*')
    .replace(/&amp;/g, '&')
    .trim();

const items = (html) => [...html.matchAll(/<li>([\s\S]*?)<\/li>/g)].map((m) => inline(m[1]));

export function guideToMarkdown(html) {
  const blocks = [...html.matchAll(/<(p|h2|div|ol|ul)\b([^>]*)>([\s\S]*?)<\/\1>/g)];
  return blocks
    .map(([, tag, attrs, body]) => {
      if (tag === 'p') return inline(body);
      if (tag === 'h2') return `## ${inline(body)}`;
      if (tag === 'ol')
        return items(body)
          .map((t, i) => `${i + 1}. ${t}`)
          .join('\n');
      if (tag === 'ul')
        return items(body)
          .map((t) => `- ${t}`)
          .join('\n');
      // Formulas and tables stay as HTML. They scroll sideways, so they must be focusable.
      if (attrs.includes('formula')) {
        return `<section class="formula" tabindex="0" aria-label="Formula">${body}</section>`;
      }
      // One row per line, with no blank lines: a blank line would end the Markdown HTML block.
      const table = body
        .replaceAll('<th></th>', '<td></td>')
        .replace(/\n*<tr/g, '\n<tr')
        .replace(/<th(?=[ >])/g, '<th scope="col"');
      return `<section class="tablebox" tabindex="0" aria-label="Worked example table">${table}</section>`;
    })
    .join('\n\n');
}
