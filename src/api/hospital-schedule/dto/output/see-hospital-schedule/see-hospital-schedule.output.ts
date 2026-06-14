import { Field, ObjectType } from '@nestjs/graphql';
import { HospitalSchedule } from 'src/models';

@ObjectType({ description: '병원 스케쥴 조회 output' })
export class SeeHospitalScheduleOutput {
  @Field(() => [HospitalScheduleOnSeeHospitalScheduleOutput], {
    description: '병원 스케쥴(예약 불가일)',
  })
  hospitalSchedules: HospitalScheduleOnSeeHospitalScheduleOutput[];

  @Field({ description: '토요일', nullable: true })
  saturday?: string;

  @Field({ description: '일요일', nullable: true })
  sunday?: string;

  @Field({ description: '공휴일', nullable: true })
  holiday?: string;
}

@ObjectType({ description: '병원 스케쥴 조회 output - 병원 스케쥴' })
class HospitalScheduleOnSeeHospitalScheduleOutput extends HospitalSchedule {
  @Field(() => Boolean, { description: '공휴일 여부' })
  isHoliday: boolean;
}
