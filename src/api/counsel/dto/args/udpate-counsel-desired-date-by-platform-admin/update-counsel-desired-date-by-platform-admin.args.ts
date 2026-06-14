import { ArgsType, Field, Int } from '@nestjs/graphql';
import { IsDate, IsInt } from 'class-validator';

@ArgsType()
export class UpdateCounselDesiredDateByPlatformAdminArgs {
  @Field(() => Int, { description: '상담 ID' })
  @IsInt({ message: '올바른 상담 ID를 입력하세요.' })
  id: number;

  @Field(() => Date, { description: '1희망 일자' })
  @IsDate({ message: '올바른 1희망 일자를 입력하세요.' })
  desiredDate1: Date;

  @Field(() => Date, { description: '2희망 일자' })
  @IsDate({ message: '올바른 2희망 일자를 입력하세요.' })
  desiredDate2: Date;
}
