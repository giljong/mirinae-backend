import { ArgsType, Field, Int } from '@nestjs/graphql';
import { IsDate, IsInt, IsOptional, Min } from 'class-validator';
@ArgsType()
export class CreateHolidayWorkHospitalArgs {
  @Field(() => Int, { description: '병원 코드', nullable: true })
  @IsOptional()
  @IsInt({ message: '올바른 병원 코드를 입력하세요.' })
  @Min(0, { message: '올바른 병원 코드를 입력하세요.' })
  code: number;

  @Field(() => Date, {
    description: '공휴일',
  })
  @IsDate({ message: '올바른 공휴일을 입력하세요.' })
  date: Date;
}
