/** Every pre-filled WhatsApp message, in one place. */
export const WA_MESSAGES = {
  general: "Hi Amit, I'm an MBA student and I'd like 1:1 help.",
  hero: "Hi Amit, I'm an MBA student and I'd like 1:1 help with a subject.",
  mentor: "Hi Amit, I found m4u and I'd like to talk about 1:1 mentoring.",
  final: "Hi Amit, I'd like to talk about 1:1 coaching for my MBA.",
} as const;

export const subjectMessage = (subject: string) => `Hi Amit, I'd like 1:1 tutoring in ${subject}.`;

export const topicMessage = (topic: string, subject: string) =>
  `Hi Amit, I'm stuck on ${topic} (${subject}). Can you help 1:1?`;

export const guideMessage = (guide: string) =>
  `Hi Amit, I read the ${guide} guide and I'd like 1:1 help with it.`;

export const articleMessage = (topic: string) =>
  `Hi Amit, I read the ${topic} article and I'd like 1:1 help with it.`;

export const SOMETHING_ELSE = 'Something else';
export const ONGOING = 'Ongoing mentoring';
export const WHEN_OPTIONS = ['Today', 'This week', 'Before my exam', ONGOING] as const;
export const DEFAULT_SUBJECT = 'Corporate Finance';
export const DEFAULT_WHEN = 'This week';

export function builderMessage(subject: string, topic: string, when: string): string {
  const what = subject === SOMETHING_ELSE ? 'an MBA subject' : subject;
  const about = topic.trim() ? ` (${topic.trim()})` : '';
  const timing =
    when === ONGOING ? "I'm looking for ongoing mentoring." : `I need help ${when.toLowerCase()}.`;
  return `Hi Amit, I'm an MBA student and I'd like 1:1 help with ${what}${about}. ${timing}`;
}
