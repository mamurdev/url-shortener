const REQUIRED = ['MONGODB_URI', 'BASE_URL'];

/** Runs at startup, so the app stops right away when a setting is wrong. */
export function validateEnv(
  env: Record<string, unknown>,
): Record<string, unknown> {
  const missing = REQUIRED.filter((name) => !env[name]);
  if (missing.length > 0) {
    throw new Error(
      `Missing settings: ${missing.join(', ')}. Add them to .env (see .env.example).`,
    );
  }
  if (!isSiteAddress(String(env.BASE_URL))) {
    throw new Error(
      'Invalid BASE_URL. Use http:// or https:// and a host, with no path, like http://localhost:3000.',
    );
  }
  return env;
}

/** True for an http(s) address with nothing after the host and port. */
function isSiteAddress(value: string): boolean {
  if (!URL.canParse(value)) return false;
  const url = new URL(value);
  return /^https?:$/.test(url.protocol) && url.href === `${url.origin}/`;
}
