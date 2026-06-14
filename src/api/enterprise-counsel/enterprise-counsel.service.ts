import { BadRequestException, Injectable } from '@nestjs/common';
import { Prisma, PrismaClient } from '@prisma/client';
import { PrismaService } from 'src/services';
import {
  ConfirmEnterpriseCounselByAdminArgs,
  CreateEnterpriseCounselByUserArgs,
  SeeEnterpriseCounselsByAdminArgs,
  UpdateEnterpriseCounselMemoByAdminArgs,
} from './dto/args';

@Injectable()
export class EnterpriseCounselService {
  private readonly prisma: PrismaClient;
  constructor(private readonly prismaService: PrismaService) {
    this.prisma = this.prismaService.getInstance();
  }

  // 기업/단체 검진 문의 미확인 개수 조회 (관리자)
  async seeCountNotConfirmedEnterpriseCounsel() {
    const count = await this.prisma.enterpriseCounsel.count({
      where: {
        isConfirm: false,
      },
    });

    return count;
  }

  // 기업/단체 검진 문의 조회 (관리자)
  async seeEnterpriseCounselsByAdmin({
    take,
    skip,
    searchWord,
  }: SeeEnterpriseCounselsByAdminArgs) {
    const where: Prisma.EnterpriseCounselWhereInput = {};

    if (searchWord) {
      where.OR = [
        { name: { contains: searchWord } },
        { email: { contains: searchWord } },
      ];
    }

    const [enterpriseCounsels, totalCount] = await this.prisma.$transaction([
      this.prisma.enterpriseCounsel.findMany({
        where,
        take,
        skip,
        orderBy: { id: 'desc' },
      }),
      this.prisma.enterpriseCounsel.count({ where }),
    ]);

    return { enterpriseCounsels, totalCount };
  }

  // 기업/단체 검진 문의 등록 (회원)
  async createEnterpriseCounselByUser({
    name,
    managerName,
    managerPhone,
    email,
    memberCount,
    region,
    content,
  }: CreateEnterpriseCounselByUserArgs) {
    await this.prisma.enterpriseCounsel.create({
      data: {
        name,
        managerName,
        managerPhone,
        email,
        memberCount,
        region,
        content,
      },
    });

    return true;
  }

  // 기업/단체 검진 문의 확인 (관리자)
  async confirmEnterpriseCounselByAdmin({
    id,
  }: ConfirmEnterpriseCounselByAdminArgs) {
    const enterpriseCounsel = await this.prisma.enterpriseCounsel.findFirst({
      where: {
        id,
        isConfirm: false,
      },
    });

    if (!enterpriseCounsel) {
      throw new BadRequestException({
        message:
          '존재하지 않는 기업/단체 검진 문의 또는 이미 확인한 기업/단체 검진 문의입니다.',
      });
    }

    await this.prisma.enterpriseCounsel.update({
      where: {
        id,
      },
      data: {
        isConfirm: true,
      },
    });

    return true;
  }

  // 기업/단체 검진 문의 문의 진행 사항 수정 (관리자)
  async updateEnterpriseCounselMemoByAdmin({
    id,
    memo,
  }: UpdateEnterpriseCounselMemoByAdminArgs) {
    const enterpriseCounsel = await this.prisma.enterpriseCounsel.findFirst({
      where: {
        id,
        isConfirm: false,
      },
    });

    if (!enterpriseCounsel) {
      throw new BadRequestException({
        message:
          '존재하지 않는 기업/단체 검진 문의 또는 이미 확인한 기업/단체 검진 문의입니다.',
      });
    }
    await this.prisma.enterpriseCounsel.update({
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
