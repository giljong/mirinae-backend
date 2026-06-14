import { ArgsType, Field } from '@nestjs/graphql';
import { IsNumberString, IsString, Length } from 'class-validator';

@ArgsType()
export class transferPrivacyBizmsgArgs {
  @Field({ description: '사용자 이름' })
  @IsString({ message: '올바른 이름을 입력해주세요.' })
  @Length(1, 50, { message: '이름은 1~50자 내로 입력하세요.' })
  name: string;

  @Field({ description: '전화번호' })
  @IsNumberString({}, { message: '전화번호는 숫자만 입력해야합니다.' })
  @Length(1, 13, {
    message: '전화번호는 1~13자 내로 입력하세요.',
  })
  phone: string;
}
