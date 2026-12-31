import { INestApplication } from '@nestjs/common';
import { getConnectionToken } from '@nestjs/mongoose';
import { Test } from '@nestjs/testing';
import { Connection } from 'mongoose';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';

const LONG_URL = 'https://example.com/some/page?a=1&b=two#part';
const NOT_FOUND = {
  statusCode: 404,
  message: 'Link not found',
  error: 'Not Found',
};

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
});
