// The whole quality gate, in order. Stops at the first failing step.
import { npmRun } from './lib/run.mjs';
import { TEST_ENV } from './lib/test-env.mjs';

const steps = [
  'lint',
  'typecheck',
  'test:unit',
  'build:verify',
  'test:static',
  'test:e2e',
  'test:lighthouse',
];
const started = Date.now();
for (const step of steps) npmRun(step, TEST_ENV);
console.log(
  `\n✔ verify passed: ${steps.join(', ')} (${Math.round((Date.now() - started) / 1000)}s)`,
);
