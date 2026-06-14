import { Field, Int, ObjectType } from '@nestjs/graphql';
import { Hospital } from '..';

@ObjectType({ description: '검진 항목' })
export class ClinicType {
  @Field(() => Int, { description: '검진 항목 ID' })
  id: number;

  @Field({ description: '항목명' })
  name: string;

  @Field({ description: '이미지 파일명' })
  image: string;

  @Field({ description: '삭제 여부' })
  isDelete: boolean;

  hospitals?: Hospital[];
}
