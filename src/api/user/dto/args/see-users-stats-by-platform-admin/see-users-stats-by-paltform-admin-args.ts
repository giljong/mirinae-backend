import { ArgsType, Field } from '@nestjs/graphql';
import { IsDate } from 'class-validator';
@ArgsType()
export class SeeUsersStatsByPlatformAdminArgs {
  @Field(() => Date, {
    description: '기준 일',
  })
  @IsDate({ message: '올바른 날짜를 넣어주세요' })
  referDate: Date;
}
