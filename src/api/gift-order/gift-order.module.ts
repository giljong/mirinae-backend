import { Module } from '@nestjs/common';
import { PrismaService } from 'src/services';
import { IamportModule } from '../iamport/iamport.module';
import { IoredisModule } from '../ioredis/ioredis.module';
import { GiftOrderResolver } from './gift-order.resolver';
import { GiftOrderService } from './gift-order.service';

@Module({
  imports: [IamportModule, IoredisModule],
  providers: [GiftOrderResolver, GiftOrderService, PrismaService],
})
export class GiftOrderModule {}
