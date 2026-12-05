// Content policy: no school names, no session prices, no PDF uploads.

const SCHOOLS = [
  /\bINSEAD\b/i,
  /\bHarvard\b/i,
  /\bWharton\b/i,
  /\bStanford\b/i,
  /\bKellogg\b/i,
  /\bColumbia Business\b/i,
  /\bChicago Booth\b/i,
  /\bMIT Sloan\b/i,
  /\bLondon Business School\b/i,
  /\bHEC Paris\b/i,
  /\bIESE\b/,
  /\bIIMs?\b/,
  /\bISB\b/,
  /\bXLRI\b/,
  /\bNanyang Business\b/i,
];

// Worked examples contain money ("$10/hour" of labour), so only session pricing is forbidden.
const PRICING = [
  /(?:[$€£₹]|\b(?:SGD|USD|INR|EUR|GBP|Rs\.?)\s?)\s?\d[\d,.]*\s*(?:\/|per|a|an|each)\s*(?:session|class|lesson)\b/i,
  /\b(?:per|each)[- ]session\s+(?:fee|price|rate|cost)\b/i,
  /\b(?:session|tuition|tutoring|mentoring|coaching)\s+(?:fees?|prices?|pricing|rates?|charges?)\b/i,
  /\b(?:our|my)\s+(?:fees?|prices?|rates?|pricing)\b/i,
  /\bhourly\s+(?:fee|rate)\b/i,
  /\bprice list\b/i,
];

const PDF = [/\bpdfs?\b/i];

export function policyViolations(text, { code = false } = {}) {
  const rules = [
    ...SCHOOLS.map((rule) => ['school name', rule]),
    // Bundled code is only searched for school names; money patterns would match "$" in code.
    ...(code
      ? []
      : [...PRICING.map((r) => ['pricing wording', r]), ...PDF.map((r) => ['PDF mention', r])]),
  ];
  return rules.flatMap(([kind, rule]) => {
    const match = rule.exec(text);
    return match ? [`${kind}: "${match[0]}"`] : [];
  });
}
