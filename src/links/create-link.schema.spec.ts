import { createLinkSchema, isSameHost } from './create-link.schema.js';

/** The error messages for this body, or an empty list when it's accepted. */
function errorsFor(body: unknown): string[] {
  const result = createLinkSchema.safeParse(body);
  return result.success
    ? []
    : result.error.issues.map((issue) => issue.message);
}

function urlOfLength(length: number): string {
  return 'https://example.com/'.padEnd(length, 'a');
}

describe('createLinkSchema', () => {
  it.each([
    'http://example.com',
    'https://example.com/some/page?a=1&b=two#part',
    'HTTPS://EXAMPLE.COM/Page',
    'https://ko.wikipedia.org/wiki/한국',
    'https://youtu.be/dQw4w9WgXcQ',
  ])('accepts %s and keeps it as it was sent', (url) => {
    expect(createLinkSchema.parse({ url })).toEqual({ url });
  });

  it.each([
    ['a missing URL', {}],
    ['a number', { url: 123 }],
    ['null', { url: null }],
    ['an object', { url: { $ne: null } }],
    ['an empty URL', { url: '' }],
  ])('refuses %s', (_case, body) => {
    expect(errorsFor(body)).toEqual(['is required and must be text']);
  });

  it.each([
    'https://example.com/a b',
    ' https://example.com',
    'https://example.com\n',
    'https://exa\tmple.com',
    'https://example.com/\u0000',
  ])('refuses spaces and control characters: %j', (url) => {
    expect(errorsFor({ url })).toEqual([
      'must not contain spaces or line breaks',
    ]);
  });

  it.each([
    'not-a-url',
    'example.com',
    'javascript:alert(1)',
    'ftp://example.com',
    // Node reads this as https://example.com, but a browser can read it as a
    // path on our own site.
    'https:example.com',
  ])('refuses %s, which does not start with http(s)://', (url) => {
    expect(errorsFor({ url })).toEqual(['must start with http:// or https://']);
  });

  it.each(['http://', 'https://example.com:99999'])(
    'refuses %s, which is not a valid URL',
    (url) => {
      expect(errorsFor({ url })).toEqual(['must be a valid URL']);
    },
  );

  it('accepts 2,048 characters and refuses 2,049', () => {
    expect(errorsFor({ url: urlOfLength(2048) })).toEqual([]);
    expect(errorsFor({ url: urlOfLength(2049) })).toEqual([
      'must have at most 2048 characters',
    ]);
  });
});

describe('isSameHost', () => {
  it.each([
    'http://localhost:3000/aB3xK9p',
    'http://LOCALHOST:3000/aB3xK9p',
    'https://localhost:3000',
    'http://localhost.:3000/aB3xK9p',
    'http://someone@localhost:3000/',
  ])('is true for %s', (url) => {
    expect(isSameHost(url, 'http://localhost:3000')).toBe(true);
  });

  it.each([
    'http://localhost:4000',
    'https://example.com/?next=http://localhost:3000',
    'http://localhost:3000@example.com',
  ])('is false for %s', (url) => {
    expect(isSameHost(url, 'http://localhost:3000')).toBe(false);
  });
});
