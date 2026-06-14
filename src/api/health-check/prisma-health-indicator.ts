import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { HealthIndicator } from '@nestjs/terminus';
import { PrismaClient } from '@prisma/client';
import { PrismaService } from 'src/services';

@Injectable()
export class PrismaOrmHealthIndicator extends HealthIndicator {
  private readonly prisma: PrismaClient;
  constructor(private readonly prismaService: PrismaService) {
    super();
    this.prisma = this.prismaService.getInstance();
  }

  async pingCheck(databaseName: string): Promise<any> {
    try {
      await this.prisma.$queryRaw`SELECT 1`;
      return this.getStatus(databaseName, true);
    } catch (e) {
      throw new InternalServerErrorException('Prisma check failed', e);
    }
  }
}
