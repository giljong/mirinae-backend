import { Field, Int, ObjectType } from '@nestjs/graphql';

@ObjectType()
class GraphDataOnSeeHospitalDashboardOutput {
  @Field({ description: '일자' })
  day: Date;

  @Field(() => Int, { description: '값' })
  result: number;
}

@ObjectType()
export class SeeHospitalDashboardOutput {
  @Field(() => [GraphDataOnSeeHospitalDashboardOutput], {
    description: '회원 수',
  })
  dayFixReservationCount: GraphDataOnSeeHospitalDashboardOutput[];

  @Field(() => [GraphDataOnSeeHospitalDashboardOutput], {
    description: '제휴 병원 수',
  })
  monthFixReservationCount: GraphDataOnSeeHospitalDashboardOutput[];
}
