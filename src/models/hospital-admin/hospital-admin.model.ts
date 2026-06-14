import { Field, ObjectType } from '@nestjs/graphql';
import { Role } from '../enums';
import { Hospital } from '..';

@ObjectType({ description: '병원 관리자' })
export class HospitalAdmin {
  id: string;

  @Field(() => Role, { description: '권한' })
  role: Role;

  @Field({ description: '이메일(아이디)', nullable: true })
  email: string;

  @Field({ description: '관리자 이름', nullable: true })
  name: string;

  @Field({ description: '관리자 연락처', nullable: true })
  phone: string;

  // 비밀번호
  password: string;

  @Field({ description: 'OTP Secret', nullable: true })
  otpSecret?: string;

  // 삭제 여부
  isDelete: boolean;

  @Field(() => Date, { description: '생성일' })
  createdAt: Date;

  // 병원
  hospital: Hospital;
}
