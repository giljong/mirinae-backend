import { Module } from '@nestjs/common';
import { FileService, PrismaService } from 'src/services';
import { IoredisModule } from '../ioredis/ioredis.module';
import { HospitalResolver } from './hospital.resolver';
import { HospitalService } from './hospital.service';

@Module({
  imports: [IoredisModule],
  providers: [HospitalResolver, HospitalService, PrismaService, FileService],
})
export class HospitalModule {}
