import { Module } from '@nestjs/common';
import { PrismaService } from 'src/services';
import { IoredisModule } from '../ioredis/ioredis.module';
import { CheckupSmallTypeResolver } from './checkup-small-type.resolver';
import { CheckupSmallTypeService } from './checkup-small-type.service';

@Module({
  imports: [IoredisModule],
  providers: [CheckupSmallTypeResolver, CheckupSmallTypeService, PrismaService],
})
export class CheckupSmallTypeModule {}
