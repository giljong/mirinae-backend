import { Injectable, UnauthorizedException } from '@nestjs/common';
import { Prisma, PrismaClient } from '@prisma/client';
import { CounselStatusType, PackagePaymentType, Role } from 'src/models';
import { PrismaService } from 'src/services';
import { ceilNumber100 } from 'src/utils';
import { SeeSalesArgs } from './dto/args';

@Injectable()
export class SalesService {
  private readonly prisma: PrismaClient;
  constructor(private readonly prismaService: PrismaService) {
    this.prisma = this.prismaService.getInstance();
  }
  // 매출 목록 조회 (관리자)
  async seeSales(
    {
      take,
      skip,
      email,
      searchWord,
      packageType,
      hospitalCode,
      enterpriseCode,
      packageCode,
      startedAt,
      endedAt,
    }: SeeSalesArgs,
    id: string,
    role: Role,
  ) {
    const where: Prisma.CounselWhereInput = { package: {}, isDelete: false };

    if (role === Role.HOSPITAL_ADMIN) {
      const hospitalAdmin = await this.prisma.hospitalAdmin.findUnique({
        where: { id },
      });

      where.package.hospitalId = hospitalAdmin.hospitalId;

      if (searchWord) {
        where.OR = [
          { package: { name: { contains: searchWord } } },
          { user: { personalInfo: { name: { contains: searchWord } } } },
        ];
      }
    } else if (role === Role.ENTERPRISE_ADMIN) {
      const enterpiseAdmin = await this.prisma.enterpriseAdmin.findUnique({
        where: { id },
        select: { enterpriseId: true },
      });

      where.user = {
        personalInfo: { enterpriseId: enterpiseAdmin.enterpriseId },
      };

      where.package.enterprises = { some: { id: enterpiseAdmin.enterpriseId } };

      if (hospitalCode) {
        where.package.hospital = { code: hospitalCode };
      }

      if (searchWord) {
        where.OR = [
          { package: { name: { contains: searchWord } } },
          { user: { personalInfo: { name: { contains: searchWord } } } },
          { package: { hospital: { name: { contains: searchWord } } } },
        ];
      }
    } else if (role === Role.PLATFORM_ADMIN) {
      if (email) {
        where.user = { email };
      }

      if (hospitalCode) {
        where.package.hospital = { code: hospitalCode };
      }

      if (searchWord) {
        where.OR = [
          { package: { name: { contains: searchWord } } },
          { user: { personalInfo: { name: { contains: searchWord } } } },
          { package: { hospital: { name: { contains: searchWord } } } },
        ];
      }
    } else {
      throw new UnauthorizedException({ message: '권한이 없습니다.' });
    }

    if (packageType) {
      where.package.type = packageType;
    }

    if (enterpriseCode) {
      where.enterpriseCode = { enterprise: { code: enterpriseCode } };
    }

    if (packageCode) {
      where.package.code = packageCode;
    }

    const bases = await this.prisma.counsel.findMany({
      where,
      include: {
        package: {
          include: { hospital: true, enterprises: true },
        },
        packageToCheckupSmallTypes: {
          where: { isDelete: false, isSales: true },
        },
        user: { include: { personalInfo: true } },
        reserver: true,
      },
      orderBy: { fixedReservationDate: 'desc' },
    });

    const condition = (item: any) => {
      let result =
        item.latestCounselStatusType === CounselStatusType.CHECKUP_COMPLETE ||
        (item.package?.paymentType === PackagePaymentType.ADVANCE &&
          item.latestCounselStatusType !==
            CounselStatusType.CANCEL_RESERVATION &&
          item.latestCounselStatusType !== CounselStatusType.CANCEL);

      if (startedAt && endedAt) {
        result =
          (result &&
            startedAt <= item.fixedReservationDate &&
            item.fixedReservationDate < endedAt) ||
          (item.package?.paymentType === PackagePaymentType.ADVANCE &&
            item.latestCounselStatusType !==
              CounselStatusType.CANCEL_RESERVATION &&
            item.latestCounselStatusType !== CounselStatusType.CANCEL);
      }

      return result;
    };

    const filtereds = bases.filter(condition);

    const sales = filtereds.slice(skip, skip + take).map((counsel) => {
      const salesAddPrice = counsel.packageToCheckupSmallTypes
        .filter((v) => v.packageAddId !== null)
        .reduce((a, c) => (a += +c.price), 0);
      const totalPrice =
        +counsel.addPrice > 0
          ? +counsel.baseSelectPrice + salesAddPrice
          : +counsel.totalPrice;

      const calculated = counsel.fee
        ? !counsel.package.hospital.isVat
          ? ceilNumber100((totalPrice * +counsel.fee) / 100) +
            ceilNumber100((totalPrice * +counsel.fee) / 1000)
          : ceilNumber100((totalPrice * +counsel.fee) / 100)
        : 0;

      return {
        ...counsel,
        calculated,
        nonSalesAddPrice: `${+counsel.addPrice - salesAddPrice}`,
      };
    });

    return {
      sales,
      totalCount: filtereds.length,
    };
  }
}
