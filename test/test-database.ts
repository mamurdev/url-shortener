/**
 * Database tests delete everything between tests, so they may only run
 * against a database made for them, never the one used by hand.
 */
export function assertTestDatabase(uri: string | undefined): void {
  const name = uri && URL.canParse(uri) ? new URL(uri).pathname.slice(1) : '';
  if (!name.endsWith('-test')) {
    throw new Error(
      `Refusing to run: the test database name must end with "-test", got "${name}".`,
    );
  }
}
