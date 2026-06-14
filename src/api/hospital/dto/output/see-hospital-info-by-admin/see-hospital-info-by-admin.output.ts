import { Field, Int, ObjectType } from '@nestjs/graphql';
import {
  CheckupMediumType,
  CheckupSmallType,
  ClinicDevice,
  ClinicType,
  Hospital,
  HospitalImage,
  HospitalOfficeHour,
  Package,
} from 'src/models';

@ObjectType({
  description: '병원별 상세 정보 조회 (관리자) output - 진료 여부',
})
class ClinicTypeOnSeeHospitalInfoByAdminOutput extends ClinicType {
  @Field({ description: '진료 여부' })
  isActive: boolean;
}

@ObjectType({
  description: '병원별 상세 정보 조회 (관리자) output - 의료 장비',
})
class ClinicDeviceOnSeeHospitalInfoByAdminOutput extends ClinicDevice {
  @Field({ description: '의료 장비' })
  isActive: boolean;
}

@ObjectType({ description: '패키지 상세 조회 (회원) output' })
class ListOnSeeHospitalInfoByAdminOutput extends CheckupMediumType {
  @Field(() => [CheckupSmallType], { description: '검진 세부 항목' })
  checkupSmallTypes: CheckupSmallType[];
}

@ObjectType({ description: '패키지 상세 조회 (회원) output' })
class AddListOnSeeHospitalInfoByAdminOutput extends CheckupMediumType {
  @Field(() => [CheckupSmallType], { description: '검진 세부 항목' })
  checkupSmallTypes: CheckupSmallType[];

  @Field({ description: '가격' })
  price: string;
}

@ObjectType({
  description: '상담 상세 조회 (관리자) output - 기본 검사',
})
class DefaultBasePackageOnSeeHospitalInfoByAdminOutput {
  @Field(() => Int, { description: '검사 ID' })
  id: number;

  @Field({ description: '검진명' })
  name: string;

  @Field(() => [ListOnSeeHospitalInfoByAdminOutput], {
    description: '검진 세부 항목들',
  })
  lists: ListOnSeeHospitalInfoByAdminOutput[];
}

@ObjectType({
  description: '상담 상세 조회 (관리자) output - 선택 검사',
})
class DefaultChoicePackageOnSeeHospitalInfoByAdminOutput {
  @Field(() => Int, { description: '검사 ID' })
  id: number;

  @Field({ description: '검진명' })
  name: string;

  @Field(() => Int, { description: '필수 선택 개수' })
  requiredChoiceCount: number;

  @Field(() => [ListOnSeeHospitalInfoByAdminOutput], {
    description: '검진 세부 항목들',
  })
  lists: ListOnSeeHospitalInfoByAdminOutput[];
}

@ObjectType({
  description: '상담 상세 조회 (관리자) output - 추가 검사',
})
class DefaultAddPackageOnSeeHospitalInfoByAdminOutput {
  @Field(() => Int, { description: '검사 ID' })
  id: number;

  @Field({ description: '검진명' })
  name: string;

  @Field(() => [AddListOnSeeHospitalInfoByAdminOutput], {
    description: '검진 세부 항목들',
  })
  lists: AddListOnSeeHospitalInfoByAdminOutput[];
}

@ObjectType({ description: '병원별 상세 정보 조회 (관리자) output - 패키지' })
class PackageOnSeeHospitalInfoByAdminOutput extends Package {
  @Field(() => [DefaultBasePackageOnSeeHospitalInfoByAdminOutput], {
    description: '기본 검사들',
  })
  bases: DefaultBasePackageOnSeeHospitalInfoByAdminOutput[];

  @Field(() => [DefaultChoicePackageOnSeeHospitalInfoByAdminOutput], {
    description: '선택 검사들',
  })
  choices: DefaultChoicePackageOnSeeHospitalInfoByAdminOutput[];

  @Field(() => [DefaultAddPackageOnSeeHospitalInfoByAdminOutput], {
    description: '추가 검사들',
    nullable: true,
  })
  adds: DefaultAddPackageOnSeeHospitalInfoByAdminOutput[];
}

@ObjectType({ description: '병원별 상세 정보 조회 (관리자) output' })
export class SeeHospitalInfoByAdminOutput extends Hospital {
  @Field(() => [HospitalImage], { description: '병원 이미지들' })
  hospitalImages: HospitalImage[];

  @Field(() => HospitalOfficeHour, { description: '진료 시간', nullable: true })
  hospitalOfficeHour?: HospitalOfficeHour;

  @Field(() => [ClinicTypeOnSeeHospitalInfoByAdminOutput], {
    description: '진료 항목들',
  })
  clinicTypes: ClinicTypeOnSeeHospitalInfoByAdminOutput[];

  @Field(() => [ClinicDeviceOnSeeHospitalInfoByAdminOutput], {
    description: '의료 장비들',
  })
  clinicDevices: ClinicDeviceOnSeeHospitalInfoByAdminOutput[];

  @Field(() => [PackageOnSeeHospitalInfoByAdminOutput], {
    description: '패키지들',
  })
  packages: PackageOnSeeHospitalInfoByAdminOutput[];
}
