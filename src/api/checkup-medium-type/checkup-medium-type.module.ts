import { Module } from '@nestjs/common';
import { PrismaService } from 'src/services';
import { IoredisModule } from '../ioredis/ioredis.module';
import { CheckupMediumTypeResolver } from './checkup-medium-type.resolver';
import { CheckupMediumTypeService } from './checkup-medium-type.service';

@Module({
  imports: [IoredisModule],
  providers: [
    CheckupMediumTypeResolver,
    CheckupMediumTypeService,
    PrismaService,
  ],
})
export class CheckupMediumTypeModule {}
