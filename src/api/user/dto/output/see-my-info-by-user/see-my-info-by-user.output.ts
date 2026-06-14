import { Field, Int, ObjectType } from '@nestjs/graphql';
import { User } from 'src/models';

@ObjectType({ description: '내 정보 보기 (회원) output' })
export class SeeMyInfoByUserOutput extends User {
  @Field(() => Int, { description: '예약 내역 건수' })
  reservationCount: number;

  @Field(() => Int, { description: '이용 후기 건수' })
  reviewCount: number;

  @Field(() => Int, { description: '추가 예약자 수' })
  reserverCount: number;

  @Field(() => Int, { description: '찜한 패키지 개수' })
  favoriteCount: number;

  @Field(() => Int, { description: '사용가능 선물 개수' })
  gifticonCount: number;

  @Field({ description: '유효한 기업 추천 코드', nullable: true })
  usableEnterpriseCode: string;

  @Field({ description: '기업 이름', nullable: true })
  enterpriseName: string;

  @Field({ description: '회사 지원 금액', nullable: true })
  basicMoney: string;
}
