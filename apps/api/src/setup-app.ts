import { INestApplication, RequestMethod } from '@nestjs/common';
import { ApiExceptionFilter } from './shared/api-exception.filter';
import { createApiValidationPipe } from './shared/validation/api-validation';

export function configureApp(app: INestApplication) {
  const webOrigin = process.env.WEB_ORIGIN ?? '';

  app.enableCors({
    origin: webOrigin,
    credentials: true,
    methods: ['GET', 'HEAD', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: [
      'Content-Type',
      'Accept',
      'Authorization',
      'Idempotency-Key',
    ],
  });

  app.setGlobalPrefix(process.env.API_VERSION_PREFIX ?? '', {
    exclude: [{ path: 'internal/health', method: RequestMethod.ALL }],
  });
  app.useGlobalPipes(createApiValidationPipe());
  app.useGlobalFilters(new ApiExceptionFilter());
}
