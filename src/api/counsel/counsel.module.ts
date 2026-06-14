import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { PrismaService } from 'src/services';
import { BizmsgModule } from '../bizmsg/bizmsg.module';
import { IamportModule } from '../iamport/iamport.module';
import { IoredisModule } from '../ioredis/ioredis.module';
import { PaymentService } from '../payment/payment.service';
import { CounselResolver } from './counsel.resolver';
import { CounselService } from './counsel.service';
import { CounselSubscription } from './counsel.subscription';

@Module({
  imports: [BizmsgModule, IoredisModule, IamportModule, HttpModule],
  providers: [
    CounselResolver,
    CounselService,
    CounselSubscription,
    PrismaService,
    PaymentService,
  ],
  exports: [CounselService],
})
export class CounselModule {}
