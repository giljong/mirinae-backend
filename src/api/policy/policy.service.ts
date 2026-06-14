import { BadRequestException, Injectable } from '@nestjs/common';
import { Prisma, PrismaClient } from '@prisma/client';
import { PrismaService } from 'src/services';
import {
  CreatePolicyArgs,
  DeletePolicyArgs,
  SeePoliciesByAdminArgs,
  SeePolicyDetailArgs,
  UpdatePolicyArgs,
} from './dto/args';

@Injectable()
export class PolicyService {
  private readonly prisma: PrismaClient;
  constructor(private readonly prismaService: PrismaService) {
    this.prisma = this.prismaService.getInstance();
  }

  // 약관 상세 조회
  async seePolicyDetail({ policyCategoryId }: SeePolicyDetailArgs) {
    const policy = await this.prisma.policy.findFirst({
      where: { policyCategoryId },
      orderBy: { id: 'desc' },
    });

    return policy ?? null;
  }

  // 약관 목록 조회 (관리자)
  async seePoliciesByAdmin({ searchWord, skip, take }: SeePoliciesByAdminArgs) {
    const where: Prisma.PolicyWhereInput = {};

    if (searchWord) {
      where.OR = [
        {
          policyCategory: {
            name: { contains: searchWord },
          },
        },
        {
          content: {
            contains: searchWord,
          },
        },
      ];
    }

    const [policies, totalCount] = await this.prisma.$transaction([
      this.prisma.policy.findMany({
        where,
        take,
        skip,
        include: {
          platformAdmin: true,
          policyCategory: true,
        },
        orderBy: { id: 'desc' },
      }),
      this.prisma.policy.count({ where }),
    ]);

    return { policies, totalCount };
  }

  // 약관 생성 (관리자)
  async createPolicy(
    { policyCategoryId, content }: CreatePolicyArgs,
    platformAdminId: string,
  ) {
    const count = await this.prisma.policyCategory.count({
      where: { id: policyCategoryId },
    });

    if (count < 1) {
      throw new BadRequestException({
        message: '존재하지 않는 약관 종류입니다.',
      });
    }

    await this.prisma.policy.create({
      data: {
        policyCategoryId,
        content,
        platformAdminId,
      },
    });

    return true;
  }

  // 약관 수정 (관리자)
  async updatePolicy(
    { id, policyCategoryId, content }: UpdatePolicyArgs,
    platformAdminId: string,
  ) {
    const policyCount = await this.prisma.policy.count({
      where: { id },
    });

    if (policyCount < 1) {
      throw new BadRequestException({
        message: '존재하지 않는 약관입니다.',
      });
    }

    const policyCategoryCount = await this.prisma.policyCategory.count({
      where: { id: policyCategoryId },
    });

    if (policyCategoryCount < 1) {
      throw new BadRequestException({
        message: '존재하지 않는 약관 종류입니다.',
      });
    }

    await this.prisma.policy.update({
      where: {
        id,
      },
      data: {
        policyCategoryId,
        content,
        platformAdminId,
      },
    });

    return true;
  }

  // 약관 삭제 (관리자)
  async deletePolicy({ id }: DeletePolicyArgs) {
    const count = await this.prisma.policy.count({
      where: { id },
    });

    if (count < 1) {
      throw new BadRequestException({
        message: '존재하지 않는 약관입니다.',
      });
    }

    await this.prisma.policy.delete({
      where: {
        id,
      },
    });

    return true;
  }
}
