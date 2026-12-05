// Loads the data and visual functions out of the approved prototype, without a browser.
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

export function loadPrototype(file = 'references/m4u-prototype.html') {
  const html = readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
  const script = html.slice(html.indexOf('<script>') + 8, html.lastIndexOf('</script>'));
  const between = (from, to) => {
    const start = script.indexOf(from);
    const end = script.indexOf(to, start);
    if (start < 0 || end < 0) throw new Error(`Prototype markers not found: ${from} … ${to}`);
    return script.slice(start, end);
  };
  const code = [
    between('const esc =', 'const WA_ICON'),
    between('const T=(x,y', 'function vizHTML'),
    between('const CATS =', '/* home subject cards */'),
    between('/* hero showcase */', 'let scI = 0;'),
    between('const MA =', 'const TP_CALC'),
    ';({ VIZ, VIZV, CATS, SUBJECTS, GUIDES, SHOW, slug })',
  ].join('\n');
  // The data block writes the subject count into the page; give it a throwaway element.
  return runInNewContext(code, { document: { getElementById: () => ({}) } });
}
