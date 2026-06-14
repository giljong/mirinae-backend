import { Field, Int, ObjectType } from '@nestjs/graphql';
import { PlatformAdmin } from 'src/models';

@ObjectType({ description: '관리자 목록 조회 (관리자) output' })
export class SeePlatformAdminsByAdminOutput {
  @Field(() => [PlatformAdmin], { description: '관리자들' })
  platformAdmins: PlatformAdmin[];

  @Field(() => Int, { description: '총 개수' })
  totalCount: number;
}
