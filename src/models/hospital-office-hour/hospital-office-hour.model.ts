import { Field, Int, ObjectType } from '@nestjs/graphql';
import { Hospital } from '..';

@ObjectType({ description: '병원 진료 시간' })
export class HospitalOfficeHour {
  @Field(() => Int, { description: 'ID' })
  id: number;

  @Field({ description: '평일 진료 시간' })
  weekday: string;

  @Field({ description: '토요일 진료 시간' })
  saturday: string;

  @Field({ description: '일요일 진료 시간' })
  sunday: string;

  @Field({ description: '공휴일 진료 시간' })
  holiday: string;

  @Field({ description: '점심 시간' })
  lunchTime: string;

  @Field({ description: '휴무' })
  dayOff: string;

  @Field({ description: '야간 진료' })
  nightClinic: string;

  // 병원
  hospital: Hospital;
}
