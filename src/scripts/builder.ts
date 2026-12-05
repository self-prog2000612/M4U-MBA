/** Message builder. User text only ever reaches textContent and encodeURIComponent. */
import { builderMessage, DEFAULT_WHEN } from '../lib/messages';
import { waLink } from '../lib/wa';
import { $, $$ } from './dom';

const form = $<HTMLFormElement>('#builder');
const subject = $<HTMLSelectElement>('#bSubject');
const topic = $<HTMLInputElement>('#bTopic');
const preview = $('#bPreview');
const send = $<HTMLAnchorElement>('#bSend');
const chips = $$('#bWhen .chip');

if (form && subject && topic && preview && send) {
  let when: string =
    chips.find((c) => c.getAttribute('aria-pressed') === 'true')?.textContent?.trim() ??
    DEFAULT_WHEN;

  const build = () => {
    const message = builderMessage(subject.value, topic.value, when);
    preview.textContent = message;
    send.href = waLink(message, form.dataset['waNumber']);
  };

  for (const chip of chips) {
    chip.addEventListener('click', () => {
      when = chip.textContent?.trim() ?? DEFAULT_WHEN;
      for (const other of chips) other.setAttribute('aria-pressed', String(other === chip));
      build();
    });
  }
  subject.addEventListener('change', build);
  topic.addEventListener('input', build);
  form.addEventListener('submit', (event) => event.preventDefault());
  build(); // the browser may have restored earlier form values
}
