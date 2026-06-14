import { ArgsType, Field } from '@nestjs/graphql';
import {
  IsDate,
  IsEnum,
  IsNumberString,
  IsOptional,
  IsString,
} from 'class-validator';
import { BannerPosition } from 'src/models';

@ArgsType()
export class CreateBannerArgs {
  @Field(() => BannerPosition, {
    description: '배너 위치',
  })
  @IsEnum(BannerPosition, {
    message: '올바른 시작일을 입력하세요.',
  })
  position: BannerPosition;

  @Field({
    description: '시작일',
  })
  @IsDate({
    message: '올바른 시작일을 입력하세요.',
  })
  startedAt: Date;

  @Field({
    description: '종료일',
  })
  @IsDate({
    message: '올바른 종료일을 입력하세요.',
  })
  endedAt: Date;

  @Field({
    description: '가격',
  })
  @IsNumberString({}, { message: '올바른 가격을 입력하세요.' })
  price: string;

  @Field({
    description: '이미지 url',
    nullable: true,
  })
  @IsOptional()
  @IsString({ message: '올바른 이미지 url을 입력하세요.' })
  url: string;
}
