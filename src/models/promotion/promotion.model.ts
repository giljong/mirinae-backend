import { Field, Int, ObjectType } from '@nestjs/graphql';
import { PlatformAdmin } from '..';

@ObjectType({ description: '프로모션 정보' })
export class Promotion {
  @Field(() => Int, { description: 'ID' })
  id: number;

  @Field({ description: '제목' })
  title: string;

  @Field({ description: '내용' })
  content: string;

  @Field({ description: '고정 여부' })
  isFix: boolean;

  @Field({ description: '썸네일 이미지 파일명' })
  thumbnail: string;

  @Field({ description: '배터 이미지 파일명', nullable: true })
  bannerImage: string;

  @Field(() => Int, { description: '조회수' })
  viewCount: number;

  @Field(() => Date, { description: '시작일' })
  startedAt: Date;

  @Field(() => Date, { description: '종료일' })
  endedAt: Date;

  @Field(() => Date, { description: '생성일' })
  createdAt: Date;

  // 작성한 관리자
  platformAdmin: PlatformAdmin;
}
