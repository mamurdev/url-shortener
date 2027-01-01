import { BadRequestException, Body, Controller, Post } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  type CreateLinkDto,
  createLinkSchema,
  isSameHost,
} from './create-link.schema.js';
import { LinksService } from './links.service.js';

@Controller('links')
export class LinksController {
  private readonly baseUrl: string;

  constructor(
    private readonly linksService: LinksService,
    config: ConfigService,
  ) {
    this.baseUrl = config.getOrThrow<string>('BASE_URL');
  }

  @Post()
  async create(@Body({ schema: createLinkSchema }) { url }: CreateLinkDto) {
    // Not in the schema, because BASE_URL is only known when the app starts.
    // A list, like the messages of the validation pipe.
    if (isSameHost(url, this.baseUrl)) {
      throw new BadRequestException([
        'url: must not be a link to this shortener',
      ]);
    }
    const link = await this.linksService.create(url);
    return {
      code: link.code,
      shortUrl: new URL(link.code, this.baseUrl).href,
      url: link.url,
      createdAt: link.createdAt,
    };
  }
}
