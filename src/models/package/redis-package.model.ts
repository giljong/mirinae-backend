import { Field, Float, Int, ObjectType } from '@nestjs/graphql';
import { Gender, PackagePaymentType, PackageType } from '../enums';

@ObjectType({ description: '패키지 redis' })
export class RedisPackage {
  @Field({ description: '패키지 ID' })
  id: number;

  @Field({ description: '패키지명' })
  name: string;

  @Field(() => PackageType, { description: '패키지 타입' })
  type: PackageType;

  @Field(() => Int, { description: '병원 코드' })
  hospitalCode: number;

  @Field({ description: '병원명' })
  hospitalName: string;

  @Field({ description: '우편번호' })
  zip: string;

  @Field({ description: '주소' })
  address: string;

  @Field({ description: '상세 주소' })
  addressDetail: string;

  @Field({ description: '가격' })
  price: string;

  @Field({ description: '할인가', nullable: true })
  discountPrice: string;

  @Field({ description: '이벤트 여부' })
  isEvent: boolean;

  @Field(() => Gender, { description: '성별', nullable: true })
  gender: Gender;

  @Field(() => Float, { description: '위도' })
  latitude: number;

  @Field(() => Float, { description: '경도' })
  longitude: number;

  @Field(() => Int, { description: '기본 검사 개수' })
  packageBaseCount: number;

  @Field(() => Int, { description: '선택 검사 개수' })
  requiredChoiceCount: number;

  @Field({ description: '썸네일 이미지 파일명', nullable: true })
  thumbnail: string;

  @Field({ description: '기업 ID 목록', nullable: true })
  enterprises: string;

  @Field(() => PackagePaymentType, { description: '패키지 결제 타입' })
  paymentType: PackagePaymentType;

  // 시도 코드
  siDoCd: number;

  // 병원 등급 코드
  clCd: number;
}
