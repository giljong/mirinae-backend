import { ArgsType, Field, Int } from '@nestjs/graphql';
import { IsEnum, IsInt, IsOptional, IsString, Length } from 'class-validator';
import { HospitalScheduleKind } from 'src/models';

@ArgsType()
export class UpdateHospitalScheduleArgs {
  @Field(() => Int, { description: '병원 일정 ID' })
  @IsInt({ message: '올바른 병원 일정 ID를 입력하세요.' })
  id: number;

  @Field(() => HospitalScheduleKind, { description: '예약 불가 종류' })
  @IsEnum(HospitalScheduleKind, {
    message: '올바른 예약 불가 종류를 입력하세요.',
  })
  kind: HospitalScheduleKind;

  @Field(() => String, { description: '예약 불가 사유', nullable: true })
  @IsOptional()
  @IsString({ message: '올바른 예약 불가 사유를 입력하세요.' })
  @Length(1, 30, { message: '예약 불가 사유는 1~30자 입니다.' })
  content: string;
}
