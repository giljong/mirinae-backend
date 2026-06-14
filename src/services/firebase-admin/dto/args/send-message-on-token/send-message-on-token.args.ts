import { ArgsType, Field } from '@nestjs/graphql';
import { IsEnum, IsOptional, IsString, Length } from 'class-validator';
import { MessageAction } from '../../enums';

@ArgsType()
export class SendMessageOnTokenArgs {
  @Field({ description: '받는 회원의 FCM 토큰' })
  @IsString({ message: '받는 회원의 FCM 토큰을 올바르게 입력하세요.' })
  @Length(1, 300, { message: '받는 회원의 FCM 토큰은 300자내로 입력하세요.' })
  fcmToken: string;

  @Field({ description: '제목' })
  @IsString({ message: '올바른 제목을 입력하세요.' })
  @Length(1, 50, { message: '제목은 50자내로 입력하세요.' })
  title: string;

  @Field({ description: '내용' })
  @IsString({ message: '올바른 내용을 입력하세요.' })
  @Length(1, 100, { message: '내용은 100자내로 입력하세요.' })
  body: string;

  @Field(() => MessageAction, { description: '액션명칭', nullable: true })
  @IsOptional()
  @IsEnum(MessageAction, { message: '올바른 액션명칭을 입력하세요.' })
  action?: MessageAction;
}
