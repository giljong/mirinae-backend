import { Field, InputType } from '@nestjs/graphql';
import { IsString, MinLength } from 'class-validator';

@InputType()
export class GiftFileOnCreateGiftInput {
  @Field({ description: '파일명' })
  @IsString({ message: '올바른 파일명을 입력해주세요.' })
  @MinLength(1, { message: '파일명은 최소 1자 이상 입력해야 합니다.' })
  name: string;
}

@InputType()
export class GiftNotificationCreateGiftInput {
  @Field({ description: '제목' })
  @IsString({ message: '올바른 제목을 입력해주세요.' })
  @MinLength(1, { message: '제목은 최소 1자 이상 입력해야 합니다.' })
  title: string;

  @Field({ description: '내용' })
  @IsString({ message: '올바른 내용을 입력해주세요.' })
  @MinLength(1, { message: '내용은 최소 1자 이상 입력해야 합니다.' })
  content: string;
}
