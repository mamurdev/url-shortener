import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Link } from '../links/link.schema.js';
import { Click } from './click.schema.js';

/** The visitor controls these values, so we limit how much we save. */
const MAX_LENGTH = 512;

/** The longest a visitor waits for us to save the click. */
const SAVE_TIMEOUT_MS = 1000;

/** What the browser tells us about a visit. Both values can be missing. */
export interface Visit {
  referrer?: string;
  userAgent?: string;
}

/** Every database query for clicks lives here. */
@Injectable()
export class ClicksService {
  private readonly logger = new Logger(ClicksService.name);

  constructor(
    @InjectModel(Click.name) private readonly clickModel: Model<Click>,
  ) {}

  /**
   * Never throws and never takes much longer than SAVE_TIMEOUT_MS: a click we
   * can't save must not stop the visitor.
   */
  async record(link: Link, visit: Visit): Promise<void> {
    try {
      const saving = this.clickModel.create({
        linkId: link._id,
        referrer: siteName(visit.referrer),
        userAgent: visit.userAgent?.slice(0, MAX_LENGTH) || undefined,
      });
      await withTimeout(saving, SAVE_TIMEOUT_MS);
    } catch (error) {
      this.logger.error(
        `Could not save a click for link ${link.code}`,
        error instanceof Error ? error.stack : error,
      );
    }
  }
}

/** Stops waiting after `ms`. The save itself goes on and can still succeed. */
async function withTimeout(saving: Promise<unknown>, ms: number) {
  let timer: NodeJS.Timeout | undefined;
  const timeout = new Promise<never>((_resolve, reject) => {
    timer = setTimeout(
      () => reject(new Error(`No answer from the database after ${ms} ms`)),
      ms,
    );
  });
  try {
    await Promise.race([saving, timeout]);
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Only the site name, like `google.com`, because a full address can contain
 * private information. Empty when it isn't a web address.
 */
export function siteName(referrer: string | undefined): string | undefined {
  if (!referrer || !URL.canParse(referrer)) return undefined;
  const { protocol, hostname } = new URL(referrer);
  if (!/^https?:$/.test(protocol)) return undefined;
  return hostname.slice(0, MAX_LENGTH);
}
