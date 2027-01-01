import { siteName } from './clicks.service.js';

describe('siteName', () => {
  it.each([
    ['https://google.com/search?q=secret', 'google.com'],
    ['http://www.Google.com', 'www.google.com'],
    ['https://user:password@example.com:8080/#private', 'example.com'],
  ])('reads only the site name from %s', (referrer, expected) => {
    expect(siteName(referrer)).toBe(expected);
  });

  it.each([
    undefined,
    '',
    'not a url',
    'google.com',
    'about:blank',
    'android-app://com.example.app/',
  ])('is empty for %j', (referrer) => {
    expect(siteName(referrer)).toBeUndefined();
  });

  it('cuts a very long name at 512 characters', () => {
    const name = 'a'.repeat(600);
    expect(siteName(`https://${name}/`)).toBe('a'.repeat(512));
  });
});
