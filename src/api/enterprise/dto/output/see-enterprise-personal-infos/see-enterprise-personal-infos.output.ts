import { Field, Int, ObjectType } from '@nestjs/graphql';
import { Enterprise, EnterpriseCode, PersonalInfo, User } from 'src/models';

@ObjectType({
  description: '기업 사용자 정보 목록 조회 (관리자) output - 사용자 정보',
})
class UserOnSeeEnterprisePersonalInfosOutput extends User {
  @Field(() => [EnterpriseCode], {
    description: '기업 추천 코드',
    nullable: true,
  })
  enterpriseCodes: EnterpriseCode[];
}

@ObjectType({
  description: '기업 사용자 정보 목록 조회 (관리자) output - 사용자 정보',
})
class PersonalInfoOnSeeEnterprisePersonalInfosOutput extends PersonalInfo {
  @Field(() => UserOnSeeEnterprisePersonalInfosOutput, {
    description: '회원 정보',
    nullable: true,
  })
  user: UserOnSeeEnterprisePersonalInfosOutput;

  @Field(() => Enterprise, { description: '기업', nullable: true })
  enterprise: Enterprise;

  @Field(() => String, { description: '기업 추천 코드', nullable: true })
  enterpriseCode: string;

  @Field(() => Date, {
    description: '기업 추천 코드 사용 일자',
    nullable: true,
  })
  enterpriseCodeUsedAt: Date;

  @Field({ description: '기본 지원금', nullable: true })
  basicMoney: string;
}

@ObjectType({ description: '기업 사용자 정보 목록 조회 (관리자) output' })
export class SeeEnterprisePersonalInfosOutput {
  @Field(() => [PersonalInfoOnSeeEnterprisePersonalInfosOutput], {
    description: '기업들',
    nullable: true,
  })
  personalInfos: PersonalInfoOnSeeEnterprisePersonalInfosOutput[];

  @Field(() => Int, { description: '총 개수' })
  totalCount: number;
}
