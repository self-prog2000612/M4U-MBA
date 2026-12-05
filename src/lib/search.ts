export interface SearchableCard {
  area: string;
  /** Lower-cased name, overview, stage names and topic names. */
  text: string;
}

export function matchesFilter(card: SearchableCard, area: string, query: string): boolean {
  const q = query.trim().toLowerCase();
  return (area === 'all' || card.area === area) && (!q || card.text.includes(q));
}
