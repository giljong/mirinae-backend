import { UseGuards } from '@nestjs/common';
import { Args, Mutation, Query, Resolver } from '@nestjs/graphql';
import { CurrentUser, UserAuthGuard } from 'src/common';
import { Account, User } from 'src/models';
import { AccountService } from './account.service';
import {
  CreateAccountByUserArgs,
  DeleteAccountByUserArgs,
  UpdateAccountByUserArgs,
} from './dto/args';

@Resolver()
export class AccountResolver {
  constructor(private readonly accountService: AccountService) {}

  @Query(() => Account, { description: '계좌 조회', nullable: true })
  @UseGuards(UserAuthGuard)
  seeAccountByUser(@CurrentUser() user: User) {
    return this.accountService.seeAccountByUser(user.id);
  }

  @Mutation(() => Boolean, { description: '계좌 등록' })
  @UseGuards(UserAuthGuard)
  createAccountByUser(
    @Args() data: CreateAccountByUserArgs,
    @CurrentUser() user: User,
  ) {
    return this.accountService.createAccountByUser(data, user.id);
  }

  @Mutation(() => Boolean, { description: '계좌 수정' })
  @UseGuards(UserAuthGuard)
  updateAccountByUser(
    @Args() data: UpdateAccountByUserArgs,
    @CurrentUser() user: User,
  ) {
    return this.accountService.updateAccountByUser(data, user.id);
  }

  @Mutation(() => Boolean, { description: '계좌 삭제' })
  @UseGuards(UserAuthGuard)
  deleteAccountByUser(
    @Args() data: DeleteAccountByUserArgs,
    @CurrentUser() user: User,
  ) {
    return this.accountService.deleteAccountByUser(data, user.id);
  }
}
