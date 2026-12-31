import {
  Controller,
  Get,
  Header,
  HttpStatus,
  NotFoundException,
  Param,
  Redirect,
} from '@nestjs/common';
import { isCode } from './code-generator.js';
import { LinksService } from './links.service.js';

@Controller()
export class RedirectController {
  constructor(private readonly linksService: LinksService) {}

  @Get(':code')
  @Header('Cache-Control', 'no-store')
  @Redirect()
  async open(@Param('code') code: string) {
    const link = isCode(code) ? await this.linksService.findByCode(code) : null;
    if (!link) {
      throw new NotFoundException('Link not found');
    }
    return { url: link.url, statusCode: HttpStatus.FOUND };
  }
}
