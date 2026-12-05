import { spawnSync } from 'node:child_process';

/** Runs an npm script on any operating system; exits with its status if it fails. */
export function npmRun(script, env = process.env) {
  const result = spawnSync(`npm run ${script}`, { stdio: 'inherit', shell: true, env });
  if (result.status !== 0) {
    console.error(`\n✖ "npm run ${script}" failed.`);
    process.exit(result.status ?? 1);
  }
}
