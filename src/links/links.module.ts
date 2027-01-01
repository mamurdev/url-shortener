import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ClicksModule } from '../clicks/clicks.module.js';
import { CodeGenerator } from './code-generator.js';
import { Link, LinkSchema } from './link.schema.js';
import { LinksController } from './links.controller.js';
import { LinksService } from './links.service.js';
import { RedirectController } from './redirect.controller.js';

@Module({
  imports: [
    ClicksModule,
    MongooseModule.forFeature([{ name: Link.name, schema: LinkSchema }]),
  ],
  // Keep RedirectController last: GET /:code would catch other routes.
  controllers: [LinksController, RedirectController],
  providers: [LinksService, CodeGenerator],
})
export class LinksModule {}
