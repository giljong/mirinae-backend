import { ArgsType, Field } from '@nestjs/graphql';
import { IsBoolean, IsString } from 'class-validator';

@ArgsType()
export class TreatRequestRefundGifticonByAdminArgs {
  @Field({ description: '선물하기 코드' })
  @IsString({
    message: '올바른 선물하기 코드를 입력해주세요.',
  })
  code: string;

  @Field(() => Boolean, { description: '승인 상태' })
  @IsBoolean({ message: '올바른 승인 상태를 입력해주세요.' })
  isApproved: boolean;
}
