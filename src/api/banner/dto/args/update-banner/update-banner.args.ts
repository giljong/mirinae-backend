import { ArgsType, Field, Int } from '@nestjs/graphql';
import {
  IsDate,
  IsInt,
  IsNumberString,
  IsOptional,
  IsString,
} from 'class-validator';

@ArgsType()
export class UpdateBannerArgs {
  @Field(() => Int, { description: '배너 ID' })
  @IsInt({
    message: '올바른 배너 ID를 입력하세요.',
  })
  id: number;

  @Field({
    description: '시작일',
    nullable: true,
  })
  @IsOptional()
  @IsDate({
    message: '올바른 시작일을 입력하세요.',
  })
  startedAt: Date;

  @Field({
    description: '종료일',
    nullable: true,
  })
  @IsOptional()
  @IsDate({
    message: '올바른 종료일을 입력하세요.',
  })
  endedAt: Date;

  @Field({
    description: '가격',
    nullable: true,
  })
  @IsOptional()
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
