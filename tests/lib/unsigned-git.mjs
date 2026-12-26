/**
 * Keep a developer's git signing config out of a test's throwaway repositories.
 *
 * A global `tag.gpgsign` turns `git tag <name>` into a signed tag, which needs
 * a message and dies with "no tag message?". A signing key behind a passphrase
 * or a hardware token stalls every commit the same way.
 *
 * GIT_CONFIG_COUNT outranks the config files and is inherited by every git
 * process the test and the scripts under test start, so one call at module
 * scope covers a whole test file. The rest of the developer's or the runner's
 * git config stays visible; only signing is switched off.
 */
const UNSIGNED = {
  'commit.gpgsign': 'false',
  'tag.gpgsign': 'false',
  'tag.forceSignAnnotated': 'false',
};

export function disableGitSigning(env = process.env) {
  // Append after any entries the environment already carries.
  let count = Number.parseInt(env.GIT_CONFIG_COUNT ?? '', 10);
  if (!Number.isInteger(count) || count < 0) count = 0;
  for (const [key, value] of Object.entries(UNSIGNED)) {
    env[`GIT_CONFIG_KEY_${count}`] = key;
    env[`GIT_CONFIG_VALUE_${count}`] = value;
    count += 1;
  }
  env.GIT_CONFIG_COUNT = String(count);
  return env;
}
