import { ArgsType, Field, Int } from '@nestjs/graphql';
import { IsInt, IsString, Length } from 'class-validator';

@ArgsType()
export class UpdatePolicyArgs {
  @Field(() => Int, {
    description: '약관 ID',
  })
  @IsInt({
    message: '올바른 약관 ID를 입력하세요.',
  })
  id: number;

  @Field(() => Int, {
    description: '약관 종류 ID',
  })
  @IsInt({
    message: '올바른 약관 종류 ID를 입력하세요.',
  })
  policyCategoryId: number;

  @Field({
    description: '내용',
  })
  @IsString({
    message: '올바른 내용을 입력하세요.',
  })
  @Length(1, 50000, {
    message: '내용은 1~50,000자 내로 입력 가능합니다.',
  })
  content: string;
}
