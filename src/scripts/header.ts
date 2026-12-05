/** Theme toggle and "where am I" highlighting in the header. */
import { writeJson } from '../lib/storage';
import { $, $$ } from './dom';

const root = document.documentElement;
const button = $('#themeBtn');
const systemDark = matchMedia('(prefers-color-scheme: dark)');

const currentTheme = () => root.dataset['theme'] ?? (systemDark.matches ? 'dark' : 'light');

function paintButton() {
  const dark = currentTheme() === 'dark';
  if (!button) return;
  button.dataset['icon'] = dark ? 'sun' : 'moon';
  button.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
}

button?.addEventListener('click', () => {
  const next = currentTheme() === 'dark' ? 'light' : 'dark';
  root.dataset['theme'] = next;
  writeJson('m4u-theme', next);
  paintButton();
});
systemDark.addEventListener('change', paintButton);
paintButton();

// On the home page the nav highlights the section named in the address.
const sectionLinks = $$('.nav a[data-section]');
if (document.getElementById('subjects')) {
  const paintNav = () => {
    for (const link of sectionLinks) {
      if (`#${link.dataset['section']}` === location.hash)
        link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    }
  };
  addEventListener('hashchange', paintNav);
  paintNav();
}
