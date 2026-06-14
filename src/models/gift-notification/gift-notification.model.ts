import { Field, Int, ObjectType } from '@nestjs/graphql';
import { Gift } from '..';

@ObjectType({ description: '상품 고시' })
export class GiftNotification {
  @Field(() => Int, { description: 'ID' })
  id: number;

  @Field({ description: '제목' })
  title: string;

  @Field({ description: '내용' })
  content: string;

  // 삭제 여부
  isDelete: boolean;

  // 선물
  gift: Gift;
}
