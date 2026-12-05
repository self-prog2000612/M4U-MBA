// Builds the site twice: at the domain root and under a sub-folder.
import { npmRun } from './lib/run.mjs';
import { BUILDS, TEST_ENV } from './lib/test-env.mjs';

for (const { dir, base } of BUILDS) {
  console.log(`\n▶ Building ${dir} with base ${base}`);
  npmRun('build', { ...TEST_ENV, OUT_DIR: dir, BASE_PATH: base });
}
