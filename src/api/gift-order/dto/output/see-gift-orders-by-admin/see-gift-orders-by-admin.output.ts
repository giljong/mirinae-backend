import { Field, Int, ObjectType, OmitType } from '@nestjs/graphql';
import { GiftOrder } from 'src/models';

@ObjectType({ description: '선물하기 목록 조회 (관리자) output - 회원' })
class UserOnSeeGiftOrdersByAdminOutput {
  @Field({ description: '이름' })
  name: string;

  @Field({ description: '이메일', nullable: true })
  email: string | null;
}

@ObjectType({ description: '선물하기 목록 조회 (관리자) output - 법인' })
class CorporationOnSeeGiftOrdersByAdminOutput {
  @Field({ description: '법인명' })
  name: string;

  @Field({ description: '법인 로그인 ID' })
  loginId: string;
}

@ObjectType({ description: '선물하기 목록 조회 (관리자) output - 선물하기' })
class GiftOrderOnSeeGiftOrdersByAdminOutput extends OmitType(GiftOrder, [
  'takerPhone',
  'isReceived',
  'giver',
  'taker',
  'corporation',
]) {
  @Field({ description: '상품명' })
  giftName: string;

  @Field(() => UserOnSeeGiftOrdersByAdminOutput, {
    description: '주문자',
    nullable: true,
  })
  giver: UserOnSeeGiftOrdersByAdminOutput | null;

  @Field(() => UserOnSeeGiftOrdersByAdminOutput, {
    description: '수신인',
    nullable: true,
  })
  taker: UserOnSeeGiftOrdersByAdminOutput | null;

  @Field(() => CorporationOnSeeGiftOrdersByAdminOutput, {
    description: '법인',
    nullable: true,
  })
  corporation: CorporationOnSeeGiftOrdersByAdminOutput | null;
}

@ObjectType({ description: '선물하기 목록 조회 (관리자) output' })
export class SeeGiftOrdersByAdminOutput {
  @Field(() => [GiftOrderOnSeeGiftOrdersByAdminOutput], {
    description: '선물하기',
  })
  giftOrders: GiftOrderOnSeeGiftOrdersByAdminOutput[];

  @Field(() => Int, { description: '총 개수' })
  totalCount: number;
}
