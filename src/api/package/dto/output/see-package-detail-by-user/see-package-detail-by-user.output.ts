import { Field, Int, ObjectType } from '@nestjs/graphql';
import {
  CheckupMediumType,
  CheckupSmallType,
  Hospital,
  HospitalImage,
  Package,
} from 'src/models';

@ObjectType({ description: '패키지 상세 조회 (회원) output' })
class ListOnSeePackageDetailByUserOutput extends CheckupMediumType {
  @Field(() => [CheckupSmallType], { description: '검진 세부 항목' })
  checkupSmallTypes: CheckupSmallType[];
}

@ObjectType({ description: '패키지 상세 조회 (회원) output' })
class CheckupSmallTypeOnSeePackageDetailByUserOutput extends CheckupSmallType {
  @Field({ description: '가격' })
  price: string;
}

@ObjectType({ description: '패키지 상세 조회 (회원) output' })
class AddListOnSeePackageDetailByUserOutput extends CheckupMediumType {
  @Field(() => [CheckupSmallTypeOnSeePackageDetailByUserOutput], {
    description: '검진 세부 항목',
  })
  checkupSmallTypes: CheckupSmallTypeOnSeePackageDetailByUserOutput[];
}

@ObjectType({
  description: '상담 상세 조회 (관리자) output - 기본 검사',
})
class DefaultBasePackageOnSeePackageDetailByUserOutput {
  @Field(() => Int, { description: '검사 ID' })
  id: number;

  @Field({ description: '검진명' })
  name: string;

  @Field(() => [ListOnSeePackageDetailByUserOutput], {
    description: '검진 세부 항목들',
  })
  lists: ListOnSeePackageDetailByUserOutput[];
}

@ObjectType({
  description: '상담 상세 조회 (관리자) output - 선택 검사',
})
class DefaultChoicePackageOnSeePackageDetailByUserOutput {
  @Field(() => Int, { description: '검사 ID' })
  id: number;

  @Field({ description: '검진명' })
  name: string;

  @Field(() => Int, { description: '필수 선택 개수' })
  requiredChoiceCount: number;

  @Field(() => [ListOnSeePackageDetailByUserOutput], {
    description: '검진 세부 항목들',
  })
  lists: ListOnSeePackageDetailByUserOutput[];
}

@ObjectType({
  description: '상담 상세 조회 (관리자) output - 추가 검사',
})
class DefaultAddPackageOnSeePackageDetailByUserOutput {
  @Field(() => Int, { description: '검사 ID' })
  id: number;

  @Field({ description: '검진명' })
  name: string;

  @Field(() => [AddListOnSeePackageDetailByUserOutput], {
    description: '검진 세부 항목들',
  })
  lists: AddListOnSeePackageDetailByUserOutput[];
}

@ObjectType({ description: '패키지 상세 조회 (회원) output ' })
class HospitalOnSeePackageDetailByUserOutput extends Hospital {
  @Field(() => [HospitalImage], { description: '병원 이미지들' })
  hospitalImages: HospitalImage[];
}

@ObjectType({ description: '패키지 상세 조회 (회원) output' })
export class SeePackageDetailByUserOutput extends Package {
  @Field(() => HospitalOnSeePackageDetailByUserOutput, { description: '병원' })
  hospital: HospitalOnSeePackageDetailByUserOutput;

  @Field(() => [DefaultBasePackageOnSeePackageDetailByUserOutput], {
    description: '기본 검사들',
  })
  bases: DefaultBasePackageOnSeePackageDetailByUserOutput[];

  @Field(() => [DefaultChoicePackageOnSeePackageDetailByUserOutput], {
    description: '선택 검사들',
  })
  choices: DefaultChoicePackageOnSeePackageDetailByUserOutput[];

  @Field(() => [DefaultAddPackageOnSeePackageDetailByUserOutput], {
    description: '추가 검사들',
    nullable: true,
  })
  adds: DefaultAddPackageOnSeePackageDetailByUserOutput[];

  @Field(() => Number, { nullable: true })
  distance: number;
}
