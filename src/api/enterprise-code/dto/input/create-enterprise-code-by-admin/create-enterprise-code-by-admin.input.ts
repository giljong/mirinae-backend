import { InputType, Field } from '@nestjs/graphql';
import { IsEmail } from 'class-validator';

@InputType({ description: '기업 추천 코드 발급 input' })
export class CreateEnterpriseCodeByAdminInput {
  @Field({ description: '이메일' })
  @IsEmail(
    {},
    {
      message: '올바른 이메일을 입력하세요.',
    },
  )
  email: string;
}
