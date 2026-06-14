import { ArgsType, Field, Int } from '@nestjs/graphql';
import { IsInt } from 'class-validator';

@ArgsType()
export class ToggleCounselIsNationalArgs {
  @Field(() => Int, { description: '검진 상담 ID' })
  @IsInt({ message: '올바른 검진상담 ID를 입력해주세요.' })
  id: number;
}
