import { Field, ObjectType } from '@nestjs/graphql';

@ObjectType({ description: '법인' })
export class Corporation {
  id: string;

  @Field({ description: '로그인 ID' })
  loginId: string;

  @Field({ description: '사업자 번호' })
  corporateNumber: string;

  // 비밀번호
  password: string;

  @Field({ description: '법인명' })
  name: string;

  @Field({ description: '우편번호', nullable: true })
  zip: string | null;

  @Field({ description: '주소', nullable: true })
  address: string | null;

  @Field({ description: '상세 주소', nullable: true })
  addressDetail: string | null;

  @Field({ description: '대표자명' })
  representative: string;

  @Field({ description: '연락처' })
  representativePhone: string;

  // 삭제 여부
  isDelete: boolean;

  @Field(() => Date, { description: '생성일' })
  createdAt: Date;
}
