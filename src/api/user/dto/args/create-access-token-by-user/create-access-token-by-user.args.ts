import { ArgsType, Field } from '@nestjs/graphql';
import { Transform } from 'class-transformer';
import { IsEnum, IsOptional, IsString, MinLength } from 'class-validator';
import { LoginKind } from 'src/models';

@ArgsType()
export class CreateAccessTokenByUserArgs {
  @Field(() => LoginKind, { description: '로그인 종류' })
  @IsEnum(LoginKind, { message: '올바른 형식의 로그인 종류를 입력하세요.' })
  kind: LoginKind;

  @Field({ description: '이메일(아이디)', nullable: true })
  @IsOptional()
  @IsString({ message: '올바른 아이디(이메일)를 입력하세요.' })
  @MinLength(1, { message: '아이디(이메일)를 입력하세요.' })
  email?: string;

  @Field({ description: '비밀번호', nullable: true })
  @IsOptional()
  @IsString({ message: '올바른 비밀번호를 입력하세요' })
  @MinLength(1, { message: '비밀번호를 입력하세요.' })
  @Transform((params) =>
    params.value ? String(params.value).toLocaleLowerCase() : null,
  )
  password?: string;

  @Field({ description: '소셜로그인 토큰', nullable: true })
  @IsOptional()
  @IsString({ message: '올바른 토큰 입력하세요.' })
  socialToken?: string;
}
