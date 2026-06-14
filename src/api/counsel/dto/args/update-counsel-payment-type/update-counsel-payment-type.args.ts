import { ArgsType, Field, Int } from '@nestjs/graphql';
import { IsEnum, IsInt } from 'class-validator';
import { PackagePaymentType } from 'src/models';

@ArgsType()
export class UpdateCounselPaymentTypeArgs {
  @Field(() => Int, { description: '상담 ID' })
  @IsInt({ message: '올바른 상담 ID를 입력하세요.' })
  id: number;

  @Field(() => PackagePaymentType, { description: '결제방식' })
  @IsEnum(PackagePaymentType, {
    message: '올바른 결제방식을 입력하세요.',
  })
  paymentType: PackagePaymentType;
}
