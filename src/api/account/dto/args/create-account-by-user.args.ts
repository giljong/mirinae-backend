import { ArgsType, Field } from '@nestjs/graphql';
// import { Transform } from 'class-transformer';
import { IsNumberString, Length, MinLength } from 'class-validator';

@ArgsType()
export class CreateAccountByUserArgs {
  @Field({ description: '계좌 번호' })
  // @Transform(DecryptTransform)
  @IsNumberString({}, { message: '올바른 계좌 번호를 입력해야 합니다.' })
  @MinLength(1, { message: '계좌번호를 입력해야 합니다.' })
  accountNumber: string;

  @Field({ description: '생년월일 (YYMMDD)' })
  // @Transform(DecryptTransform)
  @IsNumberString({}, { message: '올바른 생년월일을 입력해야 합니다.' })
  @Length(6, 6, { message: '생년월일은 YYMMDD 형식의 6자를 입력해야 합니다.' })
  birth: string;

  @Field({ description: '은행 코드' })
  @IsNumberString({}, { message: '올바른 은행 코드를 입력해야 합니다.' })
  @Length(3, 3, { message: '은행 코드는 3자 입니다.' })
  bankCode: string;
}
