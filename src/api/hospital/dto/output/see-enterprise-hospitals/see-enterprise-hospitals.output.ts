import { Field, Int, ObjectType } from '@nestjs/graphql';
import { Hospital } from 'src/models';

@ObjectType({ description: '특정 기업별 병원 목록 조회 (기업 관리자) output' })
export class SeeEnterpriseHospitalsOutput {
  @Field(() => [Hospital], { description: '병원들' })
  hospitals: Hospital[];

  @Field(() => Int, { description: '총 개수' })
  totalCount: number;
}
