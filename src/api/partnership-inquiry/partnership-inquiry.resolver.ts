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
  ConfirmPartnershipInquiryByAdminArgs,
  CreatePartnershipInquiryArgs,
  SeePartnershipInquiriesByAdminArgs,
  UpdatePartnershipInquiryMemoByAdminArgs,
} from './dto/args';
import { SeePartnershipInquiriesByAdminOutput } from './dto/output';
import { PartnershipInquiryService } from './partnership-inquiry.service';

@Resolver()
export class PartnershipInquiryResolver {
  constructor(
    private readonly partnershipInquiryService: PartnershipInquiryService,
    @Inject('PUB_SUB') private readonly pubSub: PubSub,
  ) {}

  @Query(() => Int, {
    description: '제휴 문의 미답변 개수 조회 (관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard)
  @Roles(Role.PLATFORM_ADMIN)
  seeCountNotConfirmedPartnershipInquiry(@Context() ctx: any) {
    ctx.description = '제휴 문의 미답변 개수 조회 (관리자)';
    return this.partnershipInquiryService.seeCountNotConfirmedPartnershipInquiry();
  }

  @Query(() => SeePartnershipInquiriesByAdminOutput, {
    description: '제휴 문의 목록 조회 (관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.READ_PARTNERSHIP_INQUIRY)
  seePartnershipInquiriesByAdmin(
    @Args() data: SeePartnershipInquiriesByAdminArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '제휴 문의 목록 조회 (관리자)';
    return this.partnershipInquiryService.seePartnershipInquiriesByAdmin(data);
  }

  @Mutation(() => Boolean, {
    description: '제휴문의 생성 (사용자)',
  })
  async createPartnershipInquiry(
    @Args() data: CreatePartnershipInquiryArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '제휴문의 생성 (사용자)';
    await this.partnershipInquiryService.createPartnershipInquiry(data);

    this.partnershipInquiryService
      .seeCountNotConfirmedPartnershipInquiry()
      .then((count) =>
        this.pubSub.publish('seeCountNotConfirmedPartnershipInquirySub', count),
      );

    return true;
  }

  @Mutation(() => Boolean, {
    description: '제휴문의 확인 (관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.WRITE_PARTNERSHIP_INQUIRY)
  async confirmPartnershipInquiryByAdmin(
    @Args() data: ConfirmPartnershipInquiryByAdminArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '제휴문의 확인 (관리자)';
    await this.partnershipInquiryService.confirmPartnershipInquiryByAdmin(data);

    this.partnershipInquiryService
      .seeCountNotConfirmedPartnershipInquiry()
      .then((count) =>
        this.pubSub.publish('seeCountNotConfirmedPartnershipInquirySub', count),
      );

    return true;
  }

  @Mutation(() => Boolean, {
    description: '제휴문의 문의 진행사항 수정 (관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.WRITE_PARTNERSHIP_INQUIRY)
  updatePartnershipInquiryMemoByAdmin(
    @Args() data: UpdatePartnershipInquiryMemoByAdminArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '제휴문의 문의 진행사항 수정 (관리자)';
    return this.partnershipInquiryService.updatePartnershipInquiryMemoByAdmin(
      data,
    );
  }
}
