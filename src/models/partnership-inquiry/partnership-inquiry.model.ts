import { Field, Int, ObjectType } from '@nestjs/graphql';
import { PartnershipInquiryCategory } from '..';

@ObjectType({ description: '제휴 문의' })
export class PartnershipInquiry {
  @Field(() => Int, { description: 'ID' })
  id: number;

  @Field({ description: '기업/단체명' })
  groupName: string;

  @Field({ description: '기업 근로자수', nullable: true })
  empNum?: number;

  @Field({ description: '사업장 소재지', nullable: true })
  groupAddress?: string;

  @Field({ description: '담당자명' })
  managerName: string;

  @Field({ description: '이메일' })
  email: string;

  @Field({ description: '연락처' })
  phone: string;

  @Field({ description: '문의 내용' })
  content: string;

  @Field({ description: '문의 진행 사항', nullable: true })
  memo?: string;

  @Field({ description: '확인 여부' })
  isConfirm: boolean;

  @Field(() => Date, { description: '생성일' })
  createdAt: Date;

  // 제휴 문의 카테고리
  partnershipInquiryCategory: PartnershipInquiryCategory;
}
