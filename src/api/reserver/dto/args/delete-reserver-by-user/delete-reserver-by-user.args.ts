import { ArgsType, Field, Int } from '@nestjs/graphql';
import { IsInt, Min } from 'class-validator';

@ArgsType()
export class DeleteReserverByUserArgs {
  @Field(() => Int, { description: '추가 예약자 ID' })
  @IsInt({ message: '올바른 추가 예약자 ID를 입력해주세요' })
  @Min(0, { message: '올바른 추가 예약자 ID를 입력해주세요' })
  id: number;
}
