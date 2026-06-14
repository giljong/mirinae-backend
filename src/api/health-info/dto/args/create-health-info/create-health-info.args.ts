import { ArgsType, Field } from '@nestjs/graphql';
import { IsBoolean, IsString, Length } from 'class-validator';

@ArgsType()
export class CreateHealthInfoArgs {
  @Field({
    description: '제목',
  })
  @IsString({
    message: '올바른 제목을 입력하세요.',
  })
  @Length(1, 500, {
    message: '제목은 1~500자 내로 입력 가능합니다.',
  })
  title: string;

  @Field({
    description: '내용',
  })
  @IsString({
    message: '올바른 내용을 입력하세요.',
  })
  @Length(1, 50000, {
    message: '내용은 1~50,000자 내로 입력 가능합니다.',
  })
  content: string;

  @Field({
    description: '상단고정 여부',
  })
  @IsBoolean({ message: '올바른 상단고정 여부를 입력하세요.' })
  isFix: boolean;
}
