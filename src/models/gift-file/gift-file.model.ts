import { Field, Int, ObjectType } from '@nestjs/graphql';
import { Gift } from '..';

@ObjectType({ description: '선물 파일' })
export class GiftFile {
  @Field(() => Int, { description: 'ID' })
  id: number;

  @Field({ description: '상품명' })
  name: string;

  // 삭제 여부
  isDelete: boolean;

  // 생성일
  createdAt: Date;

  // 선물
  gift: Gift;
}
