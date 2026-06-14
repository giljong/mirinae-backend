import { UseGuards } from '@nestjs/common';
import { Args, Context, Mutation, Query, Resolver } from '@nestjs/graphql';
import {
  CheckUser,
  CurrentUser,
  EnterpriseAdminAuthGuard,
  HospitalAdminAuthGuard,
  PlatformAdminAuthGuard,
  PlatformAdminRolesGuard,
  Roles,
  RolesGuard,
} from 'src/common';
import {
  EnterpriseAdmin,
  HospitalAdmin,
  PlatformAdmin,
  PlatformAdminRoles,
  Role,
  User,
} from 'src/models';
import {
  CreatePackageByAdminArgs,
  CreatePackageClassArgs,
  DeletePackageByAdminArgs,
  DeletePackageClassArgs,
  SeeComparePackageArgs,
  SeeEnterprisePackagesArgs,
  SeeHospitalPackagesArgs,
  SeePackageDetailArgs,
  SeePackagesByAdminArgs,
  SeePackagesByUserArgs,
  TogglePackageVisibleByAdminArgs,
  UpdatePackageByAdminArgs,
  UpdatePackageClassArgs,
  UpdatePackageVisibleByAdminArgs,
} from './dto/args';
import {
  ComparePackageOutput,
  SeeEnterprisePackagesOutput,
  SeeHospitalPackagesOutput,
  SeePackageDetailByAdminOutput,
  SeePackageDetailByUserOutput,
  SeePackagesByAdminOutput,
  SeePackagesByUserOutput,
} from './dto/output';
import { PackageService } from './package.service';

@Resolver()
export class PackageResolver {
  constructor(private readonly packageService: PackageService) {}

  // 패키지 목록 조회 (사용자)
  @Query(() => SeePackagesByUserOutput, {
    description: '패키지 목록 조회 (사용자)',
  })
  seePackagesByUser(
    @Args() data: SeePackagesByUserArgs,
    @CheckUser() user: User,
    @Context() ctx: any,
  ) {
    ctx.description = '패키지 목록 조회 (사용자)';
    return this.packageService.seePackagesByUser(data, user);
  }

  // 패키지 목록 조회 (관리자)
  @Query(() => SeePackagesByAdminOutput, {
    description: '패키지 목록 조회 (관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.READ_PACKAGE)
  seePackagesByAdmin(
    @Args() data: SeePackagesByAdminArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '패키지 목록 조회 (관리자)';
    return this.packageService.seePackagesByAdmin(data);
  }

  // 패키지 상세 조회 (회원)
  @Query(() => SeePackageDetailByUserOutput, {
    description: '패키지 상세 조회 (회원)',
  })
  seePackageDetailByUser(
    @Args() data: SeePackageDetailArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '패키지 상세 조회 (회원)';
    return this.packageService.seePackageDetail(data);
  }

  // 패키지 상세 조회 (관리자)
  @Query(() => SeePackageDetailByAdminOutput, {
    description: '패키지 상세 조회 (관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.READ_PACKAGE)
  seePackageDetailByAdmin(
    @Args() data: SeePackageDetailArgs,
    @CurrentUser() platformAdmin: PlatformAdmin,
    @Context() ctx: any,
  ) {
    ctx.description = '패키지 상세 조회 (관리자)';
    return this.packageService.seePackageDetail(
      data,
      platformAdmin.role,
      platformAdmin.id,
    );
  }

  @Query(() => SeePackageDetailByAdminOutput, {
    description: '패키지 상세 조회 (병원 관리자)',
  })
  @UseGuards(HospitalAdminAuthGuard, RolesGuard)
  @Roles(Role.HOSPITAL_ADMIN)
  seePackageDetailByHospitalAdmin(
    @Args() data: SeePackageDetailArgs,
    @CurrentUser() hospitalAdmin: HospitalAdmin,
    @Context() ctx: any,
  ) {
    ctx.description = '패키지 상세 조회 (병원 관리자)';
    return this.packageService.seePackageDetail(
      data,
      hospitalAdmin.role,
      hospitalAdmin.hospital.id,
    );
  }

  // 패키지 등록 (관리자)
  @Mutation(() => Boolean, {
    description: '패키지 등록 (관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.WRITE_PACKAGE)
  createPackageByAdmin(
    @Args() data: CreatePackageByAdminArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '패키지 등록 (관리자)';
    return this.packageService.createPackageByAdmin(data);
  }

  // 패키지 수정 (관리자)
  @Mutation(() => Boolean, {
    description: '패키지 수정 (관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.WRITE_PACKAGE)
  updatePackageByAdmin(
    @Args() data: UpdatePackageByAdminArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '패키지 수정 (관리자)';
    return this.packageService.updatePackageByAdmin(data);
  }

  // 패키지 삭제 (관리자)
  @Mutation(() => Boolean, {
    description: '패키지 삭제 (관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.WRITE_PACKAGE)
  deletePackageByAdmin(
    @Args() data: DeletePackageByAdminArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '패키지 삭제 (관리자)';
    return this.packageService.deletePackageByAdmin(data);
  }

  @Mutation(() => Boolean, {
    description: '패키지 일괄 예약 가능 여부 토글 (관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.WRITE_PACKAGE)
  togglePackageVisibleByAdmin(
    @Args() data: TogglePackageVisibleByAdminArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '패키지 일괄 예약 가능 여부 토글 (관리자)';
    return this.packageService.togglePackageVisibleByAdmin(data);
  }

  // 패키지 예약 가능 여부 수정 (관리자)
  @Mutation(() => Boolean, {
    description: '패키지 예약 가능 여부 수정 (관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.WRITE_PACKAGE)
  updatePackageVisibleByAdmin(
    @Args() data: UpdatePackageVisibleByAdminArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '패키지 예약 가능 여부 수정 (관리자)';
    return this.packageService.updatePackageVisibleByAdmin(data);
  }

  @Query(() => SeeHospitalPackagesOutput, {
    description: '특정 병원의 패키지 목록 조회',
  })
  seeHospitalPackages(
    @Args() data: SeeHospitalPackagesArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '특정 병원의 패키지 목록 조회';
    return this.packageService.seeHospitalPackages(data, null, null);
  }

  @Query(() => SeeHospitalPackagesOutput, {
    description: '특정 병원의 패키지 목록 조회 (병원 관리자)',
  })
  @UseGuards(HospitalAdminAuthGuard, RolesGuard)
  @Roles(Role.HOSPITAL_ADMIN)
  seeHospitalPackagesByHospitalAdmin(
    @Args() data: SeeHospitalPackagesArgs,
    @CurrentUser() hospitalAdmin: HospitalAdmin,
    @Context() ctx: any,
  ) {
    ctx.description = '특정 병원의 패키지 목록 조회 (병원 관리자)';
    return this.packageService.seeHospitalPackages(
      data,
      hospitalAdmin.hospital.id,
      hospitalAdmin.role,
    );
  }

  @Query(() => [SeeEnterprisePackagesOutput], {
    description: '특정 기업의 패키지 목록 조회',
  })
  seeEnterprisePackages(
    @Args() data: SeeEnterprisePackagesArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '특정 기업의 패키지 목록 조회';
    return this.packageService.seeEnterprisePackages(data, null);
  }

  @Query(() => [SeeEnterprisePackagesOutput], {
    description: '특정 기업의 패키지 목록 조회 (기업 관리자)',
  })
  @UseGuards(EnterpriseAdminAuthGuard, RolesGuard)
  @Roles(Role.ENTERPRISE_ADMIN)
  seeEnterprisePackagesByEnterpriseAdmin(
    @Args() data: SeeEnterprisePackagesArgs,
    @CurrentUser() enterpriseAdmin: EnterpriseAdmin,
    @Context() ctx: any,
  ) {
    ctx.description = '특정 기업의 패키지 목록 조회 (기업 관리자)';
    return this.packageService.seeEnterprisePackages(data, enterpriseAdmin.id);
  }

  // 패키지 검사 등록 (관리자)
  @Mutation(() => Boolean, {
    description: '패키지 검사 등록 (관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.WRITE_PACKAGE)
  createPackageClass(
    @Args() data: CreatePackageClassArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '패키지 검사 등록 (관리자)';
    return this.packageService.createPackageClass(data);
  }

  // 패키지 검사 수정 (관리자)
  @Mutation(() => Boolean, {
    description: '패키지 검사 수정 (관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.WRITE_PACKAGE)
  updatePackageClass(
    @Args() data: UpdatePackageClassArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '패키지 검사 수정 (관리자)';
    return this.packageService.updatePackageClass(data);
  }

  // 패키지 검사 삭제 (관리자)
  @Mutation(() => Boolean, {
    description: '패키지 검사 삭제 (관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.WRITE_PACKAGE)
  deletePackageClass(
    @Args() data: DeletePackageClassArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '패키지 검사 삭제 (관리자)';
    return this.packageService.deletePackageClass(data);
  }

  @Query(() => [ComparePackageOutput], { description: '패키지 간 비교' })
  seeComparePackage(@Args() data: SeeComparePackageArgs, @Context() ctx: any) {
    ctx.description = '패키지 간 비교';
    return this.packageService.seeComparePackage(data);
  }
}
