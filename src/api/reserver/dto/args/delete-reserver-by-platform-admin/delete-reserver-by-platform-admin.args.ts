import { ArgsType, Field, Int } from '@nestjs/graphql';
import { IsInt } from 'class-validator';

@ArgsType()
export class DeleteReserverByPlatformAdminArgs {
  @Field(() => Int, { description: '추가 예약자 ID' })
  @IsInt({ message: '올바른 추가 예약자 ID를 입력하세요.' })
  id: number;
}
