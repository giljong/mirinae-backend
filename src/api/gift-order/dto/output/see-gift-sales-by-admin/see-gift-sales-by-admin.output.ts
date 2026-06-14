import { Field, Int, ObjectType, OmitType } from '@nestjs/graphql';
import { GiftOrder } from 'src/models';

@ObjectType({ description: '매출 목록 조회 (관리자) output - 회원' })
class UserOnSeeGiftSalesByAdminOutput {
  @Field({ description: '이름' })
  name: string;

  @Field({ description: '이메일', nullable: true })
  email: string | null;
}

@ObjectType({ description: '매출 목록 조회 (관리자) output - 법인' })
class CorporationOnSeeGiftSalesByAdminOutput {
  @Field({ description: '법인명' })
  name: string;

  @Field({ description: '법인 로그인 ID' })
  loginId: string;
}

@ObjectType({ description: '매출 목록 조회 (관리자) output - 선물하기' })
class GiftOrderOnSeeGiftSalesByAdminOutput extends OmitType(GiftOrder, [
  'takerPhone',
  'isReceived',
  'giver',
  'corporation',
]) {
  @Field({ description: '상품명' })
  giftName: string;

  @Field(() => UserOnSeeGiftSalesByAdminOutput, {
    description: '주문자',
    nullable: true,
  })
  giver: UserOnSeeGiftSalesByAdminOutput | null;

  @Field(() => CorporationOnSeeGiftSalesByAdminOutput, {
    description: '법인',
    nullable: true,
  })
  corporation: CorporationOnSeeGiftSalesByAdminOutput | null;

  @Field({ description: '정산 금액' })
  calcAmount: string;
}

@ObjectType({ description: '매출 목록 조회 (관리자) output' })
export class SeeGiftSalesByAdminOutput {
  @Field(() => [GiftOrderOnSeeGiftSalesByAdminOutput], {
    description: '선물하기',
  })
  giftOrders: GiftOrderOnSeeGiftSalesByAdminOutput[];

  @Field(() => Int, { description: '총 개수' })
  totalCount: number;
}
