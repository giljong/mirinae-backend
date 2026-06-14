import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { PrismaService } from 'src/services';
import { BizmsgModule } from '../bizmsg/bizmsg.module';
import { CounselModule } from '../counsel/counsel.module';
import { IamportModule } from '../iamport/iamport.module';
import { IoredisModule } from '../ioredis/ioredis.module';
import { CounselStatusResolver } from './counsel-status.resolver';
import { CounselStatusService } from './counsel-status.service';

@Module({
  imports: [
    BizmsgModule,
    IoredisModule,
    IamportModule,
    HttpModule,
    CounselModule,
  ],
  providers: [CounselStatusResolver, CounselStatusService, PrismaService],
})
export class CounselStatusModule {}
