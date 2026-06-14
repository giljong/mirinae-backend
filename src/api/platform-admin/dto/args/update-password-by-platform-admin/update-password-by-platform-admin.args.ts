import { ArgsType, Field } from '@nestjs/graphql';
import { Transform } from 'class-transformer';
import { IsString, Matches } from 'class-validator';
import { regexPassword } from 'src/utils';

@ArgsType()
export class UpdatePasswordByPlatformAdminArgs {
  @Field({ description: '현재 비밀번호' })
  @IsString({
    message:
      '현재 비밀번호는 영문,숫자,특수문자를 포함하여 8~20자 이내로 입력해주세요.',
  })
  @Matches(regexPassword, {
    message:
      '현재 비밀번호는 영문,숫자,특수문자를 포함하여 8~20자 이내로 입력해주세요.',
  })
  @Transform((params) => String(params.value).toLocaleLowerCase())
  currentPassword: string;

  @Field({ description: '새로운 비밀번호' })
  @IsString({
    message:
      '새로운 비밀번호는 영문,숫자,특수문자를 포함하여 8~20자 이내로 입력해주세요.',
  })
  @Matches(regexPassword, {
    message:
      '새로운 비밀번호는 영문,숫자,특수문자를 포함하여 8~20자 이내로 입력해주세요.',
  })
  @Transform((params) => String(params.value).toLocaleLowerCase())
  newPassword: string;
}
