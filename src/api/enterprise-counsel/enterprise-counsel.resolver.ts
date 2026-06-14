import { Inject, UseGuards } from '@nestjs/common';
import { Args, Context, Int, Mutation, Query, Resolver } from '@nestjs/graphql';
import { PubSub } from 'graphql-subscriptions';
import {
  PlatformAdminAuthGuard,
  PlatformAdminRolesGuard,
  Roles,
  RolesGuard,
} from 'src/common';
import { PlatformAdminRoles, Role } from 'src/models';
import {
  ConfirmEnterpriseCounselByAdminArgs,
  CreateEnterpriseCounselByUserArgs,
  SeeEnterpriseCounselsByAdminArgs,
  UpdateEnterpriseCounselMemoByAdminArgs,
} from './dto/args';
import { SeeEnterpriseCounselsByAdminOutput } from './dto/output';
import { EnterpriseCounselService } from './enterprise-counsel.service';

@Resolver()
export class EnterpriseCounselResolver {
  constructor(
    private readonly enterpriseCounselService: EnterpriseCounselService,
    @Inject('PUB_SUB') private readonly pubSub: PubSub,
  ) {}

  @Query(() => Int, {
    description: '기업/단체 검진 문의 미확인 개수 조회 (관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard)
  @Roles(Role.PLATFORM_ADMIN)
  seeCountNotConfirmedEnterpriseCounsel(@Context() ctx: any) {
    ctx.description = '기업/단체 검진 문의 미확인 개수 조회 (관리자)';
    return this.enterpriseCounselService.seeCountNotConfirmedEnterpriseCounsel();
  }

  @Query(() => SeeEnterpriseCounselsByAdminOutput, {
    description: '기업/단체 검진 문의 목록 조회 (관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.READ_ENTERPRISE)
  seeEnterpriseCounselsByAdmin(
    @Args() data: SeeEnterpriseCounselsByAdminArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '기업/단체 검진 문의 목록 조회 (관리자)';
    return this.enterpriseCounselService.seeEnterpriseCounselsByAdmin(data);
  }

  @Mutation(() => Boolean, {
    description: '기업/단체 검진 문의 생성 (사용자)',
  })
  async createEnterpriseCounselByUser(
    @Args() data: CreateEnterpriseCounselByUserArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '기업/단체 검진 문의 생성 (사용자)';
    await this.enterpriseCounselService.createEnterpriseCounselByUser(data);

    this.enterpriseCounselService
      .seeCountNotConfirmedEnterpriseCounsel()
      .then((count) =>
        this.pubSub.publish('seeCountNotConfirmedEnterpriseCounselSub', count),
      );

    return true;
  }

  @Mutation(() => Boolean, {
    description: '기업/단체 검진 문의 확인 (관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.WRITE_ENTERPRISE)
  async confirmEnterpriseCounselByAdmin(
    @Args() data: ConfirmEnterpriseCounselByAdminArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '기업/단체 검진 문의 확인 (관리자)';
    await this.enterpriseCounselService.confirmEnterpriseCounselByAdmin(data);

    this.enterpriseCounselService
      .seeCountNotConfirmedEnterpriseCounsel()
      .then((count) =>
        this.pubSub.publish('seeCountNotConfirmedEnterpriseCounselSub', count),
      );

    return true;
  }
  @Mutation(() => Boolean, {
    description: '기업/단체 검진 문의 문의 진행사항 수정 (관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.WRITE_ENTERPRISE)
  async updateEnterpriseCounselMemoByAdmin(
    @Args() data: UpdateEnterpriseCounselMemoByAdminArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '기업/단체 검진 문의 문의 진행사항 수정 (관리자)';
    return this.enterpriseCounselService.updateEnterpriseCounselMemoByAdmin(
      data,
    );
  }
}
