import { ArgsType, Field, Int } from '@nestjs/graphql';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsNumber,
  IsNumberString,
  IsOptional,
  IsString,
  Length,
  Min,
  MinLength,
  ValidateNested,
} from 'class-validator';
import {
  GiftFileOnCreateGiftInput,
  GiftNotificationCreateGiftInput,
} from '../../input';

@ArgsType()
export class CreateGiftArgs {
  @Field({
    description: '상품명',
  })
  @IsString({ message: '올바른 질문을 입력하세요.' })
  @Length(1, 20, { message: '질문은 1~20자 내로 입력 가능합니다.' })
  name: string;

  @Field({
    description: '가격',
  })
  @IsNumberString({ message: '올바른 가격을 입력하세요.' })
  @Length(1, 10, { message: '가격은 1~10자 내로 입력 가능합니다.' })
  price: string;

  @Field(() => Int, {
    description: '최소 수량',
  })
  @IsNumber({}, { message: '올바른 최소 수량을 입력하세요.' })
  @Min(1, { message: '최소 수량은 1 이상 입력 가능합니다.' })
  minQuantity: number;

  @Field(() => Int, {
    description: '최대 수량',
    nullable: true,
  })
  @IsOptional()
  @IsNumber({}, { message: '올바른 최대 수량을 입력하세요.' })
  @Min(1, { message: '최대 수량은 1 이상 입력 가능합니다.' })
  maxQuantity: number | null = null;

  @Field({
    description: '상세 정보',
  })
  @IsString({ message: '올바른 상세 정보를 입력하세요.' })
  @MinLength(1, { message: '상세 정보는 1자 이상 입력 가능합니다.' })
  info: string;

  @Field(() => Boolean, { description: '노출 여부' })
  @IsBoolean({ message: '올바른 노출 여부를 입력하세요.' })
  isVisible: boolean;

  @Field(() => [GiftFileOnCreateGiftInput], { description: '상품 고시' })
  @IsArray()
  @Type(() => GiftFileOnCreateGiftInput)
  @ValidateNested()
  giftFiles: GiftFileOnCreateGiftInput[];

  @Field(() => [GiftNotificationCreateGiftInput], { description: '상품 고시' })
  @IsArray()
  @Type(() => GiftNotificationCreateGiftInput)
  @ValidateNested()
  giftNotifications: GiftNotificationCreateGiftInput[];
}
