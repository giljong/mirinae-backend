import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { IamportService } from './iamport.service';
import { IamportResolver } from './iamport.resolver';
import { IoredisModule } from '../ioredis/ioredis.module';

@Module({
  imports: [HttpModule, IoredisModule],
  providers: [IamportService, IamportResolver],
  exports: [IamportService],
})
export class IamportModule {}
