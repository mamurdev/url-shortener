import { assertTestDatabase } from './test-database.js';

describe('assertTestDatabase', () => {
  it('accepts a database whose name ends with -test', () => {
    expect(() =>
      assertTestDatabase('mongodb://127.0.0.1:27017/url-shortener-test?w=1'),
    ).not.toThrow();
  });

  it.each([
    ['the hand-used database', 'mongodb://127.0.0.1:27017/url-shortener'],
    ['no database name', 'mongodb://127.0.0.1:27017'],
    [
      '-test only in the options',
      'mongodb://127.0.0.1:27017/links?appName=a-test',
    ],
    ['a missing setting', undefined],
  ])('refuses %s', (_case, uri) => {
    expect(() => assertTestDatabase(uri)).toThrow('must end with "-test"');
  });
});
