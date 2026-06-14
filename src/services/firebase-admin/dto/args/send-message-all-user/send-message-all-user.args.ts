import { ArgsType, Field } from '@nestjs/graphql';
import { IsString, Length } from 'class-validator';

@ArgsType()
export class SendMessageAllUserArgs {
  @Field({ description: '제목' })
  @IsString({ message: '올바른 제목을 입력하세요.' })
  @Length(1, 50, { message: '제목은 50자내로 입력하세요.' })
  title: string;

  @Field({ description: '내용' })
  @IsString({ message: '올바른 내용을 입력하세요.' })
  @Length(1, 100, { message: '내용은 100자내로 입력하세요.' })
  body: string;
}
