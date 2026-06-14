import { ArgsType, Field } from '@nestjs/graphql';
import { IsString, Length } from 'class-validator';

@ArgsType()
export class CreateCheckupLargeTypeArgs {
  @Field({ description: '검진 대분류명' })
  @IsString({ message: '올바른 대분류명을 입력하세요.' })
  @Length(1, 10, { message: '대분류명은 1~10자 입니다.' })
  name: string;
}
