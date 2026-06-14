import { Field, Int, ObjectType } from '@nestjs/graphql';

@ObjectType({ description: '이벤트' })
export class Event {
  @Field(() => Int, { description: 'ID' })
  id: number;

  @Field({ description: '제목' })
  title: string;

  @Field({ description: '내용' })
  content: string;

  @Field({ description: '썸네일 이미지 파일명' })
  thumbnail: string;

  @Field({ description: '배터 이미지 파일명', nullable: true })
  bannerImage: string;

  isDelete: boolean;

  @Field(() => Date, { description: '생성일' })
  createdAt: Date;
}
