import { ArgsType, Field } from '@nestjs/graphql';
import { IsDate } from 'class-validator';

@ArgsType()
export class SeeHospitalScheduleByHospitalAdminArgs {
  @Field(() => Date, { description: '조회 시작일' })
  @IsDate({ message: '올바른 조회 시작일를 입력하세요.' })
  gte: Date;

  @Field(() => Date, { description: '조회 종료일' })
  @IsDate({ message: '올바른 조회 종료일를 입력하세요.' })
  lt: Date;
}
