import { Field, Int, ObjectType } from '@nestjs/graphql';
import { Hospital } from '..';

@ObjectType({ description: '병원 관리자' })
export class HospitalClass {
  @Field(() => Int, { description: 'ID' })
  id: number;

  @Field({ description: '등급명' })
  name: string;

  // 병원들
  hospitals?: Hospital[];
}
