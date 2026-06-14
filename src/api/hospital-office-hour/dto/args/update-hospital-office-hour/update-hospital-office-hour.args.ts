import { ArgsType, Field, Int } from '@nestjs/graphql';
import { IsInt, IsString, MaxLength, Min } from 'class-validator';

@ArgsType()
export class UpdateHospitalOfficeHourArgs {
  @Field(() => Int, { description: '병원 코드' })
  @IsInt({
    message: '올바른 병원 코드를 입력하세요.',
  })
  @Min(0, { message: '올바른 병원 코드를 입력하세요.' })
  code: number;

  @Field({ description: '평일 진료 시간' })
  @IsString({ message: '올바른 평일 진료 시간을 입력하세요.' })
  @MaxLength(50, { message: '50자 이내로 입력해야 합니다.' })
  weekday: string;

  @Field({ description: '토요일 진료 시간' })
  @IsString({ message: '올바른 토요일 진료 시간을 입력하세요.' })
  @MaxLength(50, { message: '50자 이내로 입력해야 합니다.' })
  saturday: string;

  @Field({ description: '일요일 진료 시간' })
  @IsString({ message: '올바른 일요일 진료 시간을 입력하세요.' })
  @MaxLength(50, { message: '50자 이내로 입력해야 합니다.' })
  sunday: string;

  @Field({ description: '공휴일 진료 시간' })
  @IsString({ message: '올바른 공휴일 진료 시간을 입력하세요.' })
  @MaxLength(50, { message: '50자 이내로 입력해야 합니다.' })
  holiday: string;

  @Field({ description: '점심 시간' })
  @IsString({ message: '올바른 점심 시간을 입력하세요.' })
  @MaxLength(50, { message: '50자 이내로 입력해야 합니다.' })
  lunchTime: string;

  @Field({ description: '휴무' })
  @IsString({ message: '올바른 휴무 정보를 입력하세요.' })
  @MaxLength(50, { message: '50자 이내로 입력해야 합니다.' })
  dayOff: string;

  @Field({ description: '야간 진료' })
  @IsString({ message: '올바른 야간 진료 정보를 입력하세요.' })
  @MaxLength(50, { message: '50자 이내로 입력해야 합니다.' })
  nightClinic: string;
}
