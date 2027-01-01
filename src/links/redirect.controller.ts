import {
  Controller,
  Get,
  Header,
  HttpStatus,
  NotFoundException,
  Param,
  Redirect,
  Req,
} from '@nestjs/common';
import type { Request } from 'express';
import { ClicksService } from '../clicks/clicks.service.js';
import { isCode } from './code-generator.js';
import { LinksService } from './links.service.js';

@Controller()
export class RedirectController {
  constructor(
    private readonly linksService: LinksService,
    private readonly clicksService: ClicksService,
  ) {}

  @Get(':code')
  @Header('Cache-Control', 'no-store')
  @Redirect()
  async open(@Param('code') code: string, @Req() request: Request) {
    const link = isCode(code) ? await this.linksService.findByCode(code) : null;
    if (!link) {
      throw new NotFoundException('Link not found');
    }
    // Express also sends HEAD requests here. They ask only for the headers, so
    // nobody is opening the page.
    if (request.method !== 'HEAD') {
      await this.clicksService.record(link, {
        referrer: request.get('referer'),
        userAgent: request.get('user-agent'),
      });
    }
    return { url: link.url, statusCode: HttpStatus.FOUND };
  }
}
