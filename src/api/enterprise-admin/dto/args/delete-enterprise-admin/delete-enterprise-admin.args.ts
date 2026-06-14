import { ArgsType, Field } from '@nestjs/graphql';
import { IsEmail } from 'class-validator';

@ArgsType()
export class DeleteEnterpriseAdminArgs {
  @Field({ description: '아이디(이메일)' })
  @IsEmail(
    {},
    {
      message: '올바른 아이디(이메일)를 입력하세요.',
    },
  )
  email: string;
}
