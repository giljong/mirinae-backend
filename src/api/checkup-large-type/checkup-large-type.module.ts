import { Module } from '@nestjs/common';
import { PrismaService } from 'src/services';
import { IoredisModule } from '../ioredis/ioredis.module';
import { CheckupLargeTypeResolver } from './checkup-large-type.resolver';
import { CheckupLargeTypeService } from './checkup-large-type.service';

@Module({
  imports: [IoredisModule],
  providers: [CheckupLargeTypeResolver, CheckupLargeTypeService, PrismaService],
})
export class CheckupLargeTypeModule {}
