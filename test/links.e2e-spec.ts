import { INestApplication, Logger } from '@nestjs/common';
import { getConnectionToken } from '@nestjs/mongoose';
import { Test } from '@nestjs/testing';
import { Connection } from 'mongoose';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';
import { LinksService } from '../src/links/links.service.js';

const LONG_URL = 'https://example.com/some/page?a=1&b=two#part';
const NOT_FOUND = {
  statusCode: 404,
  message: 'Link not found',
  error: 'Not Found',
};

function badRequest(message: string) {
  return { statusCode: 400, message: [message], error: 'Bad Request' };
}

describe('Links (e2e)', () => {
  let app: INestApplication<App>;
  let connection: Connection;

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
  });

  afterAll(async () => {
    await app?.close();
  });

  function createLink(url: string) {
    return request(app.getHttpServer()).post('/links').send({ url });
  }

  it('creates a link and redirects to the same URL', async () => {
    const created = await createLink(LONG_URL).expect(201);

    expect(created.body).toEqual({
      code: expect.stringMatching(/^[A-Za-z0-9]{7}$/),
      shortUrl: `http://localhost:3000/${created.body.code}`,
      url: LONG_URL,
      createdAt: expect.any(String),
    });
    expect(Date.parse(created.body.createdAt)).not.toBeNaN();

    await request(app.getHttpServer())
      .get(`/${created.body.code}`)
      .expect(302)
      .expect('Location', LONG_URL)
      .expect('Cache-Control', 'no-store');
  });

  it('gives the same URL a different code each time', async () => {
    const first = await createLink(LONG_URL).expect(201);
    const second = await createLink(LONG_URL).expect(201);

    expect(second.body.code).not.toBe(first.body.code);
  });

  it('gives 404 for an unknown code', async () => {
    await request(app.getHttpServer()).get('/zzzzzzz').expect(404, NOT_FOUND);
  });

  // These codes are put in the database on purpose: a 404 then proves that
  // the format is refused, not just that the link is missing.
  it.each(['aB3xK9', 'aB3xK9pq', 'aB3-K9p'])(
    'gives 404 for %s, which is not 7 letters or numbers',
    async (code) => {
      await connection.collection('links').insertOne({ code, url: LONG_URL });

      await request(app.getHttpServer()).get(`/${code}`).expect(404, NOT_FOUND);
    },
  );

  it('accepts a URL with Korean letters and redirects to the same page', async () => {
    const url = 'https://ko.wikipedia.org/wiki/한국';
    const created = await createLink(url).expect(201);
    expect(created.body.url).toBe(url);

    // Headers can't hold Korean letters, so they are sent percent-encoded.
    await request(app.getHttpServer())
      .get(`/${created.body.code}`)
      .expect(302)
      .expect('Location', 'https://ko.wikipedia.org/wiki/%ED%95%9C%EA%B5%AD');
  });

  it.each([
    ['a missing URL', {}, 'url: is required and must be text'],
    [
      'two words',
      { url: 'not a url' },
      'url: must not contain spaces or line breaks',
    ],
    [
      'another protocol',
      { url: 'javascript:alert(1)' },
      'url: must start with http:// or https://',
    ],
    [
      'our own shortener',
      { url: 'http://localhost:3000/aB3xK9p' },
      'url: must not be a link to this shortener',
    ],
    [
      'our own shortener in capital letters',
      { url: 'HTTP://LOCALHOST:3000/aB3xK9p' },
      'url: must not be a link to this shortener',
    ],
  ])('gives 400 for %s and saves nothing', async (_case, body, message) => {
    await request(app.getHttpServer())
      .post('/links')
      .send(body)
      .expect(400, badRequest(message));

    expect(await connection.collection('links').countDocuments()).toBe(0);
  });

  it('gives 400 that names the field when there is no body', async () => {
    await request(app.getHttpServer())
      .post('/links')
      .expect(400, badRequest('url: is required, in a JSON body'));
  });

  it('gives 500 without details for an unexpected error, and logs it', async () => {
    const error = new Error('secret database details');
    const create = vi
      .spyOn(app.get(LinksService), 'create')
      .mockRejectedValueOnce(error);
    const log = vi
      .spyOn(Logger.prototype, 'error')
      .mockImplementation(() => undefined);

    try {
      await createLink(LONG_URL).expect(500, {
        statusCode: 500,
        message: 'Internal server error',
      });
      expect(log).toHaveBeenCalledWith(error);
    } finally {
      create.mockRestore();
      log.mockRestore();
    }
  });
});
