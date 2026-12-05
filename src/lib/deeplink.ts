export interface TopicRef {
  /** "<stage>-<index>", both zero-based. */
  key: string;
  /** Element id of the topic, e.g. "t-wacc". */
  id: string;
}

/** Resolves ?topic=<stage>-<index> or #<topic-id> against the topics that really exist. */
export function resolveTopic(
  search: string,
  hash: string,
  topics: readonly TopicRef[],
): TopicRef | undefined {
  const query = new URLSearchParams(search).get('topic');
  let anchor = '';
  try {
    anchor = decodeURIComponent(hash.replace(/^#/, ''));
  } catch {
    anchor = '';
  }
  return topics.find((t) => t.id === anchor) ?? topics.find((t) => t.key === query);
}
