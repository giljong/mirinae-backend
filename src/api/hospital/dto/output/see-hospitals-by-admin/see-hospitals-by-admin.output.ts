import { Field, Int, ObjectType } from '@nestjs/graphql';
import { Hospital } from 'src/models';

@ObjectType({ description: '병원 목록 조회 (관리자)' })
export class SeeHospitalsByAdminOutput {
  @Field(() => [Hospital], { description: '병원들' })
  hospitals: Hospital[];

  @Field(() => Int, { description: '총 개수' })
  totalCount: number;
}
