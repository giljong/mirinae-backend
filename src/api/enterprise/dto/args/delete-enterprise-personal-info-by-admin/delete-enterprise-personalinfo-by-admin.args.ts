import { ArgsType, Field, Int } from '@nestjs/graphql';
import { IsInt } from 'class-validator';

@ArgsType()
export class DeleteEnterprisePersonalInfoByAdminArgs {
  @Field(() => [Int], { description: '개인정보 id' })
  @IsInt({ message: '올바른 개인정보 id를 입력하세요', each: true })
  idArr: number[];
}
