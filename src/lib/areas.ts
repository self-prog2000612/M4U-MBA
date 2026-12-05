/** The nine disciplines. Each key maps to a colour token in styles/tokens.css. */
export const AREA_KEYS = [
  'fin',
  'acc',
  'quant',
  'econ',
  'ops',
  'mkt',
  'strat',
  'people',
  'career',
] as const;

export type AreaKey = (typeof AREA_KEYS)[number];

export const AREA_NAMES: Record<AreaKey, string> = {
  fin: 'Finance',
  acc: 'Accounting',
  quant: 'Statistics & analytics',
  econ: 'Economics',
  ops: 'Operations',
  mkt: 'Marketing',
  strat: 'Strategy',
  people: 'Leadership',
  career: 'Interview prep',
};
