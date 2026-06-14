import { Field, Float, Int, ObjectType } from '@nestjs/graphql';

@ObjectType({ description: '병원 redis' })
export class RedisHospital {
  @Field({ description: '병원 코드' })
  code: number;

  @Field({ description: '병원명' })
  name: string;

  @Field({ description: '우편번호' })
  zip: string;

  @Field({ description: '주소' })
  address: string;

  @Field({ description: '상세 주소' })
  addressDetail: string;

  @Field(() => Boolean, { description: '제휴 여부' })
  isPartner: boolean;

  @Field(() => Float, { description: '위도' })
  latitude: number;

  @Field(() => Float, { description: '경도' })
  longitude: number;

  @Field({ description: '전화번호' })
  phone: string;

  // 시도 코드
  siDoCd: number;

  // 병원 등급 코드
  clCd: number;

  // 병원 등급명
  clCdNm: number;
}
