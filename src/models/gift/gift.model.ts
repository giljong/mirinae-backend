import { Field, Int, ObjectType } from '@nestjs/graphql';

@ObjectType({ description: '상품' })
export class Gift {
  @Field(() => Int, { description: 'ID' })
  id: number;

  @Field(() => Int, { description: '노출 순서' })
  index: number;

  @Field({ description: '상품명' })
  name: string;

  @Field({ description: '가격' })
  price: string;

  @Field(() => Int, { description: '최소 수량' })
  minQuantity: number;

  @Field(() => Int, { description: '최대 수량', nullable: true })
  maxQuantity: number | null;

  @Field(() => Int, { description: '조회 수' })
  viewCount: number;

  @Field(() => Int, { description: '판매량' })
  saleCount: number;

  @Field({ description: '상품 상세 정보' })
  info: string;

  @Field(() => Boolean, { description: '노출 여부' })
  isVisible: boolean;

  // 삭제 여부
  isDelete: boolean;

  @Field(() => Date, { description: '생성일' })
  createdAt: Date;
}
