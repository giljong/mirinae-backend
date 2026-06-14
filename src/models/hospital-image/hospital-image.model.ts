import { Field, Int, ObjectType } from '@nestjs/graphql';
import { HospitalImageKind } from '../enums';
import { Hospital } from '..';

@ObjectType({ description: '병원 이미지' })
export class HospitalImage {
  @Field(() => Int, { description: 'ID' })
  id: number;

  @Field(() => HospitalImageKind, { description: '이미지 종류' })
  kind: HospitalImageKind;

  @Field({ description: '파일명' })
  name: string;

  @Field(() => Date, { description: '생성일' })
  createdAt: Date;

  // 병원
  hospital?: Hospital;
}
