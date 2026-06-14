import { Field, Float, Int, ObjectType } from '@nestjs/graphql';

@ObjectType({ description: '병원명 목록 조회 - 병원' })
class HospitalOnSeeHospitalNamesOutput {
  @Field(() => Int, { description: '병원들' })
  code: number;

  @Field({ description: '병원명' })
  name: string;

  @Field({ description: '우편 번호' })
  zip: string;

  @Field({ description: '주소' })
  address: string;

  @Field({ description: '상세 주소' })
  addressDetail: string;

  @Field(() => Float, { description: '위도' })
  latitude: number;

  @Field(() => Float, { description: '경도' })
  longitude: number;
}

@ObjectType({ description: '병원명 목록 조회' })
export class SeeHospitalNamesOutput {
  @Field(() => [HospitalOnSeeHospitalNamesOutput], { description: '병원들' })
  hospitals: HospitalOnSeeHospitalNamesOutput[];

  @Field(() => Int, { description: '총 개수' })
  totalCount: number;
}
