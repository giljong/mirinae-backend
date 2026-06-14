import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { PrismaService } from 'src/services';
import { IamportModule } from '../iamport/iamport.module';
import { NationalCheckupModule } from '../national-checkup/national-checkup.module';
import { AccountResolver } from './account.resolver';
import { AccountService } from './account.service';

@Module({
  imports: [IamportModule, NationalCheckupModule, HttpModule],
  providers: [AccountResolver, AccountService, PrismaService],
})
export class AccountModule {}
