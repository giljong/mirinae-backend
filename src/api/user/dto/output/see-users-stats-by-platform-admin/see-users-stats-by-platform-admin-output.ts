import { Field, Int, ObjectType } from '@nestjs/graphql';

@ObjectType()
export class SeeUsersStatsByPlatformAdminOutput {
  @Field(() => Int, { description: '총 회원 수' })
  totalCount: number;

  @Field(() => Int, { description: '가입 회원 수' })
  registerCount: number;

  @Field(() => Int, { description: '비 회원 수' })
  unregisterCount: number;

  @Field(() => Int, { description: '회원 가입한 기업 회원 수' })
  enterpriseRegisterCount: number;

  @Field(() => Int, { description: '회원 가입 안 한 기업 회원 수' })
  enterpriseUnregisterCount: number;
}
