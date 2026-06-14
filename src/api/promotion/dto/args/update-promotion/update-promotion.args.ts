import { ArgsType, Field, Int } from '@nestjs/graphql';
import {
  IsBoolean,
  IsDate,
  IsInt,
  IsOptional,
  IsString,
  Length,
} from 'class-validator';

@ArgsType()
export class UpdatePromotionArgs {
  @Field(() => Int, { description: '프로모션 ID' })
  @IsInt({
    message: '올바른 프로모션 ID를 입력하세요.',
  })
  id: number;

  @Field({
    description: '제목',
    nullable: true,
  })
  @IsOptional()
  @IsString({
    message: '올바른 제목을 입력하세요.',
  })
  @Length(1, 500, {
    message: '제목은 1~500자 내로 입력 가능합니다.',
  })
  title: string;

  @Field({
    description: '내용',
    nullable: true,
  })
  @IsOptional()
  @IsString({
    message: '올바른 내용을 입력하세요.',
  })
  @Length(1, 50000, {
    message: '내용은 1~50,000자 내로 입력 가능합니다.',
  })
  content: string;

  @Field({ description: '고정 여부', nullable: true })
  @IsOptional()
  @IsBoolean({ message: '올바른 고정 여부를 입력하세요' })
  isFix: boolean;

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
}
