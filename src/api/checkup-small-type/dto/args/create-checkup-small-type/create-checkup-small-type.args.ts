import { ArgsType, Field, Int } from '@nestjs/graphql';
import { IsInt, IsString, Length } from 'class-validator';

@ArgsType()
export class CreateCheckupSmallTypeArgs {
  @Field(() => Int, { description: '검진 중분류 ID' })
  @IsInt({ message: '올바른 중분류 ID를 입력하세요.' })
  checkupMediumTypeId: number;

  @Field({ description: '검진 소분류명' })
  @IsString({ message: '올바른 소분류명을 입력하세요.' })
  @Length(1, 50, { message: '소분류명은 1~50자 입니다.' })
  name: string;

  @Field({ description: '소분류 설명' })
  @IsString({ message: '올바른 소분류 설명을 입력하세요.' })
  @Length(1, 10000, { message: '소분류 설명은 1~10000자 입니다.' })
  description: string;
}
