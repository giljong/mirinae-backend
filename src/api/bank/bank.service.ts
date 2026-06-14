import { Injectable } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { PrismaService } from 'src/services';

@Injectable()
export class BankService {
  private readonly prisma: PrismaClient;

  constructor(private readonly prismaService: PrismaService) {
    this.prisma = this.prismaService.getInstance();
  }

  // 은행 목록 조회
  async seeBanks() {
    return await this.prisma.bank.findMany();
  }
}
