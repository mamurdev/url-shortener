import { validateEnv } from './env.validation.js';

describe('validateEnv', () => {
  const env = {
    MONGODB_URI: 'mongodb://127.0.0.1:27017/some-db',
    BASE_URL: 'http://localhost:3000',
  };

  it('accepts complete settings', () => {
    expect(validateEnv(env)).toEqual(env);
  });

  it.each(['MONGODB_URI', 'BASE_URL'])('refuses a missing %s', (name) => {
    expect(() => validateEnv({ ...env, [name]: undefined })).toThrow(name);
    expect(() => validateEnv({ ...env, [name]: '' })).toThrow(name);
  });

  it.each(['https://sho.rt', 'http://localhost:3000/'])(
    'accepts BASE_URL=%s',
    (url) => {
      expect(() => validateEnv({ ...env, BASE_URL: url })).not.toThrow();
    },
  );

  it.each([
    'localhost:3000',
    'example.com',
    'ftp://example.com',
    'http://localhost:3000/s',
    'http://localhost:3000?a=1',
  ])('refuses BASE_URL=%s', (url) => {
    expect(() => validateEnv({ ...env, BASE_URL: url })).toThrow(
      'Invalid BASE_URL',
    );
  });
});
