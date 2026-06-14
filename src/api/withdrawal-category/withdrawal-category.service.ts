import { Injectable } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { PrismaService } from 'src/services';

@Injectable()
export class WithdrawalCategoryService {
  private readonly prisma: PrismaClient;
  constructor(private readonly prismaService: PrismaService) {
    this.prisma = this.prismaService.getInstance();
  }

  // 탈퇴 사유 조회
  async seeWithdrawalCategories() {
    return await this.prisma.withdrawalCategory.findMany();
  }
}
