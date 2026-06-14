import { ArgsType, Field, Int } from '@nestjs/graphql';
import { IsDate, IsInt, Min } from 'class-validator';

@ArgsType()
export class SeeHospitalScheduleArgs {
  @Field(() => Int, { description: '병원 코드' })
  @IsInt({ message: '올바른 병원 코드를 입력하세요.' })
  @Min(0, { message: '올바른 병원 코드를 입력하세요.' })
  code: number;

  @Field(() => Date, { description: '조회 시작일' })
  @IsDate({ message: '올바른 조회 시작일를 입력하세요.' })
  gte: Date;

  @Field(() => Date, { description: '조회 종료일' })
  @IsDate({ message: '올바른 조회 종료일를 입력하세요.' })
  lt: Date;
}
