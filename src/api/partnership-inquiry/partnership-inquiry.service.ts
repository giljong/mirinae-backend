import { BadRequestException, Injectable } from '@nestjs/common';
import { Prisma, PrismaClient } from '@prisma/client';
import { PrismaService } from 'src/services';
import {
  ConfirmPartnershipInquiryByAdminArgs,
  CreatePartnershipInquiryArgs,
  SeePartnershipInquiriesByAdminArgs,
  UpdatePartnershipInquiryMemoByAdminArgs,
} from './dto/args';

@Injectable()
export class PartnershipInquiryService {
  private readonly prisma: PrismaClient;
  constructor(private readonly prismaService: PrismaService) {
    this.prisma = this.prismaService.getInstance();
  }

  // 제휴문의 미확인 개수 조회 (관리자)
  async seeCountNotConfirmedPartnershipInquiry() {
    const count = await this.prisma.partnershipInquiry.count({
      where: {
        isConfirm: false,
      },
    });

    return count;
  }

  // 제휴 문의 목록 조회(관리자)
  async seePartnershipInquiriesByAdmin({
    take,
    skip,
    searchWord,
  }: SeePartnershipInquiriesByAdminArgs) {
    const where: Prisma.PartnershipInquiryWhereInput = {};

    if (searchWord) {
      where.OR = [
        { groupName: { contains: searchWord } },
        { email: { contains: searchWord } },
        { managerName: { contains: searchWord } },
      ];
    }

    const [partnershipInquiries, totalCount] = await this.prisma.$transaction([
      this.prisma.partnershipInquiry.findMany({
        where,
        take,
        skip,
        include: { partnershipInquiryCategory: true },
        orderBy: { id: 'desc' },
      }),
      this.prisma.partnershipInquiry.count({ where }),
    ]);

    return { partnershipInquiries, totalCount };
  }

  // 제휴문의 등록 (회원)
  async createPartnershipInquiry({
    partnershipInquiryCategoryId,
    groupName,
    managerName,
    email,
    phone,
    content,
    empNum,
    groupAddress,
  }: CreatePartnershipInquiryArgs) {
    const count = await this.prisma.partnershipInquiryCategory.count({
      where: { id: partnershipInquiryCategoryId },
    });

    if (count < 1) {
      throw new BadRequestException({
        message: '존재하지 않는 제휴문의 유형입니다.',
      });
    }

    if (partnershipInquiryCategoryId === 5) {
      if (empNum === undefined || groupAddress === undefined) {
        throw new BadRequestException({
          message: '부정확한 출장검진 문의 입니다.',
        });
      }
    }

    await this.prisma.partnershipInquiry.create({
      data: {
        groupName,
        managerName,
        email,
        phone,
        content,
        partnershipInquiryCategoryId,
        empNum,
        groupAddress,
      },
    });

    return true;
  }

  // 제휴문의 확인 (관리자)
  async confirmPartnershipInquiryByAdmin({
    id,
  }: ConfirmPartnershipInquiryByAdminArgs) {
    const partnershipInquiry = await this.prisma.partnershipInquiry.findFirst({
      where: {
        id,
        isConfirm: false,
      },
    });

    if (!partnershipInquiry) {
      throw new BadRequestException({
        message: '존재하지 않는 제휴문의 또는 이미 확인한 제휴문의입니다.',
      });
    }

    await this.prisma.partnershipInquiry.update({
      where: {
        id,
      },
      data: {
        isConfirm: true,
      },
    });

    return true;
  }
  //제휴문의 문의 진행사항 수정 (관리자)
  async updatePartnershipInquiryMemoByAdmin({
    id,
    memo,
  }: UpdatePartnershipInquiryMemoByAdminArgs) {
    const partnershipInquiry = await this.prisma.partnershipInquiry.findFirst({
      where: {
        id,
        isConfirm: false,
      },
    });

    if (!partnershipInquiry) {
      throw new BadRequestException({
        message: '존재하지 않는 제휴문의 또는 이미 확인한 제휴문의입니다.',
      });
    }

    await this.prisma.partnershipInquiry.update({
      data: {
        memo,
      },
      where: {
        id,
      },
    });

    return true;
  }
}
