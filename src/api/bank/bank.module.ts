import { Module } from '@nestjs/common';
import { PrismaService } from 'src/services';
import { BankResolver } from './bank.resolver';
import { BankService } from './bank.service';

@Module({
  providers: [BankResolver, BankService, PrismaService],
})
export class BankModule {}
