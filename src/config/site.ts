import { parseSiteConfig } from '../lib/config';

export const site = {
  name: 'm4u',
  longName: 'm4u · mentor 4 u',
  mentor: 'Amit Kumar Mohanty',
  ...parseSiteConfig(import.meta.env),
};
