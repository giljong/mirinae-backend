import { Field, Int, ObjectType } from '@nestjs/graphql';
import { EnterpriseCounsel } from 'src/models';

@ObjectType({ description: '기업/단체 검진 문의 목록 조회 (관리자) output' })
export class SeeEnterpriseCounselsByAdminOutput {
  @Field(() => [EnterpriseCounsel], {
    description: '기업/단체 검진 문의들',
  })
  enterpriseCounsels: EnterpriseCounsel[];

  @Field(() => Int, { description: '총 개수' })
  totalCount: number;
}
