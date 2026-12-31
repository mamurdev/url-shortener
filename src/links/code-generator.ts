import { randomInt } from 'node:crypto';
import { Injectable } from '@nestjs/common';

const ALPHABET =
  'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
const CODE_LENGTH = 7;
const CODE_PATTERN = new RegExp(`^[A-Za-z0-9]{${CODE_LENGTH}}$`);

/**
 * Names of our own routes, in lowercase. A link with one of these codes would
 * never open, because the fixed route answers first. Add new route names here.
 */
const RESERVED = new Set(['auth', 'links', 'metrics']);

export function isCode(value: string): boolean {
  return CODE_PATTERN.test(value);
}

@Injectable()
export class CodeGenerator {
  generate(): string {
    let code = randomCode();
    // Express ignores case in paths, so /Metrics is also our own route.
    while (RESERVED.has(code.toLowerCase())) {
      code = randomCode();
    }
    return code;
  }
}

function randomCode(): string {
  let code = '';
  for (let i = 0; i < CODE_LENGTH; i++) {
    code += ALPHABET[randomInt(ALPHABET.length)];
  }
  return code;
}
