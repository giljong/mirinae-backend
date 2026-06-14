import { Module } from '@nestjs/common';
import { PrismaService } from 'src/services';
import { IamportModule } from '../iamport/iamport.module';
import { PaymentResolver } from './payment.resolver';
import { PaymentService } from './payment.service';

@Module({
  imports: [IamportModule],
  providers: [PrismaService, PaymentService, PaymentResolver],
  exports: [PaymentService],
})
export class PaymentModule {}
