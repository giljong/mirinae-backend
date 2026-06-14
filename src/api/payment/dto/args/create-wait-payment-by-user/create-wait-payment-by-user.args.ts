import { ArgsType, Field } from '@nestjs/graphql';
import { IsNumberString, IsOptional, IsString } from 'class-validator';

@ArgsType()
export class CreateWaitPaymentByUserArgs {
  @Field({ description: '총 금액' })
  @IsNumberString({}, { message: '숫자만 넣어주세요' })
  amount: string;

  @Field({ description: '기프티콘 코드', nullable: true })
  @IsOptional()
  @IsString({ message: '올바른 기프티콘 코드를 입력해주세요.' })
  code: string | null = null;
}
