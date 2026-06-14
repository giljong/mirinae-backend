import { Injectable } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { PrismaService } from 'src/services';

@Injectable()
export class PlatformAdminRoleService {
  private readonly prisma: PrismaClient;
  constructor(private readonly prismaService: PrismaService) {
    this.prisma = this.prismaService.getInstance();
  }

  // 관리자 권한 목록 조회 (관리자)
  async seePlatformAdminRole() {
    const platformAdminRoles = await this.prisma.platformAdminRole.findMany();

    return platformAdminRoles;
  }
}
