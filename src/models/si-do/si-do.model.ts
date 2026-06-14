import { Field, Int, ObjectType } from '@nestjs/graphql';
import { Hospital } from '..';

@ObjectType({ description: '시도' })
export class SiDo {
  @Field(() => Int, { description: '시도 코드' })
  siDoCd: number;

  @Field({ description: '시도 이름' })
  siDoNm: string;

  hospitals?: Hospital[];
}
