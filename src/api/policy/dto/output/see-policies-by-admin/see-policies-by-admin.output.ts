import { Field, Int, ObjectType } from '@nestjs/graphql';
import { PlatformAdmin, Policy, PolicyCategory } from 'src/models';

@ObjectType({ description: '약관 목록 조회 (관리자) output' })
class PoliciesOnSeePoliciesByAdminOutput extends Policy {
  @Field(() => PolicyCategory, { description: '약관 종류' })
  policyCategory: PolicyCategory;

  @Field(() => PlatformAdmin, { description: '작성한 관리자', nullable: true })
  platformAdmin: PlatformAdmin;
}

@ObjectType({ description: '약관 목록 조회 (관리자) output' })
export class SeePoliciesByAdminOutput {
  @Field(() => [PoliciesOnSeePoliciesByAdminOutput], {
    description: '약관들',
  })
  policies: PoliciesOnSeePoliciesByAdminOutput[];

  @Field(() => Int, { description: '총 개수' })
  totalCount: number;
}
