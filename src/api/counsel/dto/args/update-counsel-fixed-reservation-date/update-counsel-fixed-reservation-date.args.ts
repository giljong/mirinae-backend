import { ArgsType, Field, Int } from '@nestjs/graphql';
import { IsDate, IsInt, Min } from 'class-validator';

@ArgsType()
export class UpdateCounselFixedReservationDateArgs {
  @Field(() => Int, { description: '상담 ID' })
  @IsInt({ message: '올바른 상담 ID를 입력하세요.' })
  @Min(0, { message: '올바른 상담 ID를 입력하세요.' })
  id: number;

  @Field({
    description: '예약 확정일',
  })
  @IsDate({
    message: '올바른 예약 확정일을 입력하세요.',
  })
  fixedReservationDate: Date;
}
