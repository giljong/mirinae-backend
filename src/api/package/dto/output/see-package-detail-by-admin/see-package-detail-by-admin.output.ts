import { Field, Int, ObjectType } from '@nestjs/graphql';
import {
  CheckupMediumType,
  CheckupSmallType,
  Enterprise,
  Hospital,
  Package,
} from 'src/models';

@ObjectType({ description: '패키지 상세 조회 (회원) output' })
class ListOnSeePackageDetailByAdminOutput extends CheckupMediumType {
  @Field(() => [CheckupSmallType], { description: '검진 세부 항목' })
  checkupSmallTypes: CheckupSmallType[];
}

@ObjectType({ description: '패키지 상세 조회 (회원) output' })
class CheckupSmallTypeOnSeePackageDetailByAdminOutput extends CheckupSmallType {
  @Field({ description: '가격' })
  price: string;

  @Field(() => Boolean, { description: '매출 포함 여부' })
  isSales: boolean;
}

@ObjectType({ description: '패키지 상세 조회 (회원) output' })
class AddListOnSeePackageDetailByAdminOutput extends CheckupMediumType {
  @Field(() => [CheckupSmallTypeOnSeePackageDetailByAdminOutput], {
    description: '검진 세부 항목',
  })
  checkupSmallTypes: CheckupSmallTypeOnSeePackageDetailByAdminOutput[];
}
@ObjectType({
  description: '상담 상세 조회 (관리자) output - 기본 검사',
})
class DefaultBasePackageOnSeePackageDetailByAdminOutput {
  @Field(() => Int, { description: '검사 ID' })
  id: number;

  @Field({ description: '검진명' })
  name: string;

  @Field(() => [ListOnSeePackageDetailByAdminOutput], {
    description: '검진 세부 항목들',
  })
  lists: ListOnSeePackageDetailByAdminOutput[];
}

@ObjectType({
  description: '상담 상세 조회 (관리자) output - 선택 검사',
})
class DefaultChoicePackageOnSeePackageDetailByAdminOutput {
  @Field(() => Int, { description: '검사 ID' })
  id: number;

  @Field({ description: '검진명' })
  name: string;

  @Field(() => Int, { description: '필수 선택 개수' })
  requiredChoiceCount: number;

  @Field(() => [ListOnSeePackageDetailByAdminOutput], {
    description: '검진 세부 항목들',
  })
  lists: ListOnSeePackageDetailByAdminOutput[];
}

@ObjectType({
  description: '상담 상세 조회 (관리자) output - 추가 검사',
})
class DefaultAddPackageOnSeePackageDetailByAdminOutput {
  @Field(() => Int, { description: '검사 ID' })
  id: number;

  @Field({ description: '검진명' })
  name: string;

  @Field(() => [AddListOnSeePackageDetailByAdminOutput], {
    description: '검진 세부 항목들',
  })
  lists: AddListOnSeePackageDetailByAdminOutput[];
}

@ObjectType({ description: '패키지 상세 조회 (관리자) output' })
export class SeePackageDetailByAdminOutput extends Package {
  @Field(() => Hospital, { description: '병원' })
  hospital: Hospital;

  @Field(() => [DefaultBasePackageOnSeePackageDetailByAdminOutput], {
    description: '기본 검사들',
  })
  bases: DefaultBasePackageOnSeePackageDetailByAdminOutput[];

  @Field(() => [DefaultChoicePackageOnSeePackageDetailByAdminOutput], {
    description: '선택 검사들',
  })
  choices: DefaultChoicePackageOnSeePackageDetailByAdminOutput[];

  @Field(() => [DefaultAddPackageOnSeePackageDetailByAdminOutput], {
    description: '추가 검사들',
    nullable: true,
  })
  adds: DefaultAddPackageOnSeePackageDetailByAdminOutput[];

  @Field(() => [Enterprise], {
    description: '기업들',
    nullable: true,
  })
  enterprises: Enterprise[];
}
