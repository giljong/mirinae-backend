import { Field, Int, ObjectType } from '@nestjs/graphql';
import { Gender } from '../enums';
import { Enterprise, User } from '..';

@ObjectType({ description: '사용자 정보' })
export class PersonalInfo {
  @Field(() => Int, { description: 'ID' })
  id: number;

  @Field({ description: '이름' })
  name: string;

  @Field({ description: '연락처' })
  phone: string;

  @Field({ description: '생일' })
  birth: string;

  @Field(() => Gender, { description: '성별', nullable: true })
  gender?: Gender;

  @Field({ description: '우편번호', nullable: true })
  zip?: string;

  @Field({ description: '주소', nullable: true })
  address?: string;

  @Field({ description: '상세 주소', nullable: true })
  addressDetail?: string;

  @Field(() => Date, { description: '생성일' })
  createdAt: Date;

  @Field({ description: '기본 지원금', nullable: true })
  basicMoney: string;

  // 회원
  user?: User;

  // 기업
  enterprise?: Enterprise;
}
