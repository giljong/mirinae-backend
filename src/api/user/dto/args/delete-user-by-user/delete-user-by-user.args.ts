import { ArgsType, Field, Int } from '@nestjs/graphql';
import { IsInt, Min } from 'class-validator';

@ArgsType()
export class DeleteUserByUserArgs {
  @Field(() => Int, { description: '탈퇴 사유 ID' })
  @IsInt({ message: '올바른 탈퇴 사유 ID 를 입력하세요.' })
  @Min(0, { message: '올바른 탈퇴 사유 ID 를 입력하세요.' })
  withdrawalCategoryId: number;
}
