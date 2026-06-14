import { Field, Int, ObjectType } from '@nestjs/graphql';
import { Hospital } from '..';

@ObjectType({ description: '의료 장비' })
export class ClinicDevice {
  @Field(() => Int, { description: 'ID' })
  id: number;

  @Field({ description: '코드' })
  code: string;

  @Field({ description: '장비명' })
  name: string;

  @Field({ description: '삭제 여부' })
  isDelete: boolean;

  hospitals?: Hospital[];
}
