import { Field, Int, ObjectType } from '@nestjs/graphql';
import { PlatformAdmin, Notice } from 'src/models';

@ObjectType({ description: '공지사항 목록 조회 (관리자) output' })
class NoticesOnSeeNoticesByAdminOutput extends Notice {
  @Field(() => PlatformAdmin, { description: '작성한 관리자' })
  platformAdmin: PlatformAdmin;
}

@ObjectType({ description: '공지사항 목록 조회 (관리자) output' })
export class SeeNoticesByAdminOutput {
  @Field(() => [NoticesOnSeeNoticesByAdminOutput], {
    description: '공지사항들',
  })
  notices: NoticesOnSeeNoticesByAdminOutput[];

  @Field(() => Int, { description: '총 개수' })
  totalCount: number;
}
