import { ArgsType, Field } from '@nestjs/graphql';
import { IsString, Length } from 'class-validator';

@ArgsType()
export class CheckGiftTakerArgs {
  @Field({ description: '이름' })
  @IsString({ message: '올바른 이름을 입력하세요.' })
  @Length(1, 30, {
    message: '이름은 최대 30자 내로 입력하세요.',
  })
  name: string;

  @Field({ description: '연락처' })
  @IsString({ message: '올바른 연락처를 입력하세요.' })
  @Length(1, 13, {
    message: '연락처는 13자 이내로 입력하세요.',
  })
  phone: string;
}
