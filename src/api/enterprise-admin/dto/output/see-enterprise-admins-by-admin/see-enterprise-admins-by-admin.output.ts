import { Field, Int, ObjectType } from '@nestjs/graphql';
import { Enterprise, EnterpriseAdmin } from 'src/models';

@ObjectType({
  description: '기업 관리자 목록 조회 (관리자) output - 기업 관리자',
})
class EnterpriseAdminOnSeeEnterpriseAdminsByAdminOutput extends EnterpriseAdmin {
  @Field(() => Enterprise, { description: '기업' })
  enterprise: Enterprise;
}

@ObjectType({ description: '기업 관리자 목록 조회 (관리자) output' })
export class SeeEnterpriseAdminsByAdminOutput {
  @Field(() => [EnterpriseAdminOnSeeEnterpriseAdminsByAdminOutput], {
    description: '기업 관리자들',
  })
  enterpriseAdmins: EnterpriseAdminOnSeeEnterpriseAdminsByAdminOutput[];

  @Field(() => Int, { description: '총 개수' })
  totalCount: number;
}
