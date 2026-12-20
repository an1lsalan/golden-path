import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import type { NestApplicationOptions } from '@nestjs/common';
import { AppModule } from './app.module';

// Zentrale Stelle für App-Härtung, damit main.ts und Tests dieselbe Konfiguration nutzen.
// TODO Woche 7–8: helmet, ValidationPipe (whitelist), Rate Limiting, CORS-Allowlist.
export async function createApp(options?: NestApplicationOptions) {
  const app = await NestFactory.create(AppModule, options);
  app.getHttpAdapter().getInstance().disable('x-powered-by');
  app.enableShutdownHooks();
  return app;
}
