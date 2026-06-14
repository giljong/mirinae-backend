import { ArgsType, Field, Int } from '@nestjs/graphql';
import { IsInt } from 'class-validator';

@ArgsType()
export class DeleteClinicTypeArgs {
  @Field(() => Int, { description: '진료 항목 ID' })
  @IsInt({
    message: '올바른 진료 항목 ID를 입력하세요.',
  })
  id: number;
}
