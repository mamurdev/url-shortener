import { z } from 'zod';

const MAX_URL_LENGTH = 2048;

/**
 * The body of POST /links. The URL is checked but never rewritten.
 * Each rule has `abort`, so the answer shows only the first problem.
 */
export const createLinkSchema = z.object(
  {
    url: z
      .string('is required and must be text')
      .min(1, { error: 'is required and must be text', abort: true })
      .max(MAX_URL_LENGTH, {
        error: `must have at most ${MAX_URL_LENGTH} characters`,
        abort: true,
      })
      // new URL() silently removes some of these, so we would check one URL
      // and save another.
      .regex(/^[^\s\p{Cc}]*$/u, {
        error: 'must not contain spaces or line breaks',
        abort: true,
      })
      // new URL() also accepts "https:example.com", but a browser can read
      // that as a path on our own site.
      .regex(/^https?:\/\//i, {
        error: 'must start with http:// or https://',
        abort: true,
      })
      .refine((url) => URL.canParse(url), 'must be a valid URL'),
  },
  // Nest adds the field name to the messages above, but not to this one.
  'url: is required, in a JSON body',
);

export type CreateLinkDto = z.infer<typeof createLinkSchema>;

/** True when both URLs have the same host and port. */
export function isSameHost(url: string, baseUrl: string): boolean {
  return hostOf(url) === hostOf(baseUrl);
}

function hostOf(value: string): string {
  const { hostname, port } = new URL(value);
  // "localhost." with a dot at the end is the same host as "localhost".
  return `${hostname.replace(/\.$/, '')}:${port}`;
}
