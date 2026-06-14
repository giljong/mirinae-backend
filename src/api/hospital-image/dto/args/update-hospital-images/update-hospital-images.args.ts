import { ArgsType, Field, Int } from '@nestjs/graphql';
import { IsArray, IsInt, IsOptional, IsString, Min } from 'class-validator';

@ArgsType()
export class UpdateHospitalImagesArgs {
  @Field(() => Int, { description: '병원 코드' })
  @IsInt({
    message: '올바른 병원 코드를 입력하세요.',
  })
  @Min(0, { message: '올바른 병원 코드를 입력하세요.' })
  code: number;

  @Field(() => String, { description: 'thumbnail 이미지명', nullable: true })
  @IsOptional()
  @IsString({ message: '올바른 thumbnail 이미지명를 입력하세요.' })
  thumbnail: string;

  @Field(() => [String], {
    description: 'banner 이미지명 배열',
    nullable: true,
  })
  @IsOptional()
  @IsArray({ message: '올바른 banner 이미지명 배열을 입력하세요.' })
  banners: string[];
}
