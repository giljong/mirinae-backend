import { ArgsType, Field, Int } from '@nestjs/graphql';
import {
  ArrayNotEmpty,
  IsArray,
  IsDate,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Length,
  Min,
  ValidateNested,
} from 'class-validator';
import { HospitalScheduleKind } from 'src/models';
import { CreateHospitalScheduleInput } from '../../input';
import { Type } from 'class-transformer';

@ArgsType()
export class CreateHospitalScheduleArgs {
  @Field(() => Int, { description: '병원 코드', nullable: true })
  @IsOptional()
  @IsInt({ message: '올바른 병원 코드를 입력하세요.' })
  @Min(0, { message: '올바른 병원 코드를 입력하세요.' })
  code: number;

  @Field(() => HospitalScheduleKind, { description: '예약 불가 종류' })
  @IsEnum(HospitalScheduleKind, {
    message: '올바른 예약 불가 종류를 입력하세요.',
  })
  kind: HospitalScheduleKind;

  @Field(() => [CreateHospitalScheduleInput], {
    description: '예약 불가일 배열',
  })
  @IsArray({ message: '올바른 예약 불가일 배열을 입력하세요.' })
  @ArrayNotEmpty({ message: '예약 불가일 배열을 입력하세요.' })
  @Type(() => CreateHospitalScheduleInput)
  @ValidateNested()
  dates: CreateHospitalScheduleInput[];

  @Field(() => String, { description: '예약 불가 사유', nullable: true })
  @IsOptional()
  @IsString({ message: '올바른 예약 불가 사유를 입력하세요.' })
  @Length(1, 30, { message: '예약 불가 사유는 1~30자 입니다.' })
  content: string;
}
