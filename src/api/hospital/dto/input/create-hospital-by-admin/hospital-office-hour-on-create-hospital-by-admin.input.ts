import { Field, InputType } from '@nestjs/graphql';
import { IsString, Length } from 'class-validator';

@InputType({ description: '병원 생성 (관리자) - 진료 시간 input' })
export class HospitalOfficeHourOnCreateHospitalByAdminInput {
  @Field({ description: '평일 진료 시간' })
  @IsString({ message: '올바른 평일 진료 시간을 입력하세요.' })
  @Length(1, 50, { message: '50자 이내로 입력해야 합니다.' })
  weekday: string;

  @Field({ description: '토요일 진료 시간' })
  @IsString({ message: '올바른 토요일 진료 시간을 입력하세요.' })
  @Length(1, 50, { message: '50자 이내로 입력해야 합니다.' })
  saturday: string;

  @Field({ description: '일요일 진료 시간' })
  @IsString({ message: '올바른 일요일 진료 시간을 입력하세요.' })
  @Length(1, 50, { message: '50자 이내로 입력해야 합니다.' })
  sunday: string;

  @Field({ description: '공휴일 진료 시간' })
  @IsString({ message: '올바른 공휴일 진료 시간을 입력하세요.' })
  @Length(1, 50, { message: '50자 이내로 입력해야 합니다.' })
  holiday: string;

  @Field({ description: '점심 시간' })
  @IsString({ message: '올바른 점심 시간을 입력하세요.' })
  @Length(1, 50, { message: '50자 이내로 입력해야 합니다.' })
  lunchTime: string;

  @Field({ description: '휴무' })
  @IsString({ message: '올바른 휴무 정보를 입력하세요.' })
  @Length(1, 50, { message: '50자 이내로 입력해야 합니다.' })
  dayOff: string;

  @Field({ description: '야간 진료' })
  @IsString({ message: '올바른 야간 진료 정보를 입력하세요.' })
  @Length(1, 50, { message: '50자 이내로 입력해야 합니다.' })
  nightClinic: string;
}
