import { ArgsType, Field, Int } from '@nestjs/graphql';
import { IsInt } from 'class-validator';

@ArgsType()
export class DeletePolicyCategoryByPlatformAdminArgs {
  @Field(() => Int, { description: '약관 종류 id' })
  @IsInt({ message: '올바른 약관 종류 id를 입력하세요.' })
  id: number;
}
