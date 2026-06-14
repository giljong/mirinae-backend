import { ArgsType, Field } from '@nestjs/graphql';
import { IsNumberString, IsString } from 'class-validator';

@ArgsType()
export class CreateSimpleCounselBizmsgArgs {
  @Field({ description: '전화번호' })
  @IsNumberString({ message: '올바른 전화번호를 입력하세요.' })
  phone: string;

  @Field({ description: '고객명' })
  @IsString({ message: '올바른 고객명을 입력하세요.' })
  name: string;
}
