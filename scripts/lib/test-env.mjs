// The checks must give the same result on every machine, so they ignore any local .env file.
// Variables set here take priority over .env.
export const TEST_ENV = {
  ...process.env,
  PUBLIC_SITE_URL: 'https://example.com',
  PUBLIC_WHATSAPP_NUMBER: '',
  PUBLIC_LINKEDIN_URL: '',
};

export const BUILDS = [
  { dir: 'dist', base: '/' },
  { dir: 'dist-m4u', base: '/m4u/' },
];
