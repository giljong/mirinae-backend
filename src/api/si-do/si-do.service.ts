import { Injectable } from '@nestjs/common';
import { Prisma, PrismaClient } from '@prisma/client';
import { CounselStatusType, PackageType, User } from 'src/models';
import { PrismaService } from 'src/services';
import { SeeSiDosArgs } from './dto/args';

@Injectable()
export class SiDoService {
  private readonly prisma: PrismaClient;
  constructor(private readonly prismaService: PrismaService) {
    this.prisma = this.prismaService.getInstance();
  }

  // 시도 목록 조회
  async seeSiDos({ usableEnterpriseCode }: SeeSiDosArgs, user: User) {
    const where: Prisma.HospitalWhereInput = {
      packages: {
        some: { isDelete: false, isVisible: true, type: PackageType.NORMAL },
      },
    };

    if (user && usableEnterpriseCode) {
      const now = new Date();

      const loginUser = await this.prisma.user.findUnique({
        where: { id: user.id },
        include: {
          personalInfo: true,
          enterpriseCodes: {
            where: {
              startedAt: { lte: now },
              endedAt: { gt: now },
            },
            include: { counsels: true },
          },
        },
      });

      if (loginUser.enterpriseCodes && loginUser.enterpriseCodes.length > 0) {
        const usableEnterpriseCode = loginUser.enterpriseCodes.find(
          (v) =>
            !v.counsels ||
            v.counsels.length < 1 ||
            v.counsels.findIndex(
              (i) =>
                i.latestCounselStatusType !== CounselStatusType.CANCEL &&
                i.latestCounselStatusType !==
                  CounselStatusType.CANCEL_RESERVATION,
            ) < 0,
        );

        if (usableEnterpriseCode) {
          where.packages.some = {
            type: PackageType.BUSINESS,
            enterprises: {
              some: { id: usableEnterpriseCode.enterpriseId },
            },
            isDelete: false,
            isVisible: true,
            price: { gte: loginUser.personalInfo.basicMoney },
          };
        }
      }
    }

    const siDos = await this.prisma.siDo.findMany({
      include: {
        hospitals: {
          where,
        },
      },
    });

    return siDos.map((v) => {
      return { ...v, hospitalCount: v.hospitals?.length ?? 0 };
    });
  }
}
