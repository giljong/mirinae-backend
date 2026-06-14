import { ArgsType, Field, Int } from '@nestjs/graphql';
import { Type } from 'class-transformer';
import {
  ArrayNotEmpty,
  IsArray,
  IsNumber,
  ValidateNested,
} from 'class-validator';
import { UpdateGiftNotificationInput } from '../../input';

@ArgsType()
export class UpdateGiftNotificationArgs {
  @Field(() => Int, {
    description: '상품 ID',
  })
  @IsNumber({}, { message: '올바른 상품 ID를 입력하세요.' })
  giftId: number;

  @Field(() => [UpdateGiftNotificationInput], {
    description: '데이터',
  })
  @IsArray({ message: '올바른 데이터 배열을 입력하세요.' })
  @ArrayNotEmpty({ message: '데이터 배열을 입력하세요.' })
  @Type(() => UpdateGiftNotificationInput)
  @ValidateNested()
  inputs: UpdateGiftNotificationInput[];
}
