import { ArgsType, Field } from '@nestjs/graphql';
import { Type } from 'class-transformer';
import { ArrayNotEmpty, IsArray, ValidateNested } from 'class-validator';
import { UpdateCheckupMediumTypeIndexInput } from '../../input';

@ArgsType()
export class UpdateCheckupMediumTypeIndexArgs {
  @Field(() => [UpdateCheckupMediumTypeIndexInput], {
    description: '검진 중분류 ID 배열',
  })
  @IsArray({ message: '올바른 검진 중분류 ID 배열을 입력하세요.' })
  @ArrayNotEmpty({ message: '검진 중분류 ID 배열을 입력하세요.' })
  @Type(() => UpdateCheckupMediumTypeIndexInput)
  @ValidateNested()
  checkupMediumTypes: UpdateCheckupMediumTypeIndexInput[];
}
