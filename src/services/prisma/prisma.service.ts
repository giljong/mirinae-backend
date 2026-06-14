import { INestApplication, Injectable, Scope } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService {
  private static prisma: PrismaClient;
  constructor() {
    if (!PrismaService.prisma) {
      PrismaService.prisma = new PrismaClient();
    }
  }

  async enableShutdownHooks(app: INestApplication) {
    PrismaService.prisma.$on('beforeExit', async () => {
      await app.close();
    });
  }

  getInstance() {
    if (PrismaService.prisma === null || !PrismaService.prisma) {
      PrismaService.prisma = new PrismaClient();
    }
    return PrismaService.prisma;
  }
}
