import { Field, InputType } from '@nestjs/graphql';
import { IsDate } from 'class-validator';

@InputType()
export class CreateHospitalScheduleInput {
  @Field(() => Date, { description: '예약 불가일' })
  @IsDate({ message: '올바른 예약 불가일을 입력하세요.' })
  date: Date;
}
