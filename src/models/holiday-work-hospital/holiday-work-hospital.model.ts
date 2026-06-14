import { Field, Int, ObjectType } from '@nestjs/graphql';

@ObjectType({ description: 'FAQ' })
export class HolidayWorkHospital {
  @Field(() => Int, { description: 'ID' })
  id: number;

  @Field({ description: '병원 ID' })
  hospitalId: string;

  @Field(() => Date, { description: '쉬지 않는 공휴일 날짜' })
  nonStopHolidayDate: Date;

  @Field(() => Date, { description: '생성일' })
  createdAt: Date;
}
