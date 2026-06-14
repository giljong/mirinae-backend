import { Module } from '@nestjs/common';
import { FileService, PrismaService } from 'src/services';
import { HospitalImageResolver } from './hospital-image.resolver';
import { HospitalImageService } from './hospital-image.service';
import { HospitalImageController } from './hospital-image.controller';
import { IoredisService } from '../ioredis/ioredis.service';

@Module({
  providers: [
    HospitalImageResolver,
    HospitalImageService,
    PrismaService,
    FileService,
    IoredisService,
  ],
  controllers: [HospitalImageController],
})
export class HospitalImageModule {}
