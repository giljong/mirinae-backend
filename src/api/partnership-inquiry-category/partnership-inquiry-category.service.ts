import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, PrismaClient } from '@prisma/client';
import { PrismaService } from 'src/services';
import {
  CreatePartnershipInquiryCategoryArgs,
  DeletePartnershipInquiryCategoryArgs,
  SeePartnershipInquiryCategoriesArgs,
  UpdateInquiryCategoryIndexArgs,
  UpdatePartnershipInquiryCategoryArgs,
} from './dto/args';

@Injectable()
export class PartnershipInquiryCategoryService {
  private readonly prisma: PrismaClient;
  constructor(private readonly prismaService: PrismaService) {
    this.prisma = this.prismaService.getInstance();
  }

  // 제휴문의 카테고리 조회
  async seePartnershipInquiryCategories({
    searchWord,
  }: SeePartnershipInquiryCategoriesArgs) {
    const where: Prisma.PartnershipInquiryCategoryWhereInput = {};

    if (searchWord) {
      where.name = { contains: searchWord };
    }

    const partnershipInquiryCategories =
      await this.prisma.partnershipInquiryCategory.findMany({
        where,
        orderBy: { index: 'asc' },
      });

    return partnershipInquiryCategories;
  }
  // 제휴문의 카테고리 생성
  async createPartnershipInquiryCategory({
    name,
  }: CreatePartnershipInquiryCategoryArgs) {
    const partnerCategoryCount =
      await this.prisma.partnershipInquiryCategory.count({
        where: { name: name },
      });
    if (partnerCategoryCount > 0) {
      throw new BadRequestException({
        message: '이미 있는 제휴문의 카테고리입니다.',
      });
    }
    await this.prisma.partnershipInquiryCategory.create({
      data: {
        name: name,
      },
    });

    return true;
  }

  // 제휴문의 카테고리 수정
  async updatePartnershipInquiryCategory({
    id,
    name,
  }: UpdatePartnershipInquiryCategoryArgs) {
    const [uniquePartnershipCategory, partnershipCategory] =
      await this.prisma.$transaction([
        this.prisma.partnershipInquiryCategory.findUnique({ where: { id } }),
        this.prisma.partnershipInquiryCategory.findFirst({ where: { name } }),
      ]);
    if (!uniquePartnershipCategory) {
      throw new BadRequestException({
        message: '존재하지 않는 제휴문의입니다.',
      });
    }
    if (partnershipCategory) {
      throw new BadRequestException({
        message: '이미 존재하는 제휴문의입니다.',
      });
    }
    await this.prisma.partnershipInquiryCategory.update({
      data: { name: name },
      where: { id },
    });
    return true;
  }
  // 제휴 문의 카테고리 제거
  async deletePartnershipInquiryCategory({
    id,
  }: DeletePartnershipInquiryCategoryArgs) {
    const uniquePartnershipCategory =
      await this.prisma.partnershipInquiryCategory.findUnique({
        where: { id },
      });

    if (!uniquePartnershipCategory) {
      throw new BadRequestException({
        message: '존재하지 않는 제휴문의입니다.',
      });
    }
    await this.prisma.partnershipInquiryCategory.delete({
      where: { id },
    });
    return true;
  }

  //제휴문의 카테고리 노출 순서 변경
  async updateInquiryCategoryIndex({
    categoryTypes,
  }: UpdateInquiryCategoryIndexArgs) {
    categoryTypes = categoryTypes.filter((obj, idx, arr) => {
      return arr.findIndex((item) => item.id === obj.id) === idx;
    });

    const count = await this.prisma.partnershipInquiryCategory.count();
    if (count < categoryTypes.length) {
      throw new BadRequestException({ message: '모든 배열을 입력하세요' });
    } else if (count > categoryTypes.length) {
      throw new BadRequestException({
        message: '부정확한 카테고리가 있습니다.',
      });
    }

    try {
      await this.prisma.$transaction(
        categoryTypes.map((v) => {
          return this.prisma.partnershipInquiryCategory.findUniqueOrThrow({
            where: { id: v.id },
          });
        }),
      );
      await this.prisma.$transaction(
        categoryTypes.map((v, index) => {
          return this.prisma.partnershipInquiryCategory.update({
            where: { id: v.id },
            data: { index },
          });
        }),
      );
    } catch (e) {
      if (e.message && e.message === 'No PartnershipInquiryCategory found') {
        throw new NotFoundException({
          message: '존재하지 않는 제휴문의입니다.',
        });
      } else {
        console.log(e);

        throw new BadRequestException({ message: e });
      }
    }

    return true;
  }
}
