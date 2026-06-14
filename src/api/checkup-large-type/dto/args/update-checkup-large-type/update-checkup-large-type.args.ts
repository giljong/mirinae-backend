import { ArgsType, Field, Int } from '@nestjs/graphql';
import { IsInt, IsString, Length } from 'class-validator';

@ArgsType()
export class UpdateCheckupLargeTypeArgs {
  @Field(() => Int, { description: '검진 대분류 ID' })
  @IsInt({ message: '올바른 대분류 ID를 입력하세요.' })
  id: number;

  @Field({ description: '검진 대분류명' })
  @IsString({ message: '올바른 대분류명을 입력하세요.' })
  @Length(1, 10, { message: '대분류명은 1~10자 입니다.' })
  name: string;
}
