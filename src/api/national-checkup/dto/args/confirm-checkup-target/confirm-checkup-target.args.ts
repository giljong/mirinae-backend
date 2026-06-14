import { ArgsType, Field } from '@nestjs/graphql';
import { IsNumberString, IsString, Length } from 'class-validator';

@ArgsType()
export class ConfirmCheckupTargetArgs {
  @Field({ description: '생년월일' })
  @IsNumberString({ message: '올바른 생년월일을 입력하세요.' })
  @Length(8, 8, { message: '생년월일은 YYYYMMDD 형식으로 입력해야 합니다.' })
  identity: string;

  @Field(() => String, { description: '간편 로그인 종류' })
  @IsNumberString({ message: '올바른 간편 로그인 종류를 입력하세요.' })
  @Length(1, 1, { message: '간편 로그인 종류는 1~8 중 입력해야 합니다.' })
  loginTypeLevel: string;

  @Field(() => String, { description: '이름' })
  @IsString({ message: '올바른 이름을 입력하세요.' })
  @Length(1, 20, { message: '이름은 최대 20자 입니다.' })
  userName: string;

  @Field(() => String, { description: '연락처' })
  @IsNumberString({ message: '올바른 연락처를 입력하세요.' })
  @Length(10, 13, { message: '연락처는 최대 13자리 입니다.' })
  phoneNo: string;

  @Field(() => String, { description: '통신사' })
  @IsNumberString({ message: '올바른 통신사를 입력하세요.' })
  @Length(1, 1, { message: '통신사는 0~2 중 입력해야 합니다.' })
  telecom: string;
}
