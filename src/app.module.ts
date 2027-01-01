import { Module, StandardSchemaValidationPipe } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_PIPE } from '@nestjs/core';
import { MongooseModule } from '@nestjs/mongoose';
import { validateEnv } from './env.validation.js';
import { LinksModule } from './links/links.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, validate: validateEnv }),
    MongooseModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        uri: config.getOrThrow<string>('MONGODB_URI'),
        // Don't accept requests before the unique index on codes exists.
        waitForModelInit: true,
      }),
    }),
    // Keep this last: it contains GET /:code, which would catch other routes.
    LinksModule,
  ],
  providers: [
    // Checks every parameter that has a schema. It's here and not in main.ts,
    // so the tests use it too.
    { provide: APP_PIPE, useClass: StandardSchemaValidationPipe },
  ],
})
export class AppModule {}
