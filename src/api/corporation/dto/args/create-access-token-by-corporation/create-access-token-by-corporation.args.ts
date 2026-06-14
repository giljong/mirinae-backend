import { ArgsType, Field } from '@nestjs/graphql';
import { Transform } from 'class-transformer';
import { IsString, MinLength } from 'class-validator';

@ArgsType()
export class CreateAccessTokenByCorporationArgs {
  @Field({ description: '법인 로그인 ID' })
  @IsString({ message: '올바른 법인 로그인 ID를 입력하세요.' })
  @MinLength(1, { message: '법인 로그인 ID를 입력하세요.' })
  loginId: string;

  @Field({ description: '비밀번호' })
  @IsString({ message: '올바른 비밀번호를 입력하세요' })
  @MinLength(1, { message: '비밀번호를 입력하세요.' })
  @Transform((params) =>
    params.value ? String(params.value).toLocaleLowerCase() : null,
  )
  password: string;
}
