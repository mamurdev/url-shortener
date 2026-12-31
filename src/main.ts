import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  // This laptop only: until ticket 4, anyone who can connect can create links.
  await app.listen(process.env.PORT ?? 3000, '127.0.0.1');
}
await bootstrap();
