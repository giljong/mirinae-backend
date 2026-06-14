import { ArgsType, Field, Int } from '@nestjs/graphql';
import { IsInt } from 'class-validator';

@ArgsType()
export class DeletePolicyArgs {
  @Field(() => Int, {
    description: '약관 ID',
  })
  @IsInt({ message: '올바른 약관 ID를 입력하세요.' })
  id: number;
}
