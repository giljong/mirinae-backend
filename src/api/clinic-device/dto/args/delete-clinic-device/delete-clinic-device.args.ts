import { ArgsType, Field, Int } from '@nestjs/graphql';
import { IsInt } from 'class-validator';

@ArgsType()
export class DeleteClinicDeviceArgs {
  @Field(() => Int, { description: '의료 장비 ID' })
  @IsInt({
    message: '올바른 의료 장비 ID를 입력하세요.',
  })
  id: number;
}
