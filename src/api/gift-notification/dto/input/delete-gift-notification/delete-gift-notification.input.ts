import { Field, InputType, Int } from '@nestjs/graphql';
import { IsNumber, IsOptional } from 'class-validator';

@InputType()
export class DeleteGiftNotificationInput {
  @Field(() => Int, {
    description: '상품 고시 ID',
  })
  @IsOptional()
  @IsNumber({}, { message: '올바른 상품 고시 ID를 입력하세요.' })
  id: number;
}
