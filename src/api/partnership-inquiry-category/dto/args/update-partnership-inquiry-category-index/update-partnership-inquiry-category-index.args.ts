import { ArgsType, Field } from '@nestjs/graphql';
import { Type } from 'class-transformer';
import { ArrayNotEmpty, IsArray, ValidateNested } from 'class-validator';
import { UpdateInquiryCategoryIdInput } from '../../input';

@ArgsType()
export class UpdateInquiryCategoryIndexArgs {
  @Field(() => [UpdateInquiryCategoryIdInput], {
    description: '제휴문의 카테고리 ID 배열',
  })
  @IsArray({ message: '올바른 제휴문의 카테고리 ID 배열을 입력하세요.' })
  @ArrayNotEmpty({ message: '제휴문의 카테고리 ID 배열을 입력하세요.' })
  @Type(() => UpdateInquiryCategoryIdInput)
  @ValidateNested()
  categoryTypes: UpdateInquiryCategoryIdInput[];
}
