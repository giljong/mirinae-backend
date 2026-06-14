import { Module } from '@nestjs/common';
import { ClinicTypeResolver } from './clinic-type.resolver';
import { ClinicTypeService } from './clinic-type.service';
import { ClinicTypeController } from './clinic-type.controller';
import { FileService, PrismaService } from 'src/services';
import { IoredisModule } from '../ioredis/ioredis.module';

@Module({
  imports: [IoredisModule],
  providers: [
    ClinicTypeResolver,
    ClinicTypeService,
    PrismaService,
    FileService,
  ],
  controllers: [ClinicTypeController],
})
export class ClinicTypeModule {}
