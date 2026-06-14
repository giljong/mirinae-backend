import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, PrismaClient } from '@prisma/client';
import { PrismaService } from 'src/services';
import {
  CreatePolicyCategoryByPlatformAdminArgs,
  DeletePolicyCategoryByPlatformAdminArgs,
  SeePolicyCategoriesArgs,
  UpdatePolicyCategoryByPlatformAdminArgs,
} from './dto/args';

@Injectable()
export class PolicyCategoryService {
  private readonly prisma: PrismaClient;
  constructor(private readonly prismaService: PrismaService) {
    this.prisma = this.prismaService.getInstance();
  }
  // 약관 종류 조회
  async seePolicyCategories({ searchWord, kind }: SeePolicyCategoriesArgs) {
    const where: Prisma.PolicyCategoryWhereInput = {};

    if (searchWord) {
      where.name = { contains: searchWord };
    }

    if (kind) {
      where.policyPositions = { some: { kind: { contains: kind } } };
    }

    const bases = await this.prisma.policyCategory.findMany({
      where,
      include: { policyPositions: true },
    });

    const policyCategories = bases.map((v) => ({
      ...v,
      kinds: v.policyPositions.map((v) => v.kind),
    }));

    return policyCategories;
  }
  //약관 종류 생성 (관리자)
  async createPolicyCategoryByPlatformAdmin({
    name,
    kinds,
  }: CreatePolicyCategoryByPlatformAdminArgs) {
    const policyCategoryCount = await this.prisma.policyCategory.count({
      where: { name },
    });

    if (policyCategoryCount > 0) {
      throw new BadRequestException({
        message: '이미 존재하는 약관 종류입니다.',
      });
    }

    const policyPositions = await this.prisma.policyPosition.findMany({
      select: { kind: true },
    });
    const connect = policyPositions.filter((v) => kinds.includes(v.kind));
    if (!connect) {
      throw new NotFoundException({
        message: '존재 하지 않는 약관 위치입니다.',
      });
    }
    await this.prisma.policyCategory.create({
      data: {
        name,
        policyPositions: { connect },
      },
    });

    return true;
  }
  //약관 종류 수정 (관리자)
  async updatePolicyCategoryByPlatformAdmin({
    id,
    name,
    kinds,
  }: UpdatePolicyCategoryByPlatformAdminArgs) {
    const [uniquePolicyCategory, policyCategory] =
      await this.prisma.$transaction([
        this.prisma.policyCategory.findUnique({
          where: { id },
        }),
        this.prisma.policyCategory.findFirst({
          where: { name },
        }),
      ]);
    if (!uniquePolicyCategory) {
      throw new NotFoundException({
        message: '존재하지 않는 약관 종류입니다.',
      });
    }
    if (policyCategory && uniquePolicyCategory.name !== policyCategory.name) {
      throw new BadRequestException({
        message: '이미 존재하는 약관 종류 이름입니다.',
      });
    }
    const policyPositions = await this.prisma.policyPosition.findMany({
      select: { kind: true },
    });
    const connect = policyPositions.filter((v) => kinds.includes(v.kind));
    if (!connect) {
      throw new NotFoundException({
        message: '존재 하지 않는 약관 위치입니다.',
      });
    }

    await this.prisma.policyCategory.update({
      data: { name, policyPositions: { set: connect } },
      where: { id },
    });
    return true;
  }
  //약관 종류 삭제 (관리자)
  async deletePolicyCategoryByPlatformAdmin({
    id,
  }: DeletePolicyCategoryByPlatformAdminArgs) {
    const uniquePolicyCategory = await this.prisma.policyCategory.findUnique({
      where: { id },
    });
    if (!uniquePolicyCategory) {
      throw new NotFoundException({
        message: '존재하지 않는 약관종류 입니다.',
      });
    }
    await this.prisma.policyCategory.delete({
      where: { id },
    });
    return true;
  }
}
