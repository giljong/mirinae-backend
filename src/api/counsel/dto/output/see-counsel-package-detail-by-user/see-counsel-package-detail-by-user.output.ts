import { Field, Int, ObjectType } from '@nestjs/graphql';
import { CheckupMediumType, CheckupSmallType, Package } from 'src/models';

@ObjectType({
  description: '상담 패키지 조회 (관리자) output - 기본/선택 검사',
})
class ListOnSeeCounselDetailOutputs extends CheckupMediumType {
  @Field(() => [CheckupSmallType], { description: '검진 세부 항목' })
  checkupSmallTypes: CheckupSmallType[];
}

@ObjectType({
  description: '상담 패키지 조회 (관리자) output - 기본 검사',
})
class DefaultPackageOnSeeCounselDetailOutputs {
  @Field(() => Int, { description: '검사 ID' })
  id: number;

  @Field({ description: '검진명' })
  name: string;

  @Field(() => [ListOnSeeCounselDetailOutputs], {
    description: '검진 세부 항목들',
  })
  lists: ListOnSeeCounselDetailOutputs[];
}
@ObjectType({
  description: '상담 패키지 조회 (관리자) output -  검사',
})
class DefaultChoicePackageOnSeeCounselPackageOutput {
  @Field(() => Int, { description: '검사 ID' })
  id: number;

  @Field({ description: '검진명' })
  name: string;

  @Field(() => Int, { description: '필수 선택 개수' })
  requiredChoiceCount: number;

  @Field(() => [ListOnSeeCounselDetailOutputs], {
    description: '검진 세부 항목들',
  })
  lists: ListOnSeeCounselDetailOutputs[];
}

@ObjectType({
  description: '상담 패키지 조회 (관리자) output - 추가 검사',
})
class DefaultAddPackageOnSeeCounselPackageByUserOutput {
  @Field(() => Int, { description: '검사 ID' })
  id: number;

  @Field({ description: '검진명' })
  name: string;

  @Field(() => [AddListOnSeeCounselPackageByUserOutput], {
    description: '검진 세부 항목들',
  })
  lists: AddListOnSeeCounselPackageByUserOutput[];
}

@ObjectType({ description: '상담 패키지 조회 output' })
export class SeeCounselPackageByUserOutput extends Package {
  @Field(() => [DefaultChoicePackageOnSeeCounselPackageOutput])
  choices: DefaultChoicePackageOnSeeCounselPackageOutput[];

  @Field(() => [DefaultPackageOnSeeCounselDetailOutputs])
  bases: DefaultPackageOnSeeCounselDetailOutputs[];

  @Field(() => [DefaultAddPackageOnSeeCounselPackageByUserOutput], {
    nullable: true,
  })
  adds: DefaultAddPackageOnSeeCounselPackageByUserOutput[];

  @Field(() => [DefaultPackageOnSeeCounselDetailOutputs], {
    description: '선택된 패키지 기본검사',
  })
  selectedBases: DefaultPackageOnSeeCounselDetailOutputs[];

  @Field(() => [DefaultPackageOnSeeCounselDetailOutputs], {
    description: '선택된 패키지 선택검사',
    nullable: true,
  })
  selectedChoices: DefaultPackageOnSeeCounselDetailOutputs[];

  @Field(() => [DefaultPackageOnSeeCounselDetailOutputs], {
    description: '선택된 패키지 추가검사',
    nullable: true,
  })
  selectedAdds: DefaultPackageOnSeeCounselDetailOutputs[];
}

@ObjectType({ description: '패키지 상세 조회 (회원) output' })
class CheckupSmallTypeOnSeeCounselPackageByUserOutput extends CheckupSmallType {
  @Field({ description: '가격' })
  price: string;
}

@ObjectType({ description: '패키지 상세 조회 (회원) output' })
class AddListOnSeeCounselPackageByUserOutput extends CheckupMediumType {
  @Field(() => [CheckupSmallTypeOnSeeCounselPackageByUserOutput], {
    description: '검진 세부 항목',
  })
  checkupSmallTypes: CheckupSmallTypeOnSeeCounselPackageByUserOutput[];
}
