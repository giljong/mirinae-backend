import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import {
  CounselStatusType,
  Gender,
  OrderDirection,
  PackageSortStandard,
  PackageType,
  RedisPackage,
} from 'src/models';
import { PrismaService } from 'src/services';
import { roundNumber10 } from 'src/utils';
import { IoredisService } from '../ioredis/ioredis.service';
import {
  SeeMyFavoritePackagesByUserArgs,
  TogglerPackageFavoriteByUserArgs,
} from './dto/args';

@Injectable()
export class FavoriteService {
  private readonly prisma: PrismaClient;
  constructor(
    private readonly prismaService: PrismaService,
    private readonly ioredisService: IoredisService,
  ) {
    this.prisma = this.prismaService.getInstance();
  }
  //패키지 찜 토글 (회원)
  async togglePackageFavoriteByUser(
    { id }: TogglerPackageFavoriteByUserArgs,
    userId: string,
  ) {
    const [packageCount, favorite] = await this.prisma.$transaction([
      this.prisma.package.count({ where: { id, isDelete: false } }),
      this.prisma.favorite.findFirst({ where: { packageId: id, userId } }),
    ]);
    if (packageCount < 1) {
      throw new NotFoundException({ message: '존재하지 않는 패키지입니다.' });
    }
    if (favorite) {
      await this.prisma.favorite.delete({ where: { id: favorite.id } });
    } else {
      await this.prisma.favorite.create({
        data: {
          packageId: id,
          userId,
        },
      });
    }
    return true;
  }
  //내 찜 목록 조회 (회원)
  async seeMyFavoritePackagesByUser(
    {
      latitude,
      longitude,
      orderDirection,
      packageSortStandard,
      packageType,
      skip,
      take,
      searchWord,
    }: SeeMyFavoritePackagesByUserArgs,
    userId: string,
  ) {
    const favorites = await this.prisma.favorite.findMany({
      where: { userId },
    });
    if (!favorites || !favorites.length) {
      return { packages: [], totalCount: 0 };
    }
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        personalInfo: { include: { enterprise: true } },
        counsels: true,
        enterpriseCodes: true,
      },
    });
    const mainKey = 'package';

    // 거리순 패키지 ID 조회
    const redisPackageKeys = await this.ioredisService.georadius(
      mainKey,
      latitude,
      longitude,
      640, // 한국 최대 반경
      orderDirection === OrderDirection.DESC &&
        packageSortStandard === PackageSortStandard.DISTANCE
        ? 'desc'
        : 'asc',
    );

    // 타입 지정
    const base = redisPackageKeys as string[][];

    // 거리순 정렬된 병원 정보 조회
    const redisPackages = await Promise.all(
      base.map(async (id) => {
        const packageId = id[0].slice(id[0].indexOf('PACKAGE='));

        const value = await this.ioredisService.hgetall(packageId);

        const packageValue = value as unknown as RedisPackage;

        return {
          ...packageValue,
          distance: roundNumber10(+id[1]),
          isEvent: value.isEvent === 'true',
          isFavorite: true,
        };
      }),
    );

    // 필터 조건 정의
    const condition = (v: RedisPackage) => {
      // default: 전체 이용 패키지
      let result = true;

      if (packageType === PackageType.BUSINESS) {
        result = result && v.type === 'BUSINESS';
      } else {
        result = result && v.type === 'NORMAL';
      }
      result = result && favorites.map((v) => v.packageId).includes(+v.id);

      if (searchWord) {
        result =
          result &&
          v.hospitalName
            .toLocaleLowerCase()
            .includes(searchWord.toLocaleLowerCase());
      }

      return result;
    };

    // 거리 순으로 정렬된 redis 내 패키지 필터 처리
    let filtereds = redisPackages.filter(condition);

    const now = new Date();

    if (packageType === PackageType.BUSINESS) {
      const usableEnterpriseCode = user.enterpriseCodes.find(
        (code) =>
          // 내 현재 기업이랑 같고
          user.personalInfo.enterpriseId === code.enterpriseId &&
          // 유효 기간 내 면서
          code.startedAt <= now &&
          now < code.endedAt &&
          (!user.counsels ||
            user.counsels.length < 1 ||
            // 상담에 안쓰인
            !user.counsels.some(
              (counsel) =>
                counsel.enterpriseCodeId === code.id &&
                counsel.latestCounselStatusType !== CounselStatusType.CANCEL &&
                counsel.latestCounselStatusType !==
                  CounselStatusType.CANCEL_RESERVATION,
            )),
      );

      if (usableEnterpriseCode?.code.length) {
        const enterpriseCode = await this.prisma.enterpriseCode.findUnique({
          where: { code: usableEnterpriseCode.code },
          include: { users: true },
        });

        filtereds = filtereds.filter(
          (v) =>
            JSON.parse(v.enterprises).indexOf(enterpriseCode.enterpriseId) > -1,
        );
      } else {
        filtereds = filtereds.filter(() => false);
      }
    }

    const transformGender = (gender: Gender) => {
      return !gender ? 1 : gender === Gender.FEMALE ? 0 : -1;
    };

    if (packageSortStandard === PackageSortStandard.PRICE) {
      filtereds = filtereds.sort((a, b) =>
        a.hospitalCode === b.hospitalCode
          ? transformGender(a.gender) - transformGender(b.gender)
          : 0,
      );
      filtereds =
        orderDirection === OrderDirection.DESC
          ? filtereds.sort((a, b) => +b.price - +a.price)
          : filtereds.sort((a, b) => +a.price - +b.price);
    } else {
      // TODO: 진짜 병원별 까지 하려면 reduce 이용해야 할 듯
      filtereds = filtereds.sort((a, b) =>
        a.hospitalCode === b.hospitalCode
          ? transformGender(a.gender) - transformGender(b.gender)
          : 0,
      );
      filtereds = filtereds.sort((a, b) =>
        a.hospitalCode === b.hospitalCode ? +a.price - +b.price : 0,
      );
    }

    const totalCount = filtereds.length;

    // 가격순 정렬 및 take, skip 적용
    const packages = await Promise.all(
      filtereds.slice(skip, skip + take).map(async (p) => {
        return {
          ...p,
          gender: p.gender.length > 0 ? p.gender : null,
          packageBaseCount: p.packageBaseCount,
          thumbnail: p.thumbnail,
        };
      }),
    );

    return { packages, totalCount };
  }
}
