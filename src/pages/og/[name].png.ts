import type { APIRoute, GetStaticPaths } from 'astro';
import { loadContent } from '../../lib/data';
import { renderPng, type OgCard } from '../../lib/og';

/** Dark-theme discipline colours, used because the preview card has a dark background. */
const ACCENTS = new Map([
  ['acc', '#45c59f'],
  ['fin', '#7aa3ec'],
  ['quant', '#a0a0f2'],
  ['econ', '#f07f93'],
  ['ops', '#4fc3d6'],
  ['mkt', '#ea8cc0'],
  ['strat', '#e0b341'],
  ['people', '#b49bea'],
  ['career', '#8fcf63'],
]);
const SIGNAL = '#ffbb3d';

export const getStaticPaths = (async () => {
  const { subjects, guides } = await loadContent();
  const card = (name: string, props: OgCard) => ({ params: { name }, props });
  return [
    card('home', {
      title: 'Your MBA, one-to-one.',
      subtitle:
        'Subject roadmaps and animated concept explainers for every core MBA subject, with full articles on key topics.',
      accent: SIGNAL,
    }),
    ...subjects.map((s) =>
      card(`subject-${s.slug}`, {
        title: s.name,
        subtitle: s.overview,
        accent: ACCENTS.get(s.area) ?? SIGNAL,
      }),
    ),
    ...guides.map((g) => {
      const subject = subjects.find((s) => s.slug === g.data.subject);
      return card(`guide-${g.data.slug}`, {
        title: g.data.title,
        subtitle: g.data.description,
        accent: ACCENTS.get(subject?.area ?? '') ?? SIGNAL,
      });
    }),
  ];
}) satisfies GetStaticPaths;

export const GET: APIRoute<OgCard> = ({ props }) =>
  new Response(new Uint8Array(renderPng(props)), { headers: { 'Content-Type': 'image/png' } });
