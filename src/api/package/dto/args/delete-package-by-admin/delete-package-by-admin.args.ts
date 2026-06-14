import { ArgsType, Field, Int } from '@nestjs/graphql';
import { IsInt } from 'class-validator';

@ArgsType()
export class DeletePackageByAdminArgs {
  @Field(() => Int, { description: '패키지 ID' })
  @IsInt({
    message: '올바른 패키지 ID 값이 아닙니다.',
  })
  id: number;
}
