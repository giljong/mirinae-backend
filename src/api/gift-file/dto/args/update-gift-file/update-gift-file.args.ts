import { ArgsType, Field, Int } from '@nestjs/graphql';
import { IsInt, IsString, Length } from 'class-validator';

@ArgsType()
export class UpdateGiftFileArgs {
  @Field(() => Int, {
    description: '상품 파일 ID',
  })
  @IsInt({ message: '올바른 상품 파일 ID를 입력하세요.' })
  id: number;

  @Field({
    description: '파일명',
  })
  @IsString({ message: '올바른 파일명을 입력하세요.' })
  @Length(1, 100, { message: '파일명은 1~100자 내로 입력하세요.' })
  name: string;
}
