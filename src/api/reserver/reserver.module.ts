import { Module } from '@nestjs/common';
import { PrismaService, RsaService } from 'src/services';
import { BizmsgModule } from '../bizmsg/bizmsg.module';
import { IoredisModule } from '../ioredis/ioredis.module';
import { ReserverResolver } from './reserver.resolver';
import { ReserverService } from './reserver.service';

@Module({
  imports: [BizmsgModule, IoredisModule],
  providers: [ReserverResolver, ReserverService, PrismaService, RsaService],
})
export class ReserverModule {}
