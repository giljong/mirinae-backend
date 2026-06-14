import { ArgsType, Field } from '@nestjs/graphql';
import { IsEnum } from 'class-validator';
import { BannerPosition } from 'src/models';

@ArgsType()
export class SeeBannersByAdminArgs {
  @Field(() => [BannerPosition], { description: '배너 위치' })
  @IsEnum(BannerPosition, {
    message: '올바른 배너 위치명을 입력하세요.',
    each: true,
  })
  positions: BannerPosition[];
}
