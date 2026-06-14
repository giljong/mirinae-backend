import { ArgsType, Field, Int } from '@nestjs/graphql';
import { IsInt, IsString, Length } from 'class-validator';

@ArgsType()
export class UpdateEnterpriseCounselMemoByAdminArgs {
  @Field(() => Int, { description: '기업/단체 검진 문의 ID' })
  @IsInt({
    message: '올바른 기업/단체 검진 문의 ID가 아닙니다.',
  })
  id: number;

  @Field({ description: '문의 진행 사항' })
  @IsString({ message: '올바른 문의 진행 사항을 입력하세요.' })
  @Length(1, 1000, { message: '문의 진행 사항은 1000자 내로 입력하세요.' })
  memo: string;
}
