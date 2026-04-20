import '../src/load-env';
import { NestFactory } from '@nestjs/core';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { writeFileSync, mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { AppModule } from '../src/app.module';
import { configureApp } from '../src/setup-app';

async function generate() {
  const app = await NestFactory.create(AppModule, { logger: false });

  try {
    configureApp(app);

    const config = new DocumentBuilder()
      .setTitle('API')
      .setDescription('Backend-generated OpenAPI contract')
      .setVersion(process.env.API_VERSION ?? '')
      .addBearerAuth()
      .build();

    const document = SwaggerModule.createDocument(app, config);

    const outputPath = resolve(process.cwd(), 'openapi/openapi.json');
    mkdirSync(dirname(outputPath), { recursive: true });
    writeFileSync(outputPath, JSON.stringify(document, null, 2), 'utf8');
  } finally {
    await app.close();
  }
}

generate().catch((error) => {
  console.error('Failed to generate OpenAPI document', error);
  process.exit(1);
});
