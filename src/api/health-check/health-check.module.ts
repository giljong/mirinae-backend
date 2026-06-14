import { Module } from '@nestjs/common';
import { TerminusModule } from '@nestjs/terminus';
import { PrismaService } from 'src/services';
import { HealthCheckController } from './health-check.controller';
import { PrismaOrmHealthIndicator } from './prisma-health-indicator';

@Module({
  imports: [TerminusModule],
  controllers: [HealthCheckController],
  providers: [PrismaOrmHealthIndicator, PrismaService],
})
export class HealthCheckModule {}
