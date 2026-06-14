import { Field, Int, ObjectType, OmitType, PickType } from '@nestjs/graphql';
import { Gift, Gifticon } from 'src/models';

@ObjectType({ description: '기프티콘 목록 조회 (회원) output - 상품' })
class GiftOnSeeGiftconsByUserOutput extends PickType(Gift, [
  'name',
  'price',
] as const) {}

@ObjectType({ description: '기프티콘 목록 조회 (회원) output - 기프티콘' })
class GifticonOnSeeGiftconsByUserOutput extends OmitType(Gifticon, [
  'giftOrder',
  'user',
] as const) {
  @Field(() => GiftOnSeeGiftconsByUserOutput, { description: '상품' })
  gift: GiftOnSeeGiftconsByUserOutput;

  @Field(() => String, { description: '주문자명' })
  giverName: string;
}

@ObjectType({ description: '기프티콘 목록 조회 (회원) output' })
export class SeeGiftconsByUserOutput {
  @Field(() => [GifticonOnSeeGiftconsByUserOutput], {
    description: '기프티콘들',
  })
  gifticons: GifticonOnSeeGiftconsByUserOutput[];

  @Field(() => Int, { description: '사용 개수' })
  usedCount: number;

  @Field(() => Int, { description: '미사용 개수' })
  unusedCount: number;
}
