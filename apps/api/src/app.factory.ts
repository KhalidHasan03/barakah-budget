import 'reflect-metadata';
import type { INestApplication, LoggerService, LogLevel } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import type { ApiEnv } from './config/env.schema.js';

export async function createApp(
  env: ApiEnv,
  logger?: LoggerService | LogLevel[] | false,
): Promise<INestApplication> {
  const app = await NestFactory.create(AppModule.register(env), { logger });
  app.setGlobalPrefix('api');
  app.enableCors({ origin: env.CORS_ORIGIN });
  app.enableShutdownHooks();
  return app;
}
