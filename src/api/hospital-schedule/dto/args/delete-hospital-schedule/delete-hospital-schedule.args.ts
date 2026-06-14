import { ArgsType, Field, Int } from '@nestjs/graphql';
import { ArrayNotEmpty, IsArray } from 'class-validator';

@ArgsType()
export class DeleteHospitalScheduleArgs {
  @Field(() => [Int], { description: '병원 스케쥴 ID 배열' })
  @IsArray({ message: '올바른 병원 스케쥴 ID를 입력하세요.' })
  @ArrayNotEmpty({ message: '올바른 병원 스케쥴 ID를 입력하세요.' })
  ids: number[];
}
