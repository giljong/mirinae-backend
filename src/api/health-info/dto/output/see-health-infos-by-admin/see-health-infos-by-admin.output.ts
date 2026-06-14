import { Field, Int, ObjectType } from '@nestjs/graphql';
import { HealthInfo, PlatformAdmin } from 'src/models';

@ObjectType({ description: '건강 정보 조회 (관리자) output' })
class HealthInfosOnSeeHealthInfosByAdminOutput extends HealthInfo {
  @Field(() => PlatformAdmin, {
    description: '관리자',
  })
  platformAdmin: PlatformAdmin;
}

@ObjectType({ description: '건강 정보 조회 (관리자) output' })
export class SeeHealthInfosByAdminOutput {
  @Field(() => [HealthInfosOnSeeHealthInfosByAdminOutput], {
    description: '건강 정보들',
  })
  healthInfos: HealthInfosOnSeeHealthInfosByAdminOutput[];

  @Field(() => Int, { description: '총 개수' })
  totalCount: number;
}
