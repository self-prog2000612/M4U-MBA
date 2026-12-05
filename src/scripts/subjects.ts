/** Search, area filter and "n done" counts on the home page cards (cards are pre-rendered). */
import { doneTopics } from '../lib/progress';
import { matchesFilter } from '../lib/search';
import { $, $$ } from './dom';

const cards = $$('#subjectList .subject');
const search = $<HTMLInputElement>('#subSearch');
const chips = $$('#subFilters .chip');
const empty = $('#subEmpty');
let area = 'all';

function filter() {
  let visible = 0;
  for (const card of cards) {
    const match = matchesFilter(
      { area: card.dataset['area'] ?? '', text: card.dataset['search'] ?? '' },
      area,
      search?.value ?? '',
    );
    card.hidden = !match;
    if (match) visible++;
  }
  if (empty) empty.hidden = visible > 0;
}

for (const chip of chips) {
  chip.addEventListener('click', () => {
    area = chip.dataset['cat'] ?? 'all';
    for (const other of chips) other.setAttribute('aria-pressed', String(other === chip));
    filter();
  });
}
search?.addEventListener('input', filter);

function paintProgress() {
  for (const card of cards) {
    const done = doneTopics(card.dataset['slug'] ?? '').length;
    const slot = $('.done-count', card);
    if (slot) slot.textContent = done ? ` · ${done} done` : '';
  }
}
// "pageshow" also fires when the browser restores this page with the Back button.
addEventListener('pageshow', () => {
  paintProgress();
  filter();
});
