import { UseGuards } from '@nestjs/common';
import { Args, Context, Mutation, Query, Resolver } from '@nestjs/graphql';
import { FileUpload, GraphQLUpload } from 'graphql-upload';
import {
  PlatformAdminAuthGuard,
  PlatformAdminRolesGuard,
  Roles,
  RolesGuard,
} from 'src/common';
import { ClinicType, PlatformAdminRoles, Role } from 'src/models';
import { ClinicTypeService } from './clinic-type.service';
import {
  CreateClinicTypeArgs,
  DeleteClinicTypeArgs,
  SeeHospitalClinicTypesArgs,
  UpdateClinicTypeArgs,
  UpdateClinicTypeIndexArgs,
  UpdateHospitalClinicTypesArgs,
} from './dto/args';
import { SeeHospitalClinicTypesOutput } from './dto/output';

@Resolver()
export class ClinicTypeResolver {
  constructor(private readonly clinicTypeService: ClinicTypeService) {}

  @Query(() => [ClinicType], { description: '진료 항목 목록 조회' })
  seeClinicTypes(@Context() ctx: any) {
    ctx.description = '진료 항목 목록 조회';
    return this.clinicTypeService.seeClinicTypes();
  }

  @Mutation(() => Boolean, {
    description: '진료 항목 생성 (관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.WRITE_HOSPITAL)
  createClinicType(
    @Args() data: CreateClinicTypeArgs,
    @Args({
      name: 'imageFile',
      type: () => GraphQLUpload,
      description: '진료 항목 이미지 파일',
    })
    imageFile: FileUpload,
    @Context() ctx: any,
  ) {
    ctx.description = '진료 항목 생성 (관리자)';
    return this.clinicTypeService.createClinicType(data, imageFile);
  }

  @Mutation(() => Boolean, {
    description: '진료 항목 수정 (관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.WRITE_HOSPITAL)
  updateClinicType(
    @Args() data: UpdateClinicTypeArgs,
    @Args({
      name: 'imageFile',
      type: () => GraphQLUpload,
      description: '진료 항목 이미지 파일',
      nullable: true,
    })
    imageFile: FileUpload,
    @Context() ctx: any,
  ) {
    ctx.description = '진료 항목 수정 (관리자)';
    return this.clinicTypeService.updateClinicType(data, imageFile);
  }

  @Mutation(() => Boolean, {
    description: '진료 항목 삭제 (관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.WRITE_HOSPITAL)
  deleteClinicType(@Args() data: DeleteClinicTypeArgs, @Context() ctx: any) {
    ctx.description = '진료 항목 삭제 (관리자)';
    return this.clinicTypeService.deleteClinicType(data);
  }

  @Query(() => [SeeHospitalClinicTypesOutput], {
    description: '병원별 진료 항목 조회',
  })
  seeHospitalClinicTypes(
    @Args() data: SeeHospitalClinicTypesArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '병원별 진료 항목 조회';
    return this.clinicTypeService.seeHospitalClinicTypes(data);
  }

  @Mutation(() => Boolean, {
    description: '병원별 진료 항목 수정 (관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.WRITE_HOSPITAL)
  updateHospitalClinicTypes(
    @Args() data: UpdateHospitalClinicTypesArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '병원별 진료 항목 수정 (관리자)';
    return this.clinicTypeService.updateHospitalClinicTypes(data);
  }

  @Mutation(() => Boolean, {
    description: '진료항목 순서 수정 (관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.WRITE_HOSPITAL)
  updateClinicTypeIndex(
    @Args() data: UpdateClinicTypeIndexArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '진료항목 순서 수정 (관리자)';
    return this.clinicTypeService.updateClinicTypeIndex(data);
  }
}
