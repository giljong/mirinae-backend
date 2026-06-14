import { Module } from '@nestjs/common';
import { PrismaService } from 'src/services';
import { HospitalScheduleResolver } from './hospital-schedule.resolver';
import { HospitalScheduleService } from './hospital-schedule.service';

@Module({
  providers: [HospitalScheduleResolver, HospitalScheduleService, PrismaService],
})
export class HospitalScheduleModule {}
