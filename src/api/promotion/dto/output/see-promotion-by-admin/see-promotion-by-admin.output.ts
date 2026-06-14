import { Field, Int, ObjectType } from '@nestjs/graphql';
import { PlatformAdmin, Promotion } from 'src/models';

@ObjectType({ description: '건강 정보 조회 (관리자) output' })
class PromotionssOnSeePromotionsByAdminOutput extends Promotion {
  @Field(() => PlatformAdmin, {
    description: '관리자',
  })
  platformAdmin: PlatformAdmin;
}

@ObjectType({ description: '프로모션 조회 (관리자) output' })
export class SeePromotionsByAdminOutput {
  @Field(() => [PromotionssOnSeePromotionsByAdminOutput], {
    description: '프로모션 들',
  })
  promotions: PromotionssOnSeePromotionsByAdminOutput[];

  @Field(() => Int, { description: '총 개수' })
  totalCount: number;
}
