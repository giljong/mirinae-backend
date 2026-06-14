import { Field, Int, ObjectType } from '@nestjs/graphql';
import {
  CheckupMediumType,
  CheckupSmallType,
  ClinicDevice,
  ClinicType,
  Event,
  Hospital,
  HospitalImage,
  HospitalOfficeHour,
  Package,
} from 'src/models';

@ObjectType({ description: '병원별 상세 정보 조회 output - 진료 여부' })
class ClinicTypeOnSeeHospitalInfoOutput extends ClinicType {
  @Field({ description: '진료 여부' })
  isActive: boolean;
}

@ObjectType({ description: '패키지 상세 조회 (회원) output' })
class ListOnSeeHospitalInfoOutput extends CheckupMediumType {
  @Field(() => [CheckupSmallType], { description: '검진 세부 항목' })
  checkupSmallTypes: CheckupSmallType[];
}

@ObjectType({ description: '패키지 상세 조회 (회원) output' })
class AddListOnSeeHospitalInfoOutput extends CheckupMediumType {
  @Field(() => [CheckupSmallType], { description: '검진 세부 항목' })
  checkupSmallTypes: CheckupSmallType[];

  @Field({ description: '가격' })
  price: string;
}

@ObjectType({
  description: '상담 상세 조회 (관리자) output - 기본 검사',
})
class DefaultBasePackageOnSeeHospitalInfoOutput {
  @Field(() => Int, { description: '검사 ID' })
  id: number;

  @Field({ description: '검진명' })
  name: string;

  @Field(() => [ListOnSeeHospitalInfoOutput], {
    description: '검진 세부 항목들',
  })
  lists: ListOnSeeHospitalInfoOutput[];
}

@ObjectType({
  description: '상담 상세 조회 (관리자) output - 선택 검사',
})
class DefaultChoicePackageOnSeeHospitalInfoOutput {
  @Field(() => Int, { description: '검사 ID' })
  id: number;

  @Field({ description: '검진명' })
  name: string;

  @Field(() => Int, { description: '필수 선택 개수' })
  requiredChoiceCount: number;

  @Field(() => [ListOnSeeHospitalInfoOutput], {
    description: '검진 세부 항목들',
  })
  lists: ListOnSeeHospitalInfoOutput[];
}

@ObjectType({
  description: '상담 상세 조회 (관리자) output - 추가 검사',
})
class DefaultAddPackageOnSeeHospitalInfoOutput {
  @Field(() => Int, { description: '검사 ID' })
  id: number;

  @Field({ description: '검진명' })
  name: string;

  @Field(() => [AddListOnSeeHospitalInfoOutput], {
    description: '검진 세부 항목들',
  })
  lists: AddListOnSeeHospitalInfoOutput[];
}

@ObjectType({ description: '병원별 상세 정보 조회 output - 패키지' })
class PackageOnSeeHospitalInfoOutput extends Package {
  @Field(() => [DefaultBasePackageOnSeeHospitalInfoOutput], {
    description: '기본 검사들',
  })
  bases: DefaultBasePackageOnSeeHospitalInfoOutput[];

  @Field(() => [DefaultChoicePackageOnSeeHospitalInfoOutput], {
    description: '선택 검사들',
  })
  choices: DefaultChoicePackageOnSeeHospitalInfoOutput[];

  @Field(() => [DefaultBasePackageOnSeeHospitalInfoOutput], {
    description: '추가 검사들',
    nullable: true,
  })
  adds: DefaultAddPackageOnSeeHospitalInfoOutput[];

  @Field(() => Event, { description: '이벤트', nullable: true })
  event: Event;
}

@ObjectType({ description: '병원별 상세 정보 조회 output' })
export class SeeHospitalInfoOutput extends Hospital {
  @Field(() => [HospitalImage], { description: '병원 이미지들' })
  hospitalImages: HospitalImage[];

  @Field(() => HospitalOfficeHour, { description: '진료 시간', nullable: true })
  hospitalOfficeHour?: HospitalOfficeHour;

  @Field(() => [ClinicTypeOnSeeHospitalInfoOutput], {
    description: '진료 항목들',
  })
  clinicTypes: ClinicTypeOnSeeHospitalInfoOutput[];

  @Field(() => [ClinicDevice], {
    description: '의료 장비들',
  })
  clinicDevices: ClinicDevice[];

  @Field(() => [PackageOnSeeHospitalInfoOutput], { description: '패키지들' })
  packages: PackageOnSeeHospitalInfoOutput[];
}
