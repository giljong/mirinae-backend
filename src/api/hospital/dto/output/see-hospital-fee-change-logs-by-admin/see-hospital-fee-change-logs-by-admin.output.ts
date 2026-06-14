import { Field, Int, ObjectType } from '@nestjs/graphql';
import { FeeChangeLog, PlatformAdmin } from 'src/models';

@ObjectType({
  description: '병원 수수료 변경 이력 조회 (관리자) - 수수료 변경 이력',
})
export class FeeChangeLogOnSeeHospitalFeeChangeLogsByAdminOutput extends FeeChangeLog {
  @Field(() => PlatformAdmin, { description: '관리자' })
  platformAdmin: PlatformAdmin;
}
@ObjectType({ description: '병원 수수료 변경 이력 조회 (관리자)' })
export class SeeHospitalFeeChangeLogsByAdminOutput {
  @Field(() => [FeeChangeLogOnSeeHospitalFeeChangeLogsByAdminOutput], {
    description: '병원 수수료 변경 이력들',
  })
  hospitalFeeChangeLogs: FeeChangeLogOnSeeHospitalFeeChangeLogsByAdminOutput[];

  @Field(() => Int, { description: '총 개수' })
  totalCount: number;
}
