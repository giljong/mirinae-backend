import { Module } from '@nestjs/common';
import { PrismaService } from 'src/services';
import { HospitalOfficeHourResolver } from './hospital-office-hour.resolver';
import { HospitalOfficeHourService } from './hospital-office-hour.service';

@Module({
  providers: [
    HospitalOfficeHourResolver,
    HospitalOfficeHourService,
    PrismaService,
  ],
})
export class HospitalOfficeHourModule {}
