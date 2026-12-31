import { randomInt } from 'node:crypto';
import { CodeGenerator, isCode } from './code-generator.js';

vi.mock('node:crypto', { spy: true });

const ALPHABET =
  'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';

/** Makes the next random picks spell out these characters. */
function nextPicksSpell(text: string) {
  for (const char of text) {
    vi.mocked(randomInt).mockImplementationOnce(() => ALPHABET.indexOf(char));
  }
}

describe('CodeGenerator', () => {
  const generator = new CodeGenerator();

  // Drops unused picks and brings back the real randomInt.
  afterEach(() => {
    vi.mocked(randomInt).mockReset();
  });

  it('makes codes of 7 letters and numbers', () => {
    for (let i = 0; i < 1000; i++) {
      expect(generator.generate()).toMatch(/^[A-Za-z0-9]{7}$/);
    }
  });

  it.each(['metrics', 'Metrics', 'METRICS'])(
    'never returns the reserved name %s',
    (reserved) => {
      nextPicksSpell(reserved + 'aB3xK9p');
      expect(generator.generate()).toBe('aB3xK9p');
    },
  );
});

describe('isCode', () => {
  it('accepts exactly 7 letters or numbers', () => {
    expect(isCode('aB3xK9p')).toBe(true);
  });

  it.each(['aB3xK9', 'aB3xK9pq', 'aB3-K9p', 'aB3xK9p\n', ''])(
    'refuses %j',
    (value) => {
      expect(isCode(value)).toBe(false);
    },
  );
});
