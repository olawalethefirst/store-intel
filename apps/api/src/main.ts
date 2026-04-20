import './load-env';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { configureApp } from './setup-app';

const PORT = process.env.API_PORT ?? 3001;

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  configureApp(app);
  await app.listen(PORT);
}
bootstrap()
  .then(() => {
    console.log('APP Started at port: ', PORT);
  })
  .catch(() => {
    console.log('Error bootstrapping API');
  });
