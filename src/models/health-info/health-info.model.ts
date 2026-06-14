import { Field, Int, ObjectType } from '@nestjs/graphql';
import { PlatformAdmin } from '..';

@ObjectType({ description: '건강 정보' })
export class HealthInfo {
  @Field(() => Int, { description: 'ID' })
  id: number;

  @Field({ description: '제목' })
  title: string;

  @Field({ description: '내용' })
  content: string;

  @Field({ description: '썸네일 이미지 파일명' })
  thumbnail: string;

  @Field(() => Boolean, { description: '상단고정 여부' })
  isFix: boolean;

  @Field(() => Int, { description: '조회수' })
  viewCount: number;

  @Field(() => Date, { description: '생성일' })
  createdAt: Date;

  // 작성한 관리자
  platformAdmin: PlatformAdmin;
}
