import { Field, Int, ObjectType } from '@nestjs/graphql';

@ObjectType()
class GraphHospitalOnSeeDashboardOutput {
  @Field({ description: '일자' })
  day: Date;

  @Field(() => Int, { description: '값' })
  result: number;
}
@ObjectType()
class UserDataOnSeeDashboardOutput {
  @Field(() => Int, { description: '총 회원 수' })
  totalCount: number;

  @Field(() => Int, { description: '가입 회원 수' })
  registerCount: number;

  @Field(() => Int, { description: '비회원 수' })
  unregisterCount: number;

  @Field(() => Int, { description: '회원 가입한 기업회원 수' })
  enterpriseRegisterCount: number;

  @Field(() => Int, { description: '회원 가입 안한 기업 회원 수' })
  enterpriseUnregisterCount: number;
}

@ObjectType()
class GraphUserOnSeeDashboardOutput {
  @Field({ description: '일자' })
  day: Date;

  @Field(() => UserDataOnSeeDashboardOutput, { description: '값' })
  result: UserDataOnSeeDashboardOutput;
}

@ObjectType()
export class SeeDashboardOutput {
  @Field(() => [GraphUserOnSeeDashboardOutput], { description: '회원 수' })
  userCount: GraphUserOnSeeDashboardOutput[];

  @Field(() => [GraphHospitalOnSeeDashboardOutput], {
    description: '제휴 병원 수',
  })
  partnerHospitalCount: GraphHospitalOnSeeDashboardOutput[];
}
