import { NestFactory } from '@nestjs/core';
import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const config = app.get(ConfigService);
  const port = config.get<number>('port', 3000);
  // await app.listen(port, '0.0.0.0');

  app.enableCors({
    origin: config.get<string>('cors.origin', '*'),
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    allowedHeaders: 'Content-Type, Accept, Authorization',
    credentials: true,
  });

  await app.listen(port);

  const logger = new Logger('Bootstrap');
  logger.log(`Aplicación Nest levantada en el puerto ${port}`);
}
bootstrap();
