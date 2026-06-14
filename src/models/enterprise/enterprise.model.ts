import { Field, ID, ObjectType } from '@nestjs/graphql';
import { EnterpriseAdmin, PersonalInfo, Package, EnterpriseCode } from '..';

@ObjectType({ description: '기업' })
export class Enterprise {
  @Field(() => String, { description: 'ID' })
  id: string;

  @Field({ description: '회사명' })
  name: string;

  @Field({ description: '회사 코드' })
  code: string;

  @Field({ description: '우편번호', nullable: true })
  zip?: string;

  @Field({ description: '주소', nullable: true })
  address?: string;

  @Field({ description: '상세 주소', nullable: true })
  addressDetail?: string;

  @Field({ description: '사업자 번호' })
  corporateNumber: string;

  @Field({ description: '전화 번호', nullable: true })
  phone?: string;

  @Field({ description: '대표자명', nullable: true })
  representative?: string;

  @Field({ description: '담당자명', nullable: true })
  managerName?: string;

  @Field({ description: '담당자 연락처', nullable: true })
  managerPhone?: string;

  @Field(() => Boolean, { description: '삭제 여부' })
  isDelete: boolean;

  @Field(() => Date, { description: '생성일' })
  createdAt: Date;

  // 기업 관리자들
  enterpriseAdmins?: EnterpriseAdmin[];

  // 기업 코드들
  enterpriseCodes?: EnterpriseCode[];

  // 사용자 정보들
  personalInfos?: PersonalInfo[];

  // 패키지들
  packages?: Package[];
}
