import { NestFactory } from '@nestjs/core';
import { ValidationPipe, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AppModule } from './app.module';
import * as cookieParser from 'cookie-parser';

async function bootstrap() {
  const logger = new Logger('Bootstrap');

  const app = await NestFactory.create(AppModule, {
    logger: ['error', 'warn', 'log', 'debug', 'verbose'],
  });

  // Get configuration
  const configService = app.get(ConfigService);
  const port = configService.get<number>('port');
  const frontendUrls = configService.get<string[]>('frontend.urls');
  const apiVersion = configService.get<string>('api.version');

  // Global prefix for API versioning
  app.setGlobalPrefix(`api/${apiVersion}`);

  // CORS configuration
  app.enableCors({
    origin: frontendUrls,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Cookie'],
  });

  // Cookie parser
  app.use(cookieParser());

  // Global validation pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // Strip properties that don't have decorators
      forbidNonWhitelisted: true, // Throw error if non-whitelisted properties exist
      transform: true, // Automatically transform payloads to DTO instances
      transformOptions: {
        enableImplicitConversion: true, // Automatically convert types
      },
    }),
  );

  // Start server
  await app.listen(port);

  logger.log(
    `🚀 Application is running on: http://localhost:${port}/api/${apiVersion}`,
  );
  logger.log(
    `📝 Health check available at: http://localhost:${port}/api/${apiVersion}/health`,
  );
  logger.log(`🌍 Environment: ${configService.get('nodeEnv')}`);
}

bootstrap();
