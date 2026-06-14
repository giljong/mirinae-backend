import { Field, Int, ObjectType } from '@nestjs/graphql';

@ObjectType({ description: '건강 정보 이미지' })
export class HealthInfoImage {
  @Field(() => Int, { description: 'ID' })
  id: number;

  @Field({ description: '파일명' })
  name: string;

  @Field(() => Date, { description: '생성일' })
  createdAt: Date;
}
