import { Field, InputType } from '@nestjs/graphql';
import { IsEmail, IsString } from 'class-validator';

@InputType()
export class DeleteUserEnterpriseCodeByPlatformAdminInput {
  @Field({ description: '이메일' })
  @IsEmail(
    {},
    {
      message: '올바른 이메일을 입력하세요.',
    },
  )
  email: string;
  @Field({ description: '기업 추천 코드' })
  @IsString({
    message: '기업 추천 코드를 입력하세요.',
  })
  enterpriseCode: string;
}
