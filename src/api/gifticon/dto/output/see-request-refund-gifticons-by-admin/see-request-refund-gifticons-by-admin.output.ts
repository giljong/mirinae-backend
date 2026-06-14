import { Field, Int, ObjectType, OmitType, PickType } from '@nestjs/graphql';
import { Account, Gift, Gifticon } from 'src/models';

@ObjectType({
  description: '기프티콘 환불 요청 목록 조회 (관리자) output - 상품',
})
class GiftOnSeeRequestRefundGiftconsByAdminOutput extends PickType(Gift, [
  'name',
  'price',
] as const) {}

@ObjectType({
  description: '기프티콘 환불 요청 목록 조회 (관리자) output - 기프티콘',
})
class GifticonOnSeeRequestRefundGiftconsByAdminOutput extends OmitType(
  Gifticon,
  ['giftOrder', 'user'] as const,
) {
  @Field(() => GiftOnSeeRequestRefundGiftconsByAdminOutput, {
    description: '상품',
  })
  gift: GiftOnSeeRequestRefundGiftconsByAdminOutput;

  @Field(() => Account, {
    description: '계좌',
    nullable: true,
  })
  account: Account | null;
}

@ObjectType({ description: '기프티콘 환불 요청 목록 조회 (관리자) output' })
export class SeeRequestRefundGiftconsByAdminOutput {
  @Field(() => [GifticonOnSeeRequestRefundGiftconsByAdminOutput], {
    description: '환불 요청 기프티콘들',
  })
  requestRefundGifticons: GifticonOnSeeRequestRefundGiftconsByAdminOutput[];

  @Field(() => Int, { description: '총 개수' })
  totalCount: number;
}
