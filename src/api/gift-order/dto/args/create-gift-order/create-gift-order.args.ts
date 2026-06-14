import { ArgsType, Field } from '@nestjs/graphql';
import { IsString, Length } from 'class-validator';

@ArgsType()
export class CreateGiftOrderArgs {
  @Field({ description: 'imp uid' })
  @IsString({ message: '올바른 impUid를 입력하세요.' })
  @Length(1, 100, { message: 'impUid는 최대 100자 내로 입력하세요.' })
  impUid: string;
}
