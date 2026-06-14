import { ArgsType, Field } from '@nestjs/graphql';
import { Transform } from 'class-transformer';
import {
  IsEmail,
  IsString,
  Matches,
  Length,
  IsOptional,
  MaxLength,
} from 'class-validator';
import { regexPassword } from 'src/utils';

@ArgsType()
export class CreateEnterpriseAdminArgs {
  @Field(() => String, { description: '기업 코드' })
  @IsString({
    message: '올바른 기업 코드를 입력하세요.',
  })
  @Length(9, 9, { message: '올바른 기업 코드를 입력하세요.' })
  code: string;

  @Field({ description: '아이디(이메일)' })
  @IsEmail(
    {},
    {
      message: '올바른 아이디(이메일)를 입력하세요.',
    },
  )
  email: string;

  @Field({ description: '이름', nullable: true })
  @IsOptional()
  @IsString({ message: '올바른 이름을 입력하세요.' })
  @MaxLength(10, {
    message: '올바른 관리자 이름을 입력하세요.',
  })
  name: string;

  @Field({ description: '연락처', nullable: true })
  @IsOptional()
  @IsString({ message: '올바른 연락처를 입력하세요.' })
  @MaxLength(13, {
    message: '연락처는 1~13자 내로 입력하세요.',
  })
  phone: string;

  @Field({ description: '비밀번호' })
  @IsString({ message: '올바른 비밀번호를 입력하세요.' })
  @Matches(regexPassword, {
    message:
      '비밀번호는 영문,숫자,특수문자를 포함하여 8~20자 이내로 입력해주세요.',
  })
  @Transform((params) => String(params.value).toLocaleLowerCase())
  password: string;
}
