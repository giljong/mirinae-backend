import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { PrismaService, RsaService } from 'src/services';
import { IoredisModule } from '../ioredis/ioredis.module';
import { NationalCheckupResolver } from './national-checkup.resolver';
import { NationalCheckupService } from './national-checkup.service';

@Module({
  imports: [IoredisModule, HttpModule],
  providers: [
    NationalCheckupResolver,
    NationalCheckupService,
    PrismaService,
    RsaService,
  ],
  exports: [NationalCheckupService],
})
export class NationalCheckupModule {}
