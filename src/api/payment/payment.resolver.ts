import { Args, Context, Mutation, Query, Resolver } from '@nestjs/graphql';
import {
  CurrentUser,
  EnterpriseAdminAuthGuard,
  HospitalAdminAuthGuard,
  PlatformAdminAuthGuard,
  PlatformAdminRolesGuard,
  Roles,
  RolesGuard,
  UserAuthGuard,
} from 'src/common';
import { PlatformAdmin, PlatformAdminRoles, Role, User } from 'src/models';
import { CreateWaitPaymentByUserArgs, SeePaymentByAdminArgs } from './dto/args';
import { PaymentService } from './payment.service';
import { UseGuards } from '@nestjs/common';
import { SeePaymentByOutput } from './dto/output';

@Resolver()
export class PaymentResolver {
  constructor(private readonly paymentservice: PaymentService) {}

  @Mutation(() => String, { description: '주문번호 만들기' })
  @UseGuards(UserAuthGuard, RolesGuard)
  @Roles(Role.USER)
  createWaitPaymentByUser(
    @Args() data: CreateWaitPaymentByUserArgs,
    @CurrentUser() user: User,
    @Context() ctx: any,
  ) {
    ctx.description = '주문번호 만들기';
    return this.paymentservice.createWaitPaymentByUser(data, user.id);
  }

  @Query(() => SeePaymentByOutput, {
    description: '결제 내역 조회- 관리자',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.READ_SALES)
  seePaymentsByAdmin(
    @Args() data: SeePaymentByAdminArgs,
    @CurrentUser() PlatformAdmin: PlatformAdmin,
    @Context() ctx: any,
  ) {
    ctx.description = '결제 내역 조회- 관리자';
    return this.paymentservice.seePaymentsByAdmin(
      data,
      PlatformAdmin.id,
      PlatformAdmin.role,
    );
  }

  @Query(() => SeePaymentByOutput, {
    description: '결제 내역 조회- 병원 관리자',
  })
  @UseGuards(HospitalAdminAuthGuard, RolesGuard)
  @Roles(Role.HOSPITAL_ADMIN)
  seePaymentsByHospitalAdmin(
    @Args() data: SeePaymentByAdminArgs,
    @CurrentUser() PlatformAdmin: PlatformAdmin,
    @Context() ctx: any,
  ) {
    ctx.description = '결제 내역 조회- 병원 관리자';
    return this.paymentservice.seePaymentsByAdmin(
      data,
      PlatformAdmin.id,
      PlatformAdmin.role,
    );
  }

  @Query(() => SeePaymentByOutput, {
    description: '결제 내역 조회- 기업 관리자',
  })
  @UseGuards(EnterpriseAdminAuthGuard, RolesGuard)
  @Roles(Role.ENTERPRISE_ADMIN)
  seePaymentsByEnterpriseAdmin(
    @Args() data: SeePaymentByAdminArgs,
    @CurrentUser() PlatformAdmin: PlatformAdmin,
    @Context() ctx: any,
  ) {
    ctx.description = '결제 내역 조회- 기업 관리자';
    return this.paymentservice.seePaymentsByAdmin(
      data,
      PlatformAdmin.id,
      PlatformAdmin.role,
    );
  }
}
