import { ArgsType, Field, Int } from '@nestjs/graphql';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsInt,
  IsOptional,
  Min,
  ValidateNested,
} from 'class-validator';
import { PackageOnUpdateCounselPackageByAdminInput } from '../../input';

@ArgsType()
export class UpdateCounselPackageByAdminArgs {
  @Field(() => Int, { description: '패키지 ID' })
  @IsInt({ message: '올바른 패키지 ID를 입력하세요.' })
  @Min(0, { message: '올바른 패키지 ID를 입력하세요.' })
  id: number;

  @Field(() => Int, { description: '수정할 패키지 ID' })
  @IsInt({ message: '올바른 수정할 패키지 ID를 입력하세요.' })
  @Min(0, { message: '올바른 수정할 패키지 ID를 입력하세요.' })
  packageId: number;

  @Field(() => [PackageOnUpdateCounselPackageByAdminInput], {
    description: '선택 검사들',
    nullable: true,
  })
  @IsOptional()
  @IsArray({ message: '올바른 선택 검사를 입력하세요.' })
  @Type(() => PackageOnUpdateCounselPackageByAdminInput)
  @ValidateNested()
  packageChoices: PackageOnUpdateCounselPackageByAdminInput[];

  @Field(() => [PackageOnUpdateCounselPackageByAdminInput], {
    description: '추가 검사들',
    nullable: true,
  })
  @IsOptional()
  @IsArray({ message: '올바른 추가 검사를 입력하세요.' })
  @Type(() => PackageOnUpdateCounselPackageByAdminInput)
  @ValidateNested()
  packageAdds: PackageOnUpdateCounselPackageByAdminInput[];
}
