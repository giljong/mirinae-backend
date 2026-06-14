import { Module } from '@nestjs/common';
import { PrismaService } from 'src/services';
import { UserModule } from '../user/user.module';
import { StatsResolver } from './stats.resolver';
import { StatsService } from './stats.service';

@Module({
  providers: [StatsResolver, StatsService, PrismaService],
  imports: [UserModule],
})
export class StatsModule {}
