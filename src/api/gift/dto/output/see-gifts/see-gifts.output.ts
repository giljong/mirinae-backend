import { Field, Int, ObjectType, OmitType } from '@nestjs/graphql';
import { Gift, GiftFile } from 'src/models';

@ObjectType({ description: '상품 목록 조회 output - 상품' })
export class GiftOnSeeGiftsOutput extends OmitType(Gift, [
  'index',
  'isVisible',
  'maxQuantity',
  'minQuantity',
  'saleCount',
  'viewCount',
  'createdAt',
] as const) {
  @Field(() => [GiftFile], { description: '상품 파일' })
  giftFiles: GiftFile[];
}

@ObjectType({ description: '상품 목록 조회 output' })
export class SeeGiftsOutput {
  @Field(() => [GiftOnSeeGiftsOutput], { description: '상품들' })
  gifts: GiftOnSeeGiftsOutput[];

  @Field(() => Int, { description: '총 개수' })
  totalCount: number;
}
