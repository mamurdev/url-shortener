import { INestApplication } from '@nestjs/common';
import { getConnectionToken } from '@nestjs/mongoose';
import { Test } from '@nestjs/testing';
import { Connection } from 'mongoose';
import { AppModule } from '../src/app.module.js';
import { CodeGenerator } from '../src/links/code-generator.js';
import { LinksService } from '../src/links/links.service.js';

describe('LinksService (database)', () => {
  let app: INestApplication;
  let connection: Connection;
  let service: LinksService;
  const generate = vi.fn<() => string>();

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(CodeGenerator)
      .useValue({ generate })
      .compile();
    app = moduleRef.createNestApplication();
    await app.init();
    connection = app.get<Connection>(getConnectionToken());
    service = app.get(LinksService);
  });

  beforeEach(async () => {
    generate.mockReset();
    await connection.collection('links').deleteMany({});
  });

  afterAll(async () => {
    await app?.close();
  });

  it('saves a link that can be found by its code', async () => {
    generate.mockReturnValue('aaaaaaa');

    const created = await service.create('https://example.com/a');

    expect(created).toMatchObject({
      code: 'aaaaaaa',
      url: 'https://example.com/a',
      createdAt: expect.any(Date),
    });
    expect(await service.findByCode('aaaaaaa')).toMatchObject({
      code: 'aaaaaaa',
      url: 'https://example.com/a',
    });
  });

  it('treats upper and lower case codes as different links', async () => {
    generate.mockReturnValueOnce('aaaaaaa').mockReturnValueOnce('AAAAAAA');
    await service.create('https://example.com/lower');
    await service.create('https://example.com/upper');

    expect(await service.findByCode('AAAAAAA')).toMatchObject({
      url: 'https://example.com/upper',
    });
  });

  it('returns null for an unknown code', async () => {
    expect(await service.findByCode('zzzzzzz')).toBeNull();
  });

  it('tries a new code when the code already exists', async () => {
    generate
      .mockReturnValueOnce('aaaaaaa')
      .mockReturnValueOnce('aaaaaaa')
      .mockReturnValueOnce('bbbbbbb');
    await service.create('https://example.com/first');

    const second = await service.create('https://example.com/second');

    expect(second.code).toBe('bbbbbbb');
    expect(await service.findByCode('aaaaaaa')).toMatchObject({
      url: 'https://example.com/first',
    });
  });

  it('gives up after 5 taken codes', async () => {
    generate.mockReturnValue('aaaaaaa');
    await service.create('https://example.com/first');
    generate.mockClear();

    await expect(service.create('https://example.com/second')).rejects.toThrow(
      'No free code',
    );
    expect(generate).toHaveBeenCalledTimes(5);
  });
});
