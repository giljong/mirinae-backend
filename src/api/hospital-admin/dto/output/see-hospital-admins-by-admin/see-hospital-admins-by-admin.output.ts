import { Field, Int, ObjectType } from '@nestjs/graphql';
import { Hospital, HospitalAdmin } from 'src/models';

@ObjectType({
  description: '병원 관리자 목록 조회 (관리자) output - 병원 관리자',
})
class HospitalAdminOnSeeHospitalAdminsByAdminOutput extends HospitalAdmin {
  @Field(() => Hospital, { description: '병원' })
  hospital: Hospital;
}

@ObjectType({ description: '병원 관리자 목록 조회 (관리자) output' })
export class SeeHospitalAdminsByAdminOutput {
  @Field(() => [HospitalAdminOnSeeHospitalAdminsByAdminOutput], {
    description: '병원 관리자들',
  })
  hospitalAdmins: HospitalAdminOnSeeHospitalAdminsByAdminOutput[];

  @Field(() => Int, { description: '총 개수' })
  totalCount: number;
}
