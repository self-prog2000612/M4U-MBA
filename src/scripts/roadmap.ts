/** Subject page: one concept at a time, deep links and saved progress. */
import { resolveTopic } from '../lib/deeplink';
import { doneTopics, setTopicDone } from '../lib/progress';
import { $, $$, reducedMotion } from './dom';

const page = $('[data-subject]');
if (page) {
  const slug = page.dataset['subject'] ?? '';
  const nodes = $$<HTMLAnchorElement>('.node', page);
  const items = $$('.concept-item', page);
  const panel = $('#panel', page);
  const refs = items.map((item) => ({ key: item.dataset['key'] ?? '', id: item.id }));

  const paint = () => {
    // Ignore stored keys that no longer match a topic, so the count can never exceed the total.
    const done = new Set(doneTopics(slug).filter((key) => refs.some((r) => r.key === key)));
    for (const node of nodes) {
      const isDone = done.has(node.dataset['key'] ?? '');
      node.classList.toggle('done', isDone);
      const state = $('.state', node);
      if (state) state.textContent = isDone ? ', understood' : '';
    }
    for (const item of items) {
      const box = $<HTMLInputElement>('[data-understood]', item);
      if (box) box.checked = done.has(item.dataset['key'] ?? '');
    }
    const bar = $('#progBar', page);
    bar?.style.setProperty('width', `${Math.round((done.size / refs.length) * 100)}%`);
    const text = $('#progTxt', page);
    if (text) {
      text.textContent = done.size
        ? `${done.size} of ${refs.length} topics understood`
        : 'Tap a topic to start. Mark each one when it clicks.';
    }
  };

  const select = (key: string, scroll: boolean) => {
    for (const item of items) item.classList.toggle('active', item.dataset['key'] === key);
    for (const node of nodes)
      node.setAttribute('aria-current', String(node.dataset['key'] === key));
    panel?.scrollTo(0, 0);
    if (scroll && matchMedia('(max-width: 920px)').matches) {
      panel?.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' });
    }
  };

  const fromAddress = (scroll: boolean) => {
    const topic = resolveTopic(location.search, location.hash, refs);
    if (topic) select(topic.key, scroll);
  };

  for (const node of nodes) {
    node.addEventListener('click', (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey) return; // open in new tab
      event.preventDefault();
      select(node.dataset['key'] ?? '', true);
    });
  }

  page.addEventListener('click', (event) => {
    const next = (event.target as Element).closest<HTMLElement>('[data-next]');
    if (!next) return;
    const key = next.dataset['next'] ?? '';
    select(key, true);
    // The pressed button is now hidden; move focus to the new topic instead of losing it.
    nodes.find((n) => n.dataset['key'] === key)?.focus({ preventScroll: true });
  });

  page.addEventListener('change', (event) => {
    const box = event.target as HTMLInputElement;
    if (!box.matches('[data-understood]')) return;
    const key = box.closest<HTMLElement>('.concept-item')?.dataset['key'];
    if (key) setTopicDone(slug, key, box.checked);
    paint();
  });

  addEventListener('hashchange', () => fromAddress(true));
  addEventListener('pageshow', paint);
  fromAddress(true);
  paint();
}
