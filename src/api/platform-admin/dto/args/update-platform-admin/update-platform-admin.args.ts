import { ArgsType, Field, Int } from '@nestjs/graphql';
import { Transform } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsEmail,
  IsOptional,
  IsString,
  Length,
  Matches,
} from 'class-validator';
import { regexPassword } from 'src/utils';

@ArgsType()
export class UpdatePlatformAdminArgs {
  @Field({ description: '아이디(이메일)' })
  @IsEmail(
    {},
    {
      message: '올바른 아이디(이메일)를 입력하세요.',
    },
  )
  email: string;

  @Field({ description: '비밀번호', nullable: true })
  @IsOptional()
  @IsString({ message: '올바른 비밀번호를 입력하세요.' })
  @Matches(regexPassword, {
    message:
      '비밀번호는 영문,숫자,특수문자를 포함하여 8~20자 이내로 입력해주세요.',
  })
  @Transform((params) => String(params.value).toLocaleLowerCase())
  password: string;

  @Field({ description: '이름', nullable: true })
  @IsOptional()
  @IsString({ message: '올바른 이름을 입력하세요.' })
  @Length(1, 10, {
    message: '올바른 신청인 이름을 입력하세요.',
  })
  name: string;

  @Field({ description: '연락처', nullable: true })
  @IsOptional()
  @IsString({ message: '올바른 연락처를 입력하세요.' })
  @Length(1, 13, {
    message: '연락처는 1~13자 내로 입력하세요.',
  })
  phone: string;

  @Field(() => [Int], { description: '권한 id 배열', nullable: true })
  @IsOptional()
  @IsArray({
    message: '권한 입력 형식이 올바르지 않습니다.',
  })
  @ArrayMaxSize(100, {
    message: '권한은 100개 이하로 선택하세요.',
  })
  platformAdminRoleIds: number[];
}
