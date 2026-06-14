import { ArgsType, Field, Int } from '@nestjs/graphql';
import { IsInt, IsString, Length } from 'class-validator';

@ArgsType()
export class CreateCheckupMediumTypeArgs {
  @Field({ description: '검진 중분류명' })
  @IsString({ message: '올바른 중분류명을 입력하세요.' })
  @Length(1, 50, { message: '중분류명은 1~50자 입니다.' })
  name: string;

  @Field(() => Int, { description: '검진 대분류 ID' })
  @IsInt({ message: '올바른 검진 대분류 ID를 입력하세요.' })
  checkupLargeTypeId: number;
}
