import { Injectable } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { PrismaService } from 'src/services';

@Injectable()
export class UserInquiryCategoryService {
  private readonly prisma: PrismaClient;
  constructor(private readonly prismaService: PrismaService) {
    this.prisma = this.prismaService.getInstance();
  }
  // 문의 종류 조회 (회원)
  async seeUserInquiryCategoriesByUser() {
    const userInquiryCategories =
      await this.prisma.userInquiryCategory.findMany({
        where: { isDelete: false },
      });

    return userInquiryCategories;
  }
}
