import { ArgsType, Field, Int } from '@nestjs/graphql';
import { IsInt } from 'class-validator';

@ArgsType()
export class ConfirmEnterpriseCounselByAdminArgs {
  @Field(() => Int, { description: '기업/단체 검진 문의 ID' })
  @IsInt({
    message: '올바른 기업/단체 검진 문의 ID가 아닙니다.',
  })
  id: number;
}
