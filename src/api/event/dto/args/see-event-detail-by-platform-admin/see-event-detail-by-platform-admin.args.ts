import { ArgsType, Field, Int } from '@nestjs/graphql';
import { IsInt } from 'class-validator';

@ArgsType()
export class SeeEventDetailByPlatformAdminArgs {
  @Field(() => Int, { description: '이벤트 ID' })
  @IsInt({ message: '올바른 이벤트 ID를 입력하세요.' })
  id: number;
}
