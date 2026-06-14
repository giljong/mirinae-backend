import { Module } from '@nestjs/common';
import { FileService, PrismaService } from 'src/services';
import { HealthInfoResolver } from './health-info.resolver';
import { HealthInfoService } from './health-info.service';
import { HealthInfoController } from './health-info.controller';
import { IoredisModule } from '../ioredis/ioredis.module';

@Module({
  providers: [
    HealthInfoResolver,
    HealthInfoService,
    PrismaService,
    FileService,
  ],
  controllers: [HealthInfoController],
  imports: [IoredisModule],
})
export class HealthInfoModule {}
