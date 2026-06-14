import { ArgsType, Field, Int } from '@nestjs/graphql';
import {
  ArrayMaxSize,
  IsArray,
  IsDate,
  IsInt,
  IsOptional,
  IsString,
  Length,
  Min,
} from 'class-validator';

@ArgsType()
export class UpdateReviewByUserArgs {
  @Field(() => Int, { description: '이용 후기 ID' })
  @IsInt({ message: '올바른 후기 ID를 입력하세요.' })
  @Min(0, { message: '올바른 후기 ID를 입력하세요.' })
  id: number;

  @Field(() => Date, { description: '검진일', nullable: true })
  @IsOptional()
  @IsDate({
    message: '올바른 검진일을 입력하세요.',
  })
  checkupDate: Date;

  @Field(() => Int, { description: '병원 코드', nullable: true })
  @IsOptional()
  @IsInt({
    message: '올바른 병원 코드를 입력하세요.',
  })
  @Min(0, { message: '올바른 병원 코드를 입력하세요.' })
  code: number;

  @Field({ description: '이용 후기', nullable: true })
  @IsOptional()
  @IsString({ message: '올바른 이용 후기를 입력하세요.' })
  @Length(1, 50000, {
    message: '내용은 1~50,000자 내로 입력 가능합니다.',
  })
  content: string;

  @Field(() => [String], { description: '이용후기 이미지들', nullable: true })
  @IsArray({ message: '올바른 이용후기 이미지를 입력하세요.' })
  @IsOptional()
  @ArrayMaxSize(1, {
    message: '이용후기 이미지는 1장만 등록 가능합니다.',
  })
  images: string[];
}
