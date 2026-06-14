import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { graphqlUploadExpress } from 'graphql-upload';
import { AppModule } from './app.module';
import * as cookieParser from 'cookie-parser';
import { PrismaService } from './services';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const prisma = app.get(PrismaService);
  await prisma.enableShutdownHooks(app);
  const configService = app.get(ConfigService);

  if (process.env.NODE_ENV === 'dev') {
    const config = new DocumentBuilder()
      .setTitle('건강검진 플랫폼 API')
      .setDescription('API 명세서')
      .setVersion('1.0')
      .addBearerAuth({ type: 'http', scheme: 'bearer', bearerFormat: 'JWT' })
      .build();

    const document = SwaggerModule.createDocument(app, config);

    SwaggerModule.setup('api', app, document);
  }

  app.enableCors({
    origin: [
      'http://10.10.200.140:3500',
      'http://10.10.200.140:3600',
      'http://192.168.1.169:3500',
      'http://localhost:3500',
      'http://localhost:3000',
      'http://127.0.0.1:3000',
      'http://localhost:3001',
      'http://localhost:3002',
      'http://localhost:3003',
      'http://10.10.200.141:3000', // acms
      'http://10.10.200.141:3001', // hcms
      'http://10.10.200.141:3002', // bcms
      'http://10.10.220.14:3002',
      'https://capone.lawdians.com',
      'https://mirinecare.com',
      'https://www.mirinecare.com',
      'https://www.mirinecare.com:8080',
      'https://acms.mirinecare.com',
      'https://hcms.mirinecare.com',
      'https://bcms.mirinecare.com',
      'https://dev.mirinecare.com',
      'https://dev-cms.mirinecare.com',
      'http://10.10.220.11:3001',
    ],
    credentials: true,
  });

  app.use(cookieParser());

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: false, // TODO: 파일 업로드 스칼라 속성 미정의로 false 처리
      transform: true,
    }),
  );

  app.use(
    '/graphql',
    graphqlUploadExpress({ maxFileSize: 1024 * 1024 * 10, maxFiles: 10 }),
  );

  await app.listen(configService.get('PORT'), '0.0.0.0');
}
bootstrap();
