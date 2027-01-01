import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Click, ClickSchema } from './click.schema.js';
import { ClicksService } from './clicks.service.js';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Click.name, schema: ClickSchema }]),
  ],
  providers: [ClicksService],
  exports: [ClicksService],
})
export class ClicksModule {}
