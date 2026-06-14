import { InputType, Field, Int } from '@nestjs/graphql';
import { IsInt } from 'class-validator';

@InputType()
export class UpdateCheckupMediumTypeIndexInput {
  @Field(() => Int, { description: '검진 중분류 ID' })
  @IsInt({ message: '올바른 중분류 ID를 입력하세요.' })
  id: number;
}
