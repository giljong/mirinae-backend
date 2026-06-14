import { ArgsType, Field, Int } from '@nestjs/graphql';
import { IsEnum, IsInt, Min } from 'class-validator';
import { PackageCheckupType } from 'src/models';

@ArgsType()
export class DeletePackageClassArgs {
  @Field(() => Int, { description: '패키지 검사 ID' })
  @IsInt({ message: '올바른 패키지 검사 ID 를 입력하세요.' })
  @Min(0, { message: '올바른 패키지 검사 ID 를 입력하세요.' })
  id: number;

  @Field(() => PackageCheckupType, { description: '검사 종류' })
  @IsEnum(PackageCheckupType, { message: '올바른 검사 종류를 입력하세요.' })
  type: PackageCheckupType;
}
