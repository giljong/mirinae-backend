import { ArgsType, Field, Int } from '@nestjs/graphql';
import {
  IsBoolean,
  IsInt,
  IsOptional,
  IsString,
  Length,
} from 'class-validator';

@ArgsType()
export class UpdateHealthInfoArgs {
  @Field(() => Int, { description: '건강 정보 ID' })
  @IsInt({
    message: '올바른 건강 정보 ID를 입력하세요.',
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

  @Field({
    description: '상단고정 여부',
    nullable: true,
  })
  @IsOptional()
  @IsBoolean({ message: '올바른 상단고정 여부를 입력하세요.' })
  isFix: boolean;
}
