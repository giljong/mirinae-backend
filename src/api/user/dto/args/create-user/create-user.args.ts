import { ArgsType, Field } from '@nestjs/graphql';
import { Transform } from 'class-transformer';
import {
  IsEmail,
  IsEnum,
  IsOptional,
  IsString,
  Matches,
  Length,
} from 'class-validator';
import { LoginKind } from 'src/models';
import { regexPassword } from 'src/utils';

@ArgsType()
export class CreateUserArgs {
  @Field(() => LoginKind, { description: '로그인 종류' })
  @IsEnum(LoginKind, { message: '올바른 형식의 로그인 종류를 입력하세요.' })
  kind: LoginKind;

  @Field({ description: '이메일(아이디)', nullable: true })
  @IsOptional()
  @IsEmail(
    {},
    {
      message: '올바른 아이디(이메일)를 입력하세요.',
    },
  )
  email?: string;

  @Field({ description: '비밀번호', nullable: true })
  @IsOptional()
  @IsString({
    message:
      '비밀번호는 영문,숫자,특수문자($@$!%*#?&)를 포함하여 8~20자 이내로 입력해주세요.',
  })
  @Matches(regexPassword, {
    message:
      '비밀번호는 영문,숫자,특수문자($@$!%*#?&)를 포함하여 8~20자 이내로 입력해주세요.',
  })
  @Transform((params) =>
    params.value ? String(params.value).toLocaleLowerCase() : null,
  )
  password?: string;

  @Field({ description: 'imp uid', nullable: true })
  @IsOptional()
  @IsString({ message: '올바른 impUid를 입력하세요.' })
  @Length(1, 100, { message: 'impUid는 최대 100자 내로 입력하세요.' })
  impUid: string;

  @Field({ description: '소셜로그인 토큰', nullable: true })
  @IsOptional()
  @IsString({ message: '올바른 토큰을 입력하세요.' })
  socialToken?: string;
}
