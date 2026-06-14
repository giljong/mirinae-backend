import { Module } from '@nestjs/common';
import { PrismaService } from 'src/services';
import { SiDoResolver } from './si-do.resolver';
import { SiDoService } from './si-do.service';

@Module({
  providers: [SiDoResolver, SiDoService, PrismaService],
})
export class SiDoModule {}
