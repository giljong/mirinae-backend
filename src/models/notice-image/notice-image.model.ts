import { Field, Int, ObjectType } from '@nestjs/graphql';

@ObjectType({ description: '공지사항 이미지' })
export class NoticeImage {
  @Field(() => Int, { description: 'ID' })
  id: number;

  @Field({ description: '파일명' })
  name: string;

  @Field(() => Date, { description: '생성일' })
  createdAt: Date;
}
