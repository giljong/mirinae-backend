import { Field, Int, ObjectType } from '@nestjs/graphql';
import { Gift, GiftFile } from 'src/models';

@ObjectType({ description: '상품 목록 조회 (관리자) output - 상품' })
class GiftOnSeeGiftsByAdminOutput extends Gift {
  @Field(() => [GiftFile], { description: '상품 파일' })
  giftFiles: GiftFile[];
}

@ObjectType({ description: '상품 목록 조회 (관리자) output' })
export class SeeGiftsByAdminOutput {
  @Field(() => [GiftOnSeeGiftsByAdminOutput], { description: '상품들' })
  gifts: GiftOnSeeGiftsByAdminOutput[];

  @Field(() => Int, { description: '총 개수' })
  totalCount: number;
}
