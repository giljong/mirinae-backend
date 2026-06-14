import { Controller, Get, Inject } from '@nestjs/common';
import {
  HealthCheckService,
  HttpHealthIndicator,
  HealthCheck,
} from '@nestjs/terminus';
import { PrismaOrmHealthIndicator } from './prisma-health-indicator';

@Controller('health')
export class HealthCheckController {
  constructor(
    private healthCheckService: HealthCheckService,
    private httpHealthService: HttpHealthIndicator,
    @Inject(PrismaOrmHealthIndicator)
    private prismaIndicator: PrismaOrmHealthIndicator,
  ) {}

  @Get()
  @HealthCheck()
  check() {
    return this.healthCheckService.check([
      () =>
        this.httpHealthService.pingCheck(
          '미리내검진',
          'https://www.mirinecare.com/',
        ),
      () => this.prismaIndicator.pingCheck('prisma Db'),
    ]);
  }
}
