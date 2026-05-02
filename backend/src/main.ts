import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { IoAdapter } from '@nestjs/platform-socket.io';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.enableCors({
    origin: [
      process.env.FRONTEND_URL || 'http://localhost:5173',
      process.env.ADMIN_URL || 'http://localhost:5174',
    ],
    credentials: true,
  });

  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  app.useWebSocketAdapter(new IoAdapter(app));
  app.setGlobalPrefix('api');

  const swaggerConfig = new DocumentBuilder()
    .setTitle('Fraud Detection API')
    .setDescription('SecurePay hybrid fraud detection system — Rule engine + XGBoost + GAT')
    .setVersion('1.0')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('api/docs', app, document);

  const port = process.env.PORT || 3000;
  await app.listen(port);

  const frontendUrl  = process.env.FRONTEND_URL  || 'http://localhost:5173';
  const adminUrl     = process.env.ADMIN_URL      || 'http://localhost:5174';
  const aiServiceUrl = process.env.AI_SERVICE_URL || 'http://localhost:8000';

  console.log('\n┌─────────────────────────────────────────────────┐');
  console.log('│       FRAUD DETECTION SYSTEM — Running           │');
  console.log('├─────────────────────────────────────────────────┤');
  console.log(`│  Backend API      →  http://localhost:${port}/api      │`);
  console.log(`│  Swagger Docs     →  http://localhost:${port}/api/docs │`);
  console.log(`│  Frontend App     →  ${frontendUrl}          │`);
  console.log(`│  Admin Dashboard  →  ${adminUrl}          │`);
  console.log(`│  AI Service       →  ${aiServiceUrl}      │`);
  console.log('├─────────────────────────────────────────────────┤');
  console.log('│  Database         →  localhost:5433              │');
  console.log('│  DB Name          →  fraud_detection             │');
  console.log('└─────────────────────────────────────────────────┘\n');
}
bootstrap();
