import { ArgsType, Field } from '@nestjs/graphql';
import { Transform } from 'class-transformer';
import { IsEmail, IsString, Matches } from 'class-validator';
import { regexPassword } from 'src/utils';

@ArgsType()
export class CreateAccessTokenByEnterpriseAdminArgs {
  @Field({ description: '이메일(아이디)' })
  @IsEmail(
    {},
    {
      message: '올바른 아이디(이메일)를 입력하세요.',
    },
  )
  email: string;

  @Field({ description: '비밀번호' })
  @IsString({ message: '올바른 비밀번호를 입력하세요.' })
  @Matches(regexPassword, {
    message:
      '비밀번호는 영문,숫자,특수문자를 포함하여 8~20자 이내로 입력해주세요.',
  })
  @Transform((params) => String(params.value).toLocaleLowerCase())
  password: string;
}
