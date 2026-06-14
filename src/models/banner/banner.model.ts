import { Field, Int, ObjectType } from '@nestjs/graphql';
import { BannerPosition } from '../enums';

@ObjectType({ description: '배너' })
export class Banner {
  @Field(() => Int, { description: '배너 ID' })
  id: number;

  @Field(() => BannerPosition, { description: '배너 위치' })
  position: BannerPosition;

  @Field(() => Date, { description: '시작일' })
  startedAt: Date;

  @Field(() => Date, { description: '종료일' })
  endedAt: Date;

  @Field({ description: '가격' })
  price: string;

  @Field({ description: 'URL', nullable: true })
  url?: string;

  @Field({ description: '이미지 파일명' })
  image: string;

  @Field({ description: '이미지 파일명', nullable: true })
  mobileImage: string;

  @Field(() => Date, { description: '생성일' })
  createdAt: Date;
}
