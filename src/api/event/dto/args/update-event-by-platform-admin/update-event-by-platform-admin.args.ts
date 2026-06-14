import { ArgsType, Field, Int } from '@nestjs/graphql';
import {
  ArrayNotEmpty,
  IsInt,
  IsOptional,
  IsString,
  Length,
  MinLength,
} from 'class-validator';

@ArgsType()
export class UpdateEventByPlatformAdminArgs {
  @Field(() => Int, { description: '이벤트 ID' })
  @IsInt({ message: '올바른 이벤트 ID를 입력하세요.' })
  id: number;

  @Field({ description: '썸네일 이미지명', nullable: true })
  @IsOptional()
  @IsString({ message: '올바른 썸네일 이미지명을 입력하세요.' })
  @MinLength(1, { message: '썸네일 이미지명은 최소 1자 입니다.' })
  thumbnail: string;

  @Field({ description: '배너 이미지명', nullable: true })
  @IsOptional()
  @IsString({ message: '올바른 배너 이미지명을 입력하세요.' })
  @MinLength(1, { message: '배너 이미지명은 최소 1자 입니다.' })
  bannerImage: string;

  @Field({
    description: '제목',
    nullable: true,
  })
  @IsOptional()
  @IsString({
    message: '올바른 제목을 입력하세요.',
  })
  @Length(1, 100, {
    message: '제목은 1~100자 내로 입력 가능합니다.',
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

  @Field(() => [Int], { description: '패키지 ID 배열' })
  @IsOptional()
  @ArrayNotEmpty({ message: '패키지 ID를 입력하세요.' })
  packageIds: number[];
}
