import { Module } from '@nestjs/common';
import { PrismaService } from 'src/services';
import { ClinicDeviceResolver } from './clinic-device.resolver';
import { ClinicDeviceService } from './clinic-device.service';

@Module({
  providers: [ClinicDeviceResolver, ClinicDeviceService, PrismaService],
})
export class ClinicDeviceModule {}
