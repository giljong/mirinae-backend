import { Field, Int, ObjectType } from '@nestjs/graphql';
import { Hospital, User } from '..';
import { ReviewImage } from '../review-image/review-image.model';

@ObjectType({ description: '이용 후기' })
export class Review {
  @Field(() => Int, { description: 'ID' })
  id: number;

  @Field({ description: '내용' })
  content: string;

  // 삭제여부
  isDelete: boolean;

  @Field(() => Date, { description: '검진일' })
  checkupDate: Date;

  @Field(() => Date, { description: '생성일' })
  createdAt: Date;

  @Field(() => [ReviewImage], { description: '이용후기 이미지들' })
  images: ReviewImage[];

  @Field(() => Hospital, { description: '검진센터' })
  hospital: Hospital;

  // 회원
  user: User;
}
