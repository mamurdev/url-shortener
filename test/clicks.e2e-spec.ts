import { INestApplication, Logger } from '@nestjs/common';
import { getConnectionToken, getModelToken } from '@nestjs/mongoose';
import { Test } from '@nestjs/testing';
import { Connection } from 'mongoose';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';
import { Click } from '../src/clicks/click.schema.js';
import { Link } from '../src/links/link.schema.js';
import { LinksService } from '../src/links/links.service.js';

const LONG_URL = 'https://example.com/some/page';

describe('Clicks (e2e)', () => {
  let app: INestApplication<App>;
  let connection: Connection;
  let link: Link;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
    connection = app.get<Connection>(getConnectionToken());
  });

  beforeEach(async () => {
    await connection.collection('links').deleteMany({});
    await connection.collection('clicks').deleteMany({});
    link = await app.get(LinksService).create(LONG_URL);
  });

  afterAll(async () => {
    await app?.close();
  });

  /** Opens the link like a visitor and checks that the redirect works. */
  function visit(headers: Record<string, string> = {}) {
    return request(app.getHttpServer())
      .get(`/${link.code}`)
      .set(headers)
      .expect(302)
      .expect('Location', LONG_URL);
  }

  function savedClicks() {
    return connection.collection('clicks').find().toArray();
  }

  it('saves one click with the link and the time, and no IP address', async () => {
    await app.get(LinksService).create('https://example.com/other');
    const before = Date.now();
    await visit({
      Referer: 'https://google.com/search?q=secret',
      'User-Agent': 'TestBrowser/1.0',
      'X-Forwarded-For': '203.0.113.7',
    });
    const after = Date.now();

    const clicks = await savedClicks();
    // toEqual on the whole record: any extra field, like an IP, fails here.
    expect(clicks).toEqual([
      {
        _id: expect.anything(),
        linkId: link._id,
        createdAt: expect.any(Date),
        referrer: 'google.com',
        userAgent: 'TestBrowser/1.0',
        __v: 0,
      },
    ]);
    const time = clicks[0].createdAt.getTime();
    expect(time).toBeGreaterThanOrEqual(before);
    expect(time).toBeLessThanOrEqual(after);
  });

  it('saves a click for every visit', async () => {
    await visit();
    await visit();

    expect(await savedClicks()).toHaveLength(2);
  });

  it('saves a visit with no referrer and no user agent', async () => {
    await visit();

    const [click] = await savedClicks();
    expect(click).toMatchObject({ linkId: link._id });
    expect(click).not.toHaveProperty('referrer');
    expect(click).not.toHaveProperty('userAgent');
  });

  it('leaves a broken referrer empty', async () => {
    await visit({ Referer: 'not a url' });

    const clicks = await savedClicks();
    expect(clicks).toHaveLength(1);
    expect(clicks[0]).not.toHaveProperty('referrer');
  });

  it('cuts a user agent with 600 characters to 512', async () => {
    await visit({ 'User-Agent': 'a'.repeat(600) });

    const [click] = await savedClicks();
    expect(click.userAgent).toBe('a'.repeat(512));
  });

  it('still redirects when saving fails, and logs the link code', async () => {
    const error = new Error('database is full');
    const create = vi
      .spyOn(app.get(getModelToken(Click.name)), 'create')
      .mockRejectedValueOnce(error);
    const log = vi
      .spyOn(Logger.prototype, 'error')
      .mockImplementation(() => undefined);

    try {
      await visit();

      expect(create).toHaveBeenCalledOnce();
      expect(log).toHaveBeenCalledExactlyOnceWith(
        expect.stringContaining(link.code),
        error.stack,
      );
    } finally {
      create.mockRestore();
      log.mockRestore();
    }
  });

  it('still redirects when saving never finishes, and logs the link code', async () => {
    const create = vi
      .spyOn(app.get(getModelToken(Click.name)), 'create')
      .mockReturnValueOnce(new Promise(() => undefined));
    const log = vi
      .spyOn(Logger.prototype, 'error')
      .mockImplementation(() => undefined);

    try {
      await visit();

      expect(create).toHaveBeenCalledOnce();
      expect(log).toHaveBeenCalledExactlyOnceWith(
        expect.stringContaining(link.code),
        expect.stringContaining('No answer from the database'),
      );
    } finally {
      create.mockRestore();
      log.mockRestore();
    }
  });

  it('redirects HEAD requests without saving a click', async () => {
    await request(app.getHttpServer())
      .head(`/${link.code}`)
      .expect(302)
      .expect('Location', LONG_URL);

    expect(await savedClicks()).toEqual([]);
  });

  it('saves nothing for an unknown code', async () => {
    await request(app.getHttpServer()).get('/zzzzzzz').expect(404);

    expect(await savedClicks()).toEqual([]);
  });

  it('has an index on link and time', async () => {
    // Start without indexes: one left by an earlier run would hide a mistake.
    await connection.collection('clicks').dropIndexes();
    await app.get(getModelToken(Click.name)).createIndexes();

    const indexes = await connection.collection('clicks').indexes();

    expect(indexes.map((index) => index.key)).toContainEqual({
      linkId: 1,
      createdAt: 1,
    });
  });
});
