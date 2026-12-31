import { Body, Controller, Post } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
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
  async create(@Body('url') url: string) {
    const link = await this.linksService.create(url);
    return {
      code: link.code,
      shortUrl: new URL(link.code, this.baseUrl).href,
      url: link.url,
      createdAt: link.createdAt,
    };
  }
}
