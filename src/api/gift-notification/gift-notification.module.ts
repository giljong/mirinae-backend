import { Module } from '@nestjs/common';
import { PrismaService } from 'src/services';
import { GiftNotificationResolver } from './gift-notification.resolver';
import { GiftNotificationService } from './gift-notification.service';

@Module({
  providers: [GiftNotificationResolver, GiftNotificationService, PrismaService],
})
export class GiftNotificationModule {}
