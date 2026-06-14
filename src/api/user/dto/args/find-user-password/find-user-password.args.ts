import { ArgsType, Field } from '@nestjs/graphql';
import { Transform } from 'class-transformer';
import { IsEmail, IsString, Length, Matches } from 'class-validator';
import { regexPassword } from 'src/utils';

@ArgsType()
export class FindUserPasswordArgs {
  @Field({ description: '이메일(아이디)' })
  @IsEmail(
    {},
    {
      message: '올바른 이메일을 입력하세요.',
    },
  )
  email: string;

  @Field({ description: 'imp uid' })
  @IsString({ message: '올바른 impUid를 입력하세요.' })
  @Length(1, 100, { message: 'impUid는 최대 100자 내로 입력하세요.' })
  impUid: string;

  @Field({ description: '비밀번호' })
  @IsString({
    message:
      '비밀번호는 영문,숫자,특수문자를 포함하여 8~20자 이내로 입력해주세요.',
  })
  @Matches(regexPassword, {
    message:
      '비밀번호는 영문,숫자,특수문자를 포함하여 8~20자 이내로 입력해주세요.',
  })
  @Transform((params) => String(params.value).toLocaleLowerCase())
  password: string;
}
