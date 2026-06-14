import { Field, ObjectType, OmitType } from '@nestjs/graphql';
import { GiftOrder } from 'src/models';

@ObjectType({ description: '선물하기 상세 조회 (관리자) output - 회원' })
class UserOnSeeGiftOrderByAdminOutput {
  @Field({ description: '이름' })
  name: string;

  @Field({ description: '이메일', nullable: true })
  email: string | null;
}

@ObjectType({ description: '선물하기 상세 조회 (관리자) output - 법인' })
class CorporationOnSeeGiftOrderByAdminOutput {
  @Field({ description: '법인명' })
  name: string;

  @Field({ description: '법인 로그인 ID' })
  loginId: string;
}

@ObjectType({ description: '선물하기 상세 조회 (관리자) output' })
export class SeeGiftOrderByAdminOutput extends OmitType(GiftOrder, [
  'giver',
  'taker',
  'corporation',
]) {
  @Field({ description: '상품명' })
  giftName: string;

  @Field(() => UserOnSeeGiftOrderByAdminOutput, {
    description: '주문자',
    nullable: true,
  })
  giver: UserOnSeeGiftOrderByAdminOutput | null;

  @Field(() => UserOnSeeGiftOrderByAdminOutput, {
    description: '수신인',
    nullable: true,
  })
  taker: UserOnSeeGiftOrderByAdminOutput | null;

  @Field(() => CorporationOnSeeGiftOrderByAdminOutput, {
    description: '법인',
    nullable: true,
  })
  corporation: CorporationOnSeeGiftOrderByAdminOutput | null;
}
