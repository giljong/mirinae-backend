import { Field, Int, ObjectType } from '@nestjs/graphql';
import { PlatformAdmin } from '..';

@ObjectType({ description: '공지사항' })
export class Notice {
  @Field(() => Int, { description: 'ID' })
  id: number;

  @Field({ description: '제목' })
  title: string;

  @Field({ description: '내용' })
  content: string;

  @Field(() => Boolean, { description: '상단고정 여부' })
  isFix: boolean;

  @Field(() => Date, { description: '생성일' })
  createdAt: Date;

  // 작성한 관리자
  platformAdmin: PlatformAdmin;
}
