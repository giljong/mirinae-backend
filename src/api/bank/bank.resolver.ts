import { Query, Resolver } from '@nestjs/graphql';
import { Bank } from 'src/models';
import { BankService } from './bank.service';

@Resolver()
export class BankResolver {
  constructor(private readonly bankService: BankService) {}

  @Query(() => [Bank], { description: '은행 목록 조회' })
  seeBanks() {
    return this.bankService.seeBanks();
  }
}
