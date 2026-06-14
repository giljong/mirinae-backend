import { Field, Int, ObjectType } from '@nestjs/graphql';
import { HospitalScheduleKind } from '../enums';
import { Hospital } from '../hospital/hospital.model';

@ObjectType({ description: '병원 예약 불가 일자' })
export class HospitalSchedule {
  @Field(() => Int, { description: 'ID' })
  id: number;

  @Field(() => HospitalScheduleKind, { description: '예약 불가 종류' })
  kind: HospitalScheduleKind;

  @Field(() => Date, { description: '예약 불가일' })
  date: Date;

  @Field({ description: '예약 불가 사유', nullable: true })
  content?: string;

  hospital: Hospital;
}
