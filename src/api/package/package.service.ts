import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Favorite, Prisma, PrismaClient } from '@prisma/client';
import {
  Gender,
  HospitalImageKind,
  PackageCheckupType,
  PackageGender,
  PackageSortStandard,
  PackageToCheckupSmallType,
  PackageType,
  RedisPackage,
  Role,
  User,
  ViewBy,
} from 'src/models';
import { PrismaService } from 'src/services';
import { checkup, isEmpty, roundNumber10 } from 'src/utils';
import { IoredisService } from '../ioredis/ioredis.service';
import {
  CreatePackageByAdminArgs,
  CreatePackageClassArgs,
  DeletePackageByAdminArgs,
  DeletePackageClassArgs,
  SeeComparePackageArgs,
  SeeEnterprisePackagesArgs,
  SeeHospitalPackagesArgs,
  SeePackageDetailArgs,
  SeePackagesByAdminArgs,
  SeePackagesByUserArgs,
  TogglePackageVisibleByAdminArgs,
  UpdatePackageByAdminArgs,
  UpdatePackageClassArgs,
  UpdatePackageVisibleByAdminArgs,
} from './dto/args';
import {
  CheckupSmallTypeOnCreatePackageByAdminInput,
  AddCheckupSmallTypeOnCreatePackageByAdminInput,
  EnterpriseOnCreatePackageByAdminInput,
  EnterpriseOnUpdatePackageByAdminInput,
  CreatePackageClassInput,
  PackageChoiceOnCreatePackageByAdminInput,
} from './dto/input';
import { OrderDirection } from 'src/models/enums/order-direction.enum';

@Injectable()
export class PackageService {
  private readonly prisma: PrismaClient;
  constructor(
    private readonly prismaService: PrismaService,
    private readonly ioredisService: IoredisService,
  ) {
    this.prisma = this.prismaService.getInstance();
  }

  private reduceFunc(arr: any[]) {
    // 중분류 부터 트리 구조로 변경
    return arr
      ? arr.reduce((a, c) => {
          const condition = a.findIndex(
            ({ id }) => id === c.checkupSmallType.checkupMediumTypeId,
          );

          const value = { ...c.checkupSmallType };

          if (c.type === PackageCheckupType.ADD) {
            value.price = c.price;
            value.isSales = c.isSales;
          }

          if (condition < 0) {
            a.push({
              ...c.checkupSmallType.checkupMediumType,
              checkupSmallTypes: [value],
            });
          } else {
            a[condition].checkupSmallTypes.push(value);
          }

          return a;
        }, [])
      : null;
  }

  // 패키지 목록 조회 (사용자)
  async seePackagesByUser(
    {
      take,
      skip,
      latitude,
      longitude,
      siDoCd,
      searchWord,
      usableEnterpriseCode,
      packageSortStandard,
      hospitalClasseIds,
      gender,
      orderDirection,
      viewBy,
      checkupType,
      event,
      hospitalCode,
      priceRange,
    }: SeePackagesByUserArgs,
    user: User,
  ) {
    const mainKey = 'package';
    const mainKeys = [];
    // 특정 시도 입력 시 조건
    if (siDoCd) {
      for (const code of siDoCd) {
        const count = await this.prisma.siDo.count({ where: { siDoCd: code } });

        if (count > 0) {
          mainKeys.push(`PACKAGE_SI_DO=${code}`);
        }
      }
    }

    let favorite: Favorite[] = [];

    if (user) {
      favorite = await this.prisma.favorite.findMany({
        where: {
          userId: user.id,
        },
      });
    }
    let redisPackageKeys = [];
    // 거리순 패키지 ID 조회
    if (mainKeys.length > 0) {
      redisPackageKeys = await Promise.all(
        mainKeys.map(async (key) => {
          return await this.ioredisService.georadius(
            key,
            latitude,
            longitude,
            640, // 한국 최대 반경
          );
        }),
      );
      redisPackageKeys = [].concat(...redisPackageKeys);
    } else {
      redisPackageKeys = await this.ioredisService.georadius(
        mainKey,
        latitude,
        longitude,
        640, // 한국 최대 반경
      );
    }
    // 타입 지정
    const base = redisPackageKeys as string[][];

    const sortedKeys = base.sort((a, b) =>
      orderDirection === OrderDirection.DESC &&
      packageSortStandard === PackageSortStandard.DISTANCE
        ? +b[1] - +a[1]
        : +a[1] - +b[1],
    );

    // 거리순 정렬된 병원 정보 조회
    const redisPackages = await Promise.all(
      sortedKeys.map(async (id) => {
        const packageId = id[0].slice(id[0].indexOf('PACKAGE='));

        const value = await this.ioredisService.hgetall(packageId);

        const packageValue = value as unknown as RedisPackage;
        return {
          ...packageValue,
          distance: roundNumber10(+id[1]),
          isEvent: value.isEvent === 'true',
          isFavorite:
            favorite &&
            favorite.map((v) => v.packageId).includes(+packageValue.id),
          viewCount: value.viewCount,
        };
      }),
    );

    const genderToPackageGender = (gender: Gender) => {
      if (gender === Gender.FEMALE) return PackageGender.FEMALE;
      else if (gender === Gender.MALE) return PackageGender.MALE;
      else return PackageGender.UNISEX;
    };
    // 필터 조건 정의
    const condition = (v: RedisPackage) => {
      // default: 전체 이용 패키지
      let result = true;

      // 성별이 있으면
      if (gender && gender.length) {
        result = gender.includes(genderToPackageGender(v.gender));
      }

      // 병원명 검색어
      if (searchWord) {
        result =
          result &&
          v.hospitalName
            .toLocaleLowerCase()
            .includes(searchWord.toLocaleLowerCase());
      }

      // 병원 등급
      if (hospitalClasseIds.length > 0) {
        result = result && v.clCd && hospitalClasseIds.indexOf(+v.clCd) > -1;
      }

      if (usableEnterpriseCode) {
        result = result && v.type === 'BUSINESS';
      } else {
        result = result && v.type === 'NORMAL';
      }

      if (event) {
        result = result && v.isEvent === true;
      }

      if (hospitalCode) {
        result = result && +v.hospitalCode === hospitalCode;
      }

      return result;
    };
    // 거리 순으로 정렬된 redis 내 패키지 필터 처리
    let filtereds = redisPackages.filter(condition);

    if (usableEnterpriseCode) {
      if (!user) {
        throw new BadRequestException({
          message:
            '기업 코드를 포함한 패키지 조회를 하려면 로그인을 해야합니다.',
        });
      }

      const enterpriseCode = await this.prisma.enterpriseCode.findUnique({
        where: { code: usableEnterpriseCode },
        include: { users: true },
      });
      if (!enterpriseCode) {
        throw new NotFoundException({
          message: '존재하지 않는 기업 추천 코드 입니다.',
        });
      }

      if (enterpriseCode.users.findIndex((v) => v.id === user.id) < 0) {
        throw new BadRequestException({
          message: '회원님에게 발급된 기업 추천 코드가 아닙니다.',
        });
      }

      const now = new Date();

      if (enterpriseCode.startedAt > now || enterpriseCode.endedAt <= now) {
        throw new BadRequestException({
          message: '유효하지 않은 기업 추천 코드 입니다.',
        });
      }

      filtereds = filtereds.filter(
        (v) =>
          JSON.parse(v.enterprises).indexOf(enterpriseCode.enterpriseId) > -1,
      );

      const pickedUser = await this.prisma.user.findUnique({
        where: { id: user.id },
        include: { personalInfo: true },
      });

      filtereds = filtereds.filter(
        (v) => +v.price >= +pickedUser.personalInfo.basicMoney,
      );
    }

    if (priceRange && priceRange.length) {
      filtereds = filtereds.filter((v) =>
        priceRange.some((v2) => {
          if (!v2.endPrice) {
            return v.isEvent
              ? +v.discountPrice >= v2.startPrice
              : +v.price >= v2.startPrice;
          }
          return v.isEvent
            ? +v.discountPrice < v2.endPrice &&
                v2.startPrice <= +v.discountPrice
            : +v.price < v2.endPrice && v2.startPrice <= +v.price;
        }),
      );
    }

    if (packageSortStandard === PackageSortStandard.PRICE) {
      filtereds = filtereds.sort((a, b) =>
        a.name < b.name ? -1 : a.name > b.name ? 1 : 0,
      );
      filtereds =
        orderDirection === OrderDirection.DESC
          ? filtereds.sort(
              (a, b) =>
                +(b.isEvent && b.discountPrice ? b.discountPrice : b.price) -
                +(a.isEvent && a.discountPrice ? a.discountPrice : a.price),
            )
          : filtereds.sort(
              (a, b) =>
                +(a.isEvent && a.discountPrice ? a.discountPrice : a.price) -
                +(b.isEvent && b.discountPrice ? b.discountPrice : b.price),
            );
    } else if (packageSortStandard === PackageSortStandard.DISTANCE) {
      // TODO: 진짜 병원별 까지 하려면 reduce 이용해야 할 듯
      filtereds = filtereds.sort((a, b) =>
        a.hospitalCode === b.hospitalCode
          ? a.name < b.name
            ? -1
            : a.name > b.name
            ? 1
            : 0
          : 0,
      );
      filtereds = filtereds.sort((a, b) =>
        a.hospitalCode === b.hospitalCode
          ? +(a.isEvent && a.discountPrice ? a.discountPrice : a.price) -
            +(b.isEvent && b.discountPrice ? b.discountPrice : b.price)
          : 0,
      );
    } else {
      filtereds = filtereds.sort((a, b) =>
        a.hospitalCode === b.hospitalCode
          ? a.name < b.name
            ? -1
            : a.name > b.name
            ? 1
            : 0
          : 0,
      );
      filtereds = filtereds.sort((a, b) =>
        a.hospitalCode === b.hospitalCode
          ? +(a.isEvent && a.discountPrice ? a.discountPrice : a.price) -
            +(b.isEvent && b.discountPrice ? b.discountPrice : b.price)
          : 0,
      );
      filtereds =
        orderDirection === OrderDirection.DESC
          ? filtereds.sort((a, b) => +b.viewCount - +a.viewCount)
          : filtereds.sort((a, b) => +a.viewCount - +b.viewCount);
    }
    if (checkupType && checkupType.length) {
      filtereds = filtereds.filter(
        (filter: any) =>
          checkupType.filter((v) =>
            JSON.parse(filter.checkupTypes).some((v2: string) =>
              v.includes(v2),
            ),
          ).length > 0,
      );
    }
    const hospital:
      | {
          code: number;
          name: string;
          address: string;
          distance: number;
          addressDetail: string;
          thumbnail: string;
          femaleCount: number;
          maleCount: number;
          neutralCount: number;
          allCount: number;
        }[]
      | null = [];
    if (viewBy === ViewBy.HOSPITAL && !hospitalCode) {
      filtereds.forEach((v) => {
        const idx = hospital
          .map((v2) => v2.code)
          .findIndex((v2) => v2 === v.hospitalCode);
        if (idx > -1) {
          if (v.gender === Gender.FEMALE) {
            hospital[idx].femaleCount += 1;
            hospital[idx].allCount += 1;
          } else if (v.gender === Gender.MALE) {
            hospital[idx].maleCount += 1;
            hospital[idx].allCount += 1;
          } else {
            hospital[idx].neutralCount += 1;
            hospital[idx].allCount += 1;
          }
        } else {
          let femaleCount = 0;
          let maleCount = 0;
          let neutralCount = 0;
          let allCount = 0;
          if (v.gender === Gender.FEMALE) {
            femaleCount += 1;
            allCount += 1;
          } else if (v.gender === Gender.MALE) {
            maleCount += 1;
            allCount += 1;
          } else {
            neutralCount += 1;
            allCount += 1;
          }
          hospital.push({
            ...v,
            name: v.hospitalName,
            code: v.hospitalCode,
            femaleCount,
            maleCount,
            neutralCount,
            allCount,
          });
        }
      });
    }
    let totalCount = 0;
    if (viewBy === ViewBy.PACKAGE || hospitalCode) {
      totalCount = filtereds.length;
    } else {
      totalCount = hospital.length;
    }

    // 가격순 정렬 및 take, skip 적용
    const hospitals =
      viewBy === ViewBy.HOSPITAL && !hospitalCode
        ? await Promise.all(
            hospital.slice(skip, skip + take).map(async (p) => {
              return {
                ...p,
                thumbnail: p.thumbnail,
              };
            }),
          )
        : null;

    const packages =
      viewBy === ViewBy.PACKAGE || hospitalCode
        ? await Promise.all(
            filtereds.slice(skip, skip + take).map(async (p) => {
              return {
                ...p,
                gender: p.gender.length > 0 ? p.gender : null,
                packageBaseCount: p.packageBaseCount,
                thumbnail: p.thumbnail,
              };
            }),
          )
        : null;

    return { packages, hospitals, totalCount };
  }

  // 패키지 조회 (관리자)
  async seePackagesByAdmin({
    take,
    skip,
    packageType,
    searchWord,
    isEvent,
  }: SeePackagesByAdminArgs) {
    const where: Prisma.PackageWhereInput = { isDelete: false };

    if (packageType) {
      where.type = packageType;
    }

    if (searchWord) {
      where.OR = [
        { name: { contains: searchWord } },
        { hospital: { name: { contains: searchWord } } },
      ];
    }

    if (isEvent) {
      where.isEvent = isEvent;
    }

    const [packages, totalCount] = await this.prisma.$transaction([
      this.prisma.package.findMany({
        where,
        take,
        skip,
        include: {
          hospital: true,
        },
        orderBy: { id: 'desc' },
      }),
      this.prisma.package.count({ where }),
    ]);

    return { packages, totalCount };
  }

  // 패키지 상세 조회
  async seePackageDetail(
    { id, latitude, longitude }: SeePackageDetailArgs,
    role?: Role,
    hospitalId?: string,
  ) {
    const packageDetail = await this.prisma.package.findUnique({
      where: { id },
      include: {
        event: true,
        hospital: { include: { hospitalImages: true } },
        packageBases: {
          where: {
            isDelete: false,
            packageToCheckupSmallTypes: {
              some: { checkupSmallType: { isDelete: false } },
            },
          },
          include: {
            packageToCheckupSmallTypes: {
              where: { isDelete: false, checkupSmallType: { isDelete: false } },
              include: {
                checkupSmallType: {
                  include: {
                    checkupMediumType: { include: { checkupLargeType: true } },
                  },
                },
              },
              orderBy: [
                { checkupSmallType: { checkupMediumType: { index: 'asc' } } },
                { checkupSmallType: { name: 'asc' } },
              ],
            },
          },
        },
        packageChoices: {
          where: {
            isDelete: false,
            packageToCheckupSmallTypes: {
              some: { checkupSmallType: { isDelete: false } },
            },
          },
          include: {
            packageToCheckupSmallTypes: {
              where: { isDelete: false, checkupSmallType: { isDelete: false } },
              include: {
                checkupSmallType: {
                  include: {
                    checkupMediumType: { include: { checkupLargeType: true } },
                  },
                },
              },
              orderBy: [
                { checkupSmallType: { checkupMediumType: { index: 'asc' } } },
                { checkupSmallType: { name: 'asc' } },
              ],
            },
          },
          orderBy: { name: 'asc' },
        },
        packageAdds: {
          where: {
            isDelete: false,
            packageToCheckupSmallTypes: {
              some: { checkupSmallType: { isDelete: false } },
            },
          },
          include: {
            packageToCheckupSmallTypes: {
              where: { isDelete: false, checkupSmallType: { isDelete: false } },
              include: {
                checkupSmallType: { include: { checkupMediumType: true } },
              },
              orderBy: [
                { checkupSmallType: { checkupMediumType: { index: 'asc' } } },
                { checkupSmallType: { name: 'asc' } },
              ],
            },
          },
        },
        enterprises: true,
      },
    });

    if (!packageDetail) {
      throw new NotFoundException({ message: '존재하지 않는 패키지 입니다.' });
    }

    if (packageDetail.isDelete) {
      throw new BadRequestException({ message: '삭제된 패키지 입니다.' });
    }

    if (
      role === Role.HOSPITAL_ADMIN &&
      hospitalId &&
      hospitalId !== packageDetail.hospitalId
    ) {
      throw new BadRequestException({
        message: '다른 병원의 패키지는 조회 할 수 없습니다.',
      });
    }

    const [bases, choices, adds] = await Promise.all([
      packageDetail.packageBases.map((base) => {
        return {
          id: base.id,
          name: base.name,
          lists: this.reduceFunc(base.packageToCheckupSmallTypes),
        };
      }),
      packageDetail.packageChoices
        ? packageDetail.packageChoices.map((choice) => {
            return {
              id: choice.id,
              name: choice.name,
              requiredChoiceCount: choice.requiredChoiceCount,
              lists: this.reduceFunc(choice.packageToCheckupSmallTypes),
            };
          })
        : [],
      packageDetail.packageAdds.map((add) => {
        return {
          id: add.id,
          name: add.name,
          lists: this.reduceFunc(add.packageToCheckupSmallTypes),
        };
      }),
    ]);

    if (!hospitalId && role !== Role.PLATFORM_ADMIN) {
      await this.prisma.package.update({
        where: { id },
        data: {
          viewCount: packageDetail.viewCount + 1,
          updatedAt: packageDetail.updatedAt,
        },
      });
      this.ioredisService.hset(`PACKAGE=${id}`, {
        viewCount: packageDetail.viewCount + 1,
      });
    }

    let distance: number | null = null;

    if (latitude && longitude) {
      const keys = await this.ioredisService.georadius(
        `PACKAGE_SI_DO=${packageDetail.hospital.siDoCd}`,
        latitude,
        longitude,
        640,
      );
      const base = keys as string[][];
      base.forEach((key) => {
        const packageId = key[0].slice(key[0].indexOf('PACKAGE='));
        if (+packageId === id) {
          distance = roundNumber10(+key[1]);
        }
      });
    }

    return {
      ...packageDetail,
      isEvent: !!packageDetail.event,
      bases,
      choices,
      adds,
      distance,
    };
  }

  // 패키지 등록 (관리자)
  async createPackageByAdmin({
    code,
    type,
    name,
    price,
    gender,
    packageBases,
    packageChoices,
    packageAdds,
    enterprises,
    paymentType,
    discountPrice,
    isEvent,
  }: CreatePackageByAdminArgs) {
    if (!isEvent && !isEmpty(discountPrice)) {
      throw new BadRequestException({
        message: '할인가는 이벤트 패키지에만 입력 가능합니다.',
      });
    }

    if (discountPrice && +price <= +discountPrice) {
      throw new BadRequestException({
        message: '할인가는 패키지 가격보다 작아야합니다.',
      });
    }

    const [hospital, totalCount] = await this.prisma.$transaction([
      this.prisma.hospital.findUnique({
        where: { code },
        include: {
          hospitalImages: { where: { kind: HospitalImageKind.THUMBNAIL } },
        },
      }),
      this.prisma.package.count(),
    ]);

    if (!hospital) {
      throw new NotFoundException({ message: '존재하지 않는 병원 입니다.' });
    }

    // 기본 검사 배열 중복 제거
    const packageBasesSet = packageBases.map((base) => {
      const lists = base.lists.reduce((a, c) => {
        if (
          a.findIndex(
            ({ checkupSmallTypeId }) =>
              checkupSmallTypeId === c.checkupSmallTypeId,
          ) === -1
        ) {
          a.push(c);
        }

        return a;
      }, []) as CheckupSmallTypeOnCreatePackageByAdminInput[];

      return { ...base, lists };
    });

    if (price.length > 12) {
      throw new BadRequestException({
        message: '패키지는 조 단위 이상일 수 없습니다.',
      });
    }

    const data: Prisma.PackageCreateInput = {
      hospital: { connect: { code } },
      type,
      name,
      price,
      requiredChoiceCount: 0,
      gender,
      packageBases: {
        createMany: {
          data: packageBasesSet.map((base) => ({ name: base.name })),
        },
      },
      code: this.createPackageCode(totalCount + 1),
      paymentType,
      isEvent,
      discountPrice,
    };

    let packageChoicesSet: PackageChoiceOnCreatePackageByAdminInput[] = null;

    if (packageChoices) {
      // 선택 검사 배열 중복 제거
      packageChoicesSet = packageChoices.map((base) => {
        const lists = base.lists.reduce((a, c) => {
          if (
            a.findIndex(
              ({ checkupSmallTypeId }) =>
                checkupSmallTypeId === c.checkupSmallTypeId,
            ) === -1
          ) {
            a.push(c);
          }

          return a;
        }, []) as CheckupSmallTypeOnCreatePackageByAdminInput[];

        return { ...base, lists };
      });

      data.packageChoices = {
        createMany: {
          data: packageChoicesSet.map((choice) => ({
            name: choice.name,
            requiredChoiceCount: choice.requiredChoiceCount,
          })),
        },
      };

      data.requiredChoiceCount = packageChoicesSet.reduce(
        (a, c) => (a += c.requiredChoiceCount),
        0,
      );
    }

    let packageAddsSet = null;

    if (packageAdds) {
      // 추가 검사 배열 중복 제거
      packageAddsSet = packageAdds.map((base) => {
        const lists = base.lists.reduce((a, c) => {
          if (
            a.findIndex(
              ({ checkupSmallTypeId }) =>
                checkupSmallTypeId === c.checkupSmallTypeId,
            ) === -1
          ) {
            a.push(c);
          }

          return a;
        }, []) as AddCheckupSmallTypeOnCreatePackageByAdminInput[];

        return { ...base, lists };
      });

      data.packageAdds = {
        createMany: { data: packageAddsSet.map((add) => ({ name: add.name })) },
      };
    }

    if (enterprises) {
      // 기업 배열 중복 제거
      const enterprisesSet = [
        ...new Set(enterprises.map((i) => JSON.stringify(i))),
      ].map((v) => JSON.parse(v)) as EnterpriseOnCreatePackageByAdminInput[];

      data.enterprises = { connect: enterprisesSet };
    }

    const created = await this.prisma.$transaction(async (tx) => {
      const created = await tx.package.create({ data });

      if (!hospital.isPartner) {
        await tx.hospital.update({
          where: { code: hospital.code },
          data: { isPartner: true, alliedAt: new Date(), fee: 0 },
        });
        this.ioredisService.hset(`${code}`, { isPartner: true, fee: 0 });
      }

      const createdBases = await tx.packageBase.findMany({
        where: { packageId: created.id },
      });

      for (let i = 0, len = createdBases.length; i < len; i++) {
        const data = packageBasesSet[i].lists.map((base) => ({
          type: PackageCheckupType.BASE,
          packageBaseId: createdBases[i].id,
          checkupSmallTypeId: base.checkupSmallTypeId,
        }));

        await tx.packageToCheckupSmallType.createMany({
          data,
        });
      }

      if (packageChoices) {
        const createdChoices = await tx.packageChoice.findMany({
          where: { packageId: created.id },
        });

        for (let i = 0, len = createdChoices.length; i < len; i++) {
          const data = packageChoicesSet[i].lists.map((choice) => ({
            type: PackageCheckupType.CHOICE,
            packageChoiceId: createdChoices[i].id,
            checkupSmallTypeId: choice.checkupSmallTypeId,
          }));

          await tx.packageToCheckupSmallType.createMany({
            data,
          });
        }
      }

      if (packageAdds) {
        const createdAdds = await tx.packageAdd.findMany({
          where: { packageId: created.id },
        });

        for (let i = 0, len = createdAdds.length; i < len; i++) {
          const data = packageAddsSet[i].lists.map((add) => ({
            type: PackageCheckupType.ADD,
            packageAddId: createdAdds[i].id,
            checkupSmallTypeId: add.checkupSmallTypeId,
            price: add.price,
            isSales: add.isSales,
          }));

          await tx.packageToCheckupSmallType.createMany({
            data,
          });
        }
      }

      return created;
    });

    // redisPackage
    const obj: RedisPackage = {
      id: created.id,
      name,
      type,
      price,
      gender,
      hospitalCode: hospital.code,
      hospitalName: hospital.name,
      zip: hospital.zip,
      address: hospital.address,
      addressDetail: hospital.addressDetail,
      longitude: hospital.longitude,
      latitude: hospital.latitude,
      packageBaseCount: packageBasesSet.reduce((a, c) => a + c.lists.length, 0),
      requiredChoiceCount: data.requiredChoiceCount,
      siDoCd: hospital.siDoCd,
      thumbnail:
        hospital.hospitalImages && hospital.hospitalImages.length > 0
          ? hospital.hospitalImages[0].name
          : null,
      clCd: hospital.hospitalClassId,
      enterprises:
        enterprises && enterprises.length > 0
          ? JSON.stringify(enterprises.map((v) => v.id))
          : null,
      discountPrice: data.discountPrice,
      isEvent: false,
      paymentType,
    };

    // geo 등록
    const geoValue = {
      latitude: hospital.latitude,
      longitude: hospital.longitude,
      name: this.createGeoRedisPackageName(
        created.price,
        created.id,
        created.gender,
      ),
    };

    const pipeline = this.ioredisService.pipeline();
    pipeline.geoadd(
      'package',
      geoValue.longitude,
      geoValue.latitude,
      geoValue.name,
    );
    pipeline.geoadd(
      `PACKAGE_SI_DO=${hospital.siDoCd}`,
      geoValue.longitude,
      geoValue.latitude,
      geoValue.name,
    );
    pipeline.hset(`PACKAGE=${created.id}`, obj);
    pipeline.exec();

    return true;
  }

  // 패키지 수정 (관리자)
  async updatePackageByAdmin({
    id,
    name,
    gender,
    price,
    enterprises,
    paymentType,
    discountPrice,
    isEvent,
  }: UpdatePackageByAdminArgs) {
    const updated = await this.prisma.package.findUnique({
      where: { id },
      include: {
        enterprises: true,
        hospital: true,
        packageBases: {
          include: {
            packageToCheckupSmallTypes: {
              include: { checkupSmallType: true, counsels: true },
            },
          },
        },
        packageChoices: {
          include: {
            packageToCheckupSmallTypes: {
              include: { checkupSmallType: true, counsels: true },
            },
          },
        },
        packageAdds: {
          include: {
            packageToCheckupSmallTypes: {
              include: { checkupSmallType: true, counsels: true },
            },
          },
        },
      },
    });

    if (!updated) {
      throw new NotFoundException({ message: '존재하지 않는 패키지 입니다.' });
    }

    const transactionArr = [];

    const data: Prisma.PackageUpdateInput = {
      type: PackageType.NORMAL,
      gender,
    };

    const obj = { gender };

    if (isEvent === false && !isEmpty(discountPrice)) {
      throw new BadRequestException({
        message: '할인가는 이벤트 패키지에만 입력 가능합니다.',
      });
    }

    if (discountPrice && +price <= +discountPrice) {
      throw new BadRequestException({
        message: '할인가는 패키지 가격보다 작아야합니다.',
      });
    }

    if (name) {
      data.name = name;
      obj['name'] = name;
    }

    if (price) {
      if (price.length > 12) {
        throw new BadRequestException({
          message: '패키지는 조 단위 이상일 수 없습니다.',
        });
      }

      data.price = price;
      obj['price'] = price;
    }

    if (isEvent) {
      data.isEvent = isEvent;
      data.discountPrice = discountPrice;
      obj['discountPrice'] = discountPrice;
    }

    if (!isEvent) {
      data.discountPrice = null;
      obj['discountPrice'] = null;
    }

    if (enterprises) {
      // 기업 배열 중복 제거
      const enterprisesSet = [
        ...new Set(enterprises.map((i) => JSON.stringify(i))),
      ].map((v) => JSON.parse(v)) as EnterpriseOnUpdatePackageByAdminInput[];

      transactionArr.push(
        this.prisma.package.update({
          where: { id },
          data: {
            enterprises: {
              disconnect: updated.enterprises.map((item) => {
                return { id: item.id };
              }),
            },
          },
        }),
      );

      data.type = PackageType.BUSINESS;

      data.enterprises = { connect: enterprisesSet };

      obj['type'] = PackageType.BUSINESS;
      obj['enterprises'] =
        enterprisesSet.length > 0
          ? JSON.stringify(enterprisesSet.map((v) => v.id))
          : null;
    }
    if (paymentType) {
      data.paymentType = paymentType;
      obj['paymentType'] = paymentType;
    }

    transactionArr.push(this.prisma.package.update({ where: { id }, data }));

    await this.prisma.$transaction([...transactionArr]);
    const pipeline = this.ioredisService.pipeline();
    pipeline.hset(`PACKAGE=${id}`, obj);
    if (updated.price !== price || updated.gender !== gender) {
      // geo에서 가격 변경 전 패키지 제거
      const deletedPackagesFromGeo = this.createGeoRedisPackageName(
        updated.price,
        id,
        updated.gender,
      );

      pipeline.zrem('package', deletedPackagesFromGeo);
      pipeline.zrem(
        `PACKAGE_SI_DO=${updated.hospital.siDoCd}`,
        deletedPackagesFromGeo,
      );
      // 가격순으로 geo 재등록
      const geoValue = {
        latitude: updated.hospital.latitude,
        longitude: updated.hospital.longitude,
        name: this.createGeoRedisPackageName(price, id, gender),
      };
      pipeline.geoadd(
        'package',
        geoValue.longitude,
        geoValue.latitude,
        geoValue.name,
      );
      pipeline.geoadd(
        `PACKAGE_SI_DO=${updated.hospital.siDoCd}`,
        geoValue.longitude,
        geoValue.latitude,
        geoValue.name,
      );
    }

    pipeline.exec();

    // const stream = this.ioredisService.stream(
    //   undefined,
    //   undefined,
    //   `PackageResolver-seePackageDetailBy*-{"id":${id}}`,
    // );
    // stream.on('data', (keys) => {
    //   if (keys.length) {
    //     const pipeline = this.ioredisService.pipeline();
    //     keys.forEach((key) => {
    //       pipeline.del(key);
    //     });
    //     pipeline.exec();
    //   }
    // });
    return true;
  }

  // 패키지 삭제
  async deletePackageByAdmin({ id }: DeletePackageByAdminArgs) {
    const deleted = await this.prisma.package.findUnique({
      where: { id },
      include: { hospital: { select: { siDoCd: true } } },
    });

    if (!deleted) {
      throw new NotFoundException({ message: '존재하지 않는 패키지 입니다.' });
    }
    if (deleted.isDelete) {
      throw new BadRequestException({ message: '이미 제거된 패키지 입니다.' });
    }

    await this.prisma.$transaction([
      this.prisma.package.update({
        where: { id },
        data: { isDelete: true },
      }),
      this.prisma.favorite.deleteMany({
        where: { packageId: id },
      }),
    ]);

    // geo에서 가격 변경 전 패키지 제거
    const deletedPackagesFromGeo = this.createGeoRedisPackageName(
      deleted.price,
      id,
      deleted.gender,
    );

    const pipeline = this.ioredisService.pipeline();
    pipeline.zrem('package', [deletedPackagesFromGeo]),
      pipeline.zrem(
        `PACKAGE_SI_DO=${deleted.hospital.siDoCd}`,
        deletedPackagesFromGeo,
      ),
      pipeline.del(`PACKAGE=${id}`);
    pipeline.exec();

    // const stream = this.ioredisService.stream(
    //   undefined,
    //   undefined,
    //   `PackageResolver-seePackageDetailBy*-{"id":${id}}`,
    // );
    // stream.on('data', (keys) => {
    //   if (keys.length) {
    //     const pipeline = this.ioredisService.pipeline();
    //     keys.forEach((key) => {
    //       pipeline.del(key);
    //     });
    //     pipeline.exec();
    //   }
    // });
    return true;
  }

  // 패키지 예약 불가 (관리자)
  async updatePackageVisibleByAdmin({
    id,
    isVisible,
  }: UpdatePackageVisibleByAdminArgs) {
    const invisibled = await this.prisma.package.findUnique({
      where: { id },
      include: { hospital: true },
    });

    if (!invisibled) {
      throw new NotFoundException({ message: '존재하지 않는 패키지 입니다.' });
    }
    const transactionArr = [];
    transactionArr.push(
      this.prisma.package.update({
        where: { id },
        data: { isVisible },
      }),
    );

    if (isVisible === false) {
      transactionArr.push(
        this.prisma.favorite.deleteMany({ where: { packageId: id } }),
      );
    }

    await this.prisma.$transaction([...transactionArr]);

    const pipeline = this.ioredisService.pipeline();
    const geoRedisPackageName = this.createGeoRedisPackageName(
      invisibled.price,
      invisibled.id,
      invisibled.gender,
    );

    if (isVisible === true) {
      const geoValue = {
        latitude: invisibled.hospital.latitude,
        longitude: invisibled.hospital.longitude,
        name: geoRedisPackageName,
      };

      pipeline.geoadd(
        'package',
        geoValue.longitude,
        geoValue.latitude,
        geoValue.name,
      );
      pipeline.geoadd(
        `PACKAGE_SI_DO=${invisibled.hospital.siDoCd}`,
        geoValue.longitude,
        geoValue.latitude,
        geoValue.name,
      );
    } else {
      pipeline.zrem('package', [geoRedisPackageName]),
        pipeline.zrem(`PACKAGE_SI_DO=${invisibled.hospital.siDoCd}`, [
          geoRedisPackageName,
        ]);
    }

    pipeline.exec();

    // const stream = this.ioredisService.stream(
    //   undefined,
    //   undefined,
    //   `PackageResolver-seePackageDetailBy*-{"id":${id}}`,
    // );
    // stream.on('data', (keys) => {
    //   if (keys.length) {
    //     const pipeline = this.ioredisService.pipeline();
    //     keys.forEach((key) => {
    //       pipeline.del(key);
    //     });
    //     pipeline.exec();
    //   }
    // });
    return true;
  }

  // 특정 병원의 패키지 목록 조회
  async seeHospitalPackages(
    { take, skip, code, type, searchWord }: SeeHospitalPackagesArgs,
    hospitalId: string,
    role: Role,
  ) {
    const where: Prisma.HospitalWhereUniqueInput = {};

    if (role && role === Role.HOSPITAL_ADMIN) {
      where.id = hospitalId;
    } else {
      if (!code) {
        throw new BadRequestException({ message: '병원 코드를 입력하세요.' });
      }

      where.code = code;
    }

    const packageWhere: Prisma.PackageWhereInput = {
      isVisible: true,
      isDelete: false,
    };

    if (searchWord) {
      packageWhere.name = { contains: searchWord };
    }

    if (code) {
      packageWhere.hospital = { code: { equals: code } };
      where.code = code;
    }

    if (type) {
      packageWhere.type = type;
    }

    const [hospital, totalCount] = await this.prisma.$transaction([
      this.prisma.hospital.findUnique({
        where,
        include: {
          hospitalImages: { where: { kind: HospitalImageKind.THUMBNAIL } },
          packages: {
            where: packageWhere,
            include: {
              packageBases: {
                where: {
                  packageToCheckupSmallTypes: {
                    some: { checkupSmallType: { isDelete: false } },
                  },
                },
                include: { packageToCheckupSmallTypes: true },
              },
              enterprises: true,
            },
            orderBy: {
              name: 'asc',
            },
          },
        },
      }),
      this.prisma.package.count({ where: packageWhere }),
    ]);

    if (!hospital) {
      throw new NotFoundException({ message: '존재하지 않는 병원 입니다.' });
    }

    const packages =
      hospital.packages.length > 0
        ? hospital.packages
            .sort((a, b) => +a.price - +b.price)
            .slice(skip, skip + take)
            .map((selected) => {
              return {
                ...selected,
                packageBaseCount: selected.packageBases.reduce(
                  (a, c) => (a += c.packageToCheckupSmallTypes.length),
                  0,
                ),
                packageChoiceCount: selected.requiredChoiceCount,
                thumbnail:
                  hospital.hospitalImages && hospital.hospitalImages.length > 0
                    ? hospital.hospitalImages[0].name
                    : null,
              };
            })
        : [];

    return {
      packages,
      totalCount,
    };
  }

  // 특정 기업의 패키지 목록 조회
  async seeEnterprisePackages(
    { code, searchWord }: SeeEnterprisePackagesArgs,
    id: string,
  ) {
    const where: Prisma.EnterpriseWhereUniqueInput = {};

    if (id) {
      const enterpriseAdmin = await this.prisma.enterpriseAdmin.findUnique({
        where: { id },
        select: { enterpriseId: true },
      });

      where.id = enterpriseAdmin.enterpriseId;
    } else {
      if (!code) {
        throw new BadRequestException({ message: '기업 코드를 입력하세요.' });
      }

      where.code = code;
    }

    const packageWhere: Prisma.PackageWhereInput = {
      type: PackageType.BUSINESS,
      isVisible: true,
      isDelete: false,
    };

    if (searchWord) {
      packageWhere.name = { contains: searchWord };
    }

    const enterprise = await this.prisma.enterprise.findUnique({
      where,
      include: {
        packages: {
          where: packageWhere,
          include: { hospital: true },
        },
      },
    });

    if (!enterprise) {
      throw new NotFoundException({ message: '존재하지 않는 기업 입니다.' });
    }

    return enterprise.packages;
  }

  // 예약 가능 여부 토글
  async togglePackageVisibleByAdmin({ ids }: TogglePackageVisibleByAdminArgs) {
    const idsSet = new Set(ids);
    const packages = await this.prisma.$transaction([
      ...[...idsSet].map((id) =>
        this.prisma.package.findUnique({
          where: { id },
          include: { hospital: true },
        }),
      ),
    ]);
    if (packages.length !== ids.length) {
      throw new BadRequestException({
        message: '올바른 패키지 ID 배열을 입력하세요.',
      });
    }

    await this.prisma.$transaction(
      async (tx) => {
        for (const item of packages) {
          await tx.package.update({
            data: {
              isVisible: !item.isVisible,
            },
            where: {
              id: item.id,
            },
          });

          await tx.favorite.deleteMany({
            where: {
              packageId: item.id,
            },
          });

          const pipeline = this.ioredisService.pipeline();
          const geoRedisPackageName = this.createGeoRedisPackageName(
            item.price,
            item.id,
            item.gender,
          );

          if (!item.isVisible === true) {
            const geoValue = {
              latitude: item.hospital.latitude,
              longitude: item.hospital.longitude,
              name: geoRedisPackageName,
            };

            pipeline.geoadd(
              'package',
              geoValue.longitude,
              geoValue.latitude,
              geoValue.name,
            );
            pipeline.geoadd(
              `PACKAGE_SI_DO=${item.hospital.siDoCd}`,
              geoValue.longitude,
              geoValue.latitude,
              geoValue.name,
            );
          } else {
            pipeline.zrem('package', [geoRedisPackageName]),
              pipeline.zrem(`PACKAGE_SI_DO=${item.hospital.siDoCd}`, [
                geoRedisPackageName,
              ]);
          }
          pipeline.exec();
        }
      },
      { maxWait: 20000, timeout: 50000 },
    );

    return true;
  }

  // 패키지 검사 생성
  async createPackageClass({
    id,
    type,
    name,
    requiredChoiceCount,
    lists,
  }: CreatePackageClassArgs) {
    const selectedPackage = await this.prisma.package.findUnique({
      where: { id },
    });
    if (!selectedPackage) {
      throw new NotFoundException({ message: '존재하지 않는 패키지 입니다.' });
    }

    // 유효성 검사
    const listsSet = lists.reduce((a, c) => {
      if (
        a.findIndex(
          ({ checkupSmallTypeId }) =>
            checkupSmallTypeId === c.checkupSmallTypeId,
        ) === -1
      ) {
        a.push(c);
      }

      return a;
    }, []) as CreatePackageClassInput[];

    try {
      await this.prisma.$transaction(
        listsSet.map((v) => {
          return this.prisma.checkupSmallType.findFirstOrThrow({
            where: { id: v.checkupSmallTypeId, isDelete: false },
          });
        }),
      );
    } catch (e) {
      throw new NotFoundException({
        message: '존재하지 않는 세부 항목 입니다.',
      });
    }

    const transactionArr = [];

    switch (type) {
      case PackageCheckupType.BASE:
        transactionArr.push(
          this.prisma.packageBase.create({
            data: {
              packageId: id,
              name,
              packageToCheckupSmallTypes: {
                createMany: {
                  data: listsSet.map((v) => ({
                    type: PackageCheckupType.BASE,
                    checkupSmallTypeId: v.checkupSmallTypeId,
                  })),
                },
              },
            },
          }),
        );

        break;
      case PackageCheckupType.CHOICE:
        if (!requiredChoiceCount) {
          throw new BadRequestException({
            message: '필수 선택 개수를 입력해야 합니다.',
          });
        }

        transactionArr.push(
          this.prisma.packageChoice.create({
            data: {
              packageId: id,
              name,
              requiredChoiceCount,
              packageToCheckupSmallTypes: {
                createMany: {
                  data: listsSet.map((v) => ({
                    type: PackageCheckupType.CHOICE,
                    checkupSmallTypeId: v.checkupSmallTypeId,
                  })),
                },
              },
            },
          }),
        );
        transactionArr.push(
          this.prisma.package.update({
            where: { id },
            data: {
              requiredChoiceCount:
                selectedPackage.requiredChoiceCount + requiredChoiceCount,
            },
          }),
        );

        break;
      case PackageCheckupType.ADD:
        if (listsSet.findIndex((v) => !v.price) > -1) {
          throw new BadRequestException({
            message: '세부 항목의 가격을 입력해야 합니다.',
          });
        }

        transactionArr.push(
          this.prisma.packageAdd.create({
            data: {
              packageId: id,
              name,
              packageToCheckupSmallTypes: {
                createMany: {
                  data: listsSet.map((v) => ({
                    type: PackageCheckupType.ADD,
                    checkupSmallTypeId: v.checkupSmallTypeId,
                    price: v.price,
                    isSales: v.isSales,
                  })),
                },
              },
            },
          }),
        );

        break;
      default:
        throw new BadRequestException({
          message: '올바른 패키지 검사 종류가 아닙니다.',
        });
    }

    transactionArr.push(
      this.prisma.package.update({
        data: {
          updatedAt: new Date(),
        },
        where: {
          id: selectedPackage.id,
        },
      }),
    );

    await this.prisma.$transaction([...transactionArr]);

    await this.ioredisService.hset(`PACKAGE=${id}`, {
      requiredChoiceCount: requiredChoiceCount
        ? selectedPackage.requiredChoiceCount + requiredChoiceCount
        : selectedPackage.requiredChoiceCount,
    });
    await this.createRedisPackage(id);

    // const stream = this.ioredisService.stream(
    //   undefined,
    //   undefined,
    //   `PackageResolver-seePackageDetailBy*-{"id":${selectedPackage.id}}`,
    // );
    // stream.on('data', (keys) => {
    //   if (keys.length) {
    //     const pipeline = this.ioredisService.pipeline();
    //     keys.forEach((key) => {
    //       pipeline.del(key);
    //     });
    //     pipeline.exec();
    //   }
    // });
    return true;
  }

  // 패키지 검사 수정
  async updatePackageClass({
    id,
    type,
    name,
    requiredChoiceCount,
    lists,
  }: UpdatePackageClassArgs) {
    let listsSet = lists;

    if (listsSet && listsSet.length > 0) {
      // 유효성 검사
      listsSet = lists.reduce((a, c) => {
        if (
          a.findIndex(
            ({ checkupSmallTypeId }) =>
              checkupSmallTypeId === c.checkupSmallTypeId,
          ) === -1
        ) {
          a.push(c);
        }

        return a;
      }, []) as CreatePackageClassInput[];

      try {
        await this.prisma.$transaction(
          listsSet.map((v) => {
            return this.prisma.checkupSmallType.findFirstOrThrow({
              where: { id: v.checkupSmallTypeId, isDelete: false },
            });
          }),
        );
      } catch (e) {
        throw new NotFoundException({
          message: '존재하지 않는 세부 항목 입니다.',
        });
      }
    }

    let selected;

    switch (type) {
      case PackageCheckupType.BASE:
        selected = await this.prisma.packageBase.findUnique({
          where: { id },
          include: {
            packageToCheckupSmallTypes: {
              where: { isDelete: false },
              include: { counsels: true },
            },
            package: true,
          },
        });

        if (listsSet && listsSet.length < 1) {
          throw new BadRequestException({
            message: '기본 검사는 최소 1개 이상 있어야 합니다.',
          });
        }

        break;
      case PackageCheckupType.CHOICE:
        if (!requiredChoiceCount) {
          throw new BadRequestException({
            message: '필수 선택 개수를 입력해야 합니다.',
          });
        }

        if (listsSet && listsSet.length < 1) {
          throw new BadRequestException({
            message: '선택 검사는 최소 1개 이상 있어야 합니다.',
          });
        }

        selected = await this.prisma.packageChoice.findUnique({
          where: { id },
          include: {
            packageToCheckupSmallTypes: {
              where: { isDelete: false },
              include: { counsels: true },
            },

            package: true,
          },
        });

        break;
      case PackageCheckupType.ADD:
        if (lists && lists.length > 0) {
          if (listsSet.findIndex((v) => !v.price) > -1) {
            throw new BadRequestException({
              message: '세부 항목의 가격을 입력해야 합니다.',
            });
          }
        }

        selected = await this.prisma.packageAdd.findUnique({
          where: { id },
          include: {
            packageToCheckupSmallTypes: {
              where: { isDelete: false },
              include: { counsels: true },
            },
            package: true,
          },
        });

        break;
      default:
        throw new BadRequestException({
          message: '올바른 패키지 검사 종류가 아닙니다.',
        });
    }

    if (!selected) {
      throw new NotFoundException({ message: '존재하지 않는 검사 입니다.' });
    }

    const data = {};

    const transactionArr = [];

    if (name) {
      data['name'] = name;
    }

    switch (type) {
      case PackageCheckupType.BASE:
        if (listsSet && listsSet.length > 0) {
          const originBases: (PackageToCheckupSmallType & {
            checkupSmallTypeId: number;
          })[] = selected.packageToCheckupSmallTypes;

          const [deletedBases, updatedBases] = await Promise.all([
            originBases.filter(
              (origin) =>
                listsSet.findIndex(
                  (update) =>
                    update.checkupSmallTypeId === origin.checkupSmallTypeId,
                ) < 0,
            ),
            listsSet.filter(
              (update) =>
                originBases.findIndex(
                  (origin) =>
                    origin.checkupSmallTypeId === update.checkupSmallTypeId,
                ) < 0,
            ),
          ]);

          transactionArr.push(
            // 연결된 상담 내역 없으면 세부 항목 삭제
            ...deletedBases
              .filter((item) => !item.counsels || item.counsels.length < 1)
              .map((deleted) => {
                return this.prisma.packageToCheckupSmallType.delete({
                  where: { id: deleted.id },
                });
              }), // 연결된 상담 내역 있으면 세부 항목 isDelete true
            ...deletedBases
              .filter((item) => item.counsels && item.counsels.length > 0)
              .map((disconnected) => {
                return this.prisma.packageToCheckupSmallType.update({
                  where: { id: disconnected.id },
                  data: { isDelete: true },
                });
              }),
            ...updatedBases.map((updated) => {
              return this.prisma.packageToCheckupSmallType.create({
                data: {
                  type: PackageCheckupType.BASE,
                  packageBaseId: id,
                  checkupSmallTypeId: updated.checkupSmallTypeId,
                },
              });
            }),
          );
        }

        transactionArr.push(
          this.prisma.packageBase.update({ where: { id }, data }),
        );

        break;
      case PackageCheckupType.CHOICE:
        data['requiredChoiceCount'] = requiredChoiceCount;

        if (listsSet && listsSet.length > 0) {
          const originChoices: (PackageToCheckupSmallType & {
            checkupSmallTypeId: number;
          })[] = selected.packageToCheckupSmallTypes;

          const [deletedChoices, updatedChoices] = await Promise.all([
            originChoices.filter(
              (origin) =>
                listsSet.findIndex(
                  (update) =>
                    update.checkupSmallTypeId === origin.checkupSmallTypeId,
                ) < 0,
            ),
            listsSet.filter(
              (update) =>
                originChoices.findIndex(
                  (origin) =>
                    origin.checkupSmallTypeId === update.checkupSmallTypeId,
                ) < 0,
            ),
          ]);

          transactionArr.push(
            // 연결된 상담 내역 없으면 세부 항목 삭제
            ...deletedChoices
              .filter((item) => {
                return !item.counsels || item.counsels.length < 1;
              })
              .map((deleted) => {
                return this.prisma.packageToCheckupSmallType.delete({
                  where: { id: deleted.id },
                });
              }), // 연결된 상담 내역 있으면 세부 항목 isDelete true
            ...deletedChoices
              .filter((item) => item.counsels && item.counsels.length > 0)
              .map((disconnected) => {
                return this.prisma.packageToCheckupSmallType.update({
                  where: { id: disconnected.id },
                  data: { isDelete: true },
                });
              }),
            ...updatedChoices.map((updated) => {
              return this.prisma.packageToCheckupSmallType.create({
                data: {
                  type: PackageCheckupType.CHOICE,
                  packageChoiceId: id,
                  checkupSmallTypeId: updated.checkupSmallTypeId,
                },
              });
            }),
          );
        }

        transactionArr.push(
          this.prisma.packageChoice.update({ where: { id }, data }),
          this.prisma.package.update({
            where: { id: selected.package.id },
            data: {
              requiredChoiceCount:
                selected.package.requiredChoiceCount -
                selected.requiredChoiceCount +
                requiredChoiceCount,
            },
          }),
        );

        break;
      case PackageCheckupType.ADD:
        if (listsSet && listsSet.length > 0) {
          const originAdds: (PackageToCheckupSmallType & {
            checkupSmallTypeId: number;
          })[] = selected.packageToCheckupSmallTypes;

          const [deletedAdds, updatedAdds, createdAdds] = await Promise.all([
            originAdds.filter(
              (origin) =>
                listsSet.findIndex(
                  (update) =>
                    update.checkupSmallTypeId === origin.checkupSmallTypeId,
                ) < 0,
            ),
            listsSet
              .map((update) => {
                const found = originAdds.find(
                  (origin) =>
                    origin.checkupSmallTypeId === update.checkupSmallTypeId,
                );

                if (found) {
                  return { ...update, id: found.id };
                }
              })
              .filter((v) => v != null),
            listsSet.filter(
              (update) =>
                originAdds.findIndex(
                  (origin) =>
                    origin.checkupSmallTypeId === update.checkupSmallTypeId,
                ) < 0,
            ),
          ]);

          transactionArr.push(
            // 연결된 상담 내역 없으면 세부 항목 삭제
            ...deletedAdds
              .filter((item) => !item.counsels || item.counsels.length < 1)
              .map((deleted) => {
                return this.prisma.packageToCheckupSmallType.delete({
                  where: { id: deleted.id },
                });
              }), // 연결된 상담 내역 있으면 세부 항목 isDelete true
            ...deletedAdds
              .filter((item) => item.counsels && item.counsels.length > 0)
              .map((disconnected) => {
                return this.prisma.packageToCheckupSmallType.update({
                  where: { id: disconnected.id },
                  data: { isDelete: true },
                });
              }),
            ...updatedAdds.map((updated) => {
              return this.prisma.packageToCheckupSmallType.update({
                where: { id: updated.id },
                data: { price: updated.price, isSales: updated.isSales },
              });
            }),
            ...createdAdds.map((created) => {
              return this.prisma.packageToCheckupSmallType.create({
                data: {
                  type: PackageCheckupType.ADD,
                  price: created.price,
                  packageAddId: id,
                  checkupSmallTypeId: created.checkupSmallTypeId,
                  isSales: created.isSales,
                },
              });
            }),
          );
        }

        transactionArr.push(
          this.prisma.packageAdd.update({ where: { id }, data }),
        );

        break;
      default:
        throw new BadRequestException({
          message: '올바른 패키지 검사 종류가 아닙니다.',
        });
    }

    await this.prisma.$transaction([...transactionArr]);

    const selectedPackage = await this.prisma.package.findUnique({
      where: { id: selected.package.id },
      include: {
        packageBases: {
          where: { isDelete: false },
          include: {
            packageToCheckupSmallTypes: { where: { isDelete: false } },
          },
        },
        packageChoices: {
          where: { isDelete: false },
          include: {
            packageToCheckupSmallTypes: { where: { isDelete: false } },
          },
        },
      },
    });

    const obj = {};

    if (type === PackageCheckupType.BASE) {
      obj['packageBaseCount'] = selectedPackage.packageBases.reduce(
        (a, c) => (a += c.packageToCheckupSmallTypes.length),
        0,
      );
    } else if (type === PackageCheckupType.CHOICE) {
      obj['requiredChoiceCount'] = selectedPackage.requiredChoiceCount;
    }

    if (type !== PackageCheckupType.ADD) {
      await this.ioredisService.hset(`PACKAGE=${selectedPackage.id}`, obj);
    }

    await Promise.all([
      this.createRedisPackage(selectedPackage.id),
      this.prisma.package.update({
        where: {
          id: selectedPackage.id,
        },
        data: {
          updatedAt: new Date(),
        },
      }),
    ]);

    // const stream = this.ioredisService.stream(
    //   undefined,
    //   undefined,
    //   `PackageResolver-seePackageDetailBy*-{"id":${selectedPackage.id}}`,
    // );
    // stream.on('data', (keys) => {
    //   if (keys.length) {
    //     const pipeline = this.ioredisService.pipeline();
    //     keys.forEach((key) => {
    //       pipeline.del(key);
    //     });
    //     pipeline.exec();
    //   }
    // });
    return true;
  }

  // 패키지 검사 삭제
  async deletePackageClass({ id, type }: DeletePackageClassArgs) {
    let deleted;

    try {
      switch (type) {
        case PackageCheckupType.BASE:
          deleted = await this.prisma.packageBase.findUniqueOrThrow({
            where: { id },
            include: {
              packageToCheckupSmallTypes: { where: { isDelete: false } },
              package: true,
            },
          });

          break;

        case PackageCheckupType.CHOICE:
          deleted = await this.prisma.packageChoice.findUniqueOrThrow({
            where: { id },
            include: {
              packageToCheckupSmallTypes: { where: { isDelete: false } },
              package: true,
            },
          });

          break;
        case PackageCheckupType.ADD:
          deleted = await this.prisma.packageAdd.findUniqueOrThrow({
            where: { id },
            include: {
              packageToCheckupSmallTypes: { where: { isDelete: false } },
              package: true,
            },
          });

          break;
        default:
          throw new BadRequestException({
            message: '올바르지 않은 검사 종류 입니다.',
          });
      }
    } catch (e) {
      throw new NotFoundException({ message: '존재하지 않는 검사 입니다.' });
    }

    if (deleted.isDelete) {
      throw new BadRequestException({ message: '이미 삭제된 검사 입니다.' });
    }

    switch (type) {
      case PackageCheckupType.BASE:
        await this.prisma.packageBase.update({
          where: { id },
          data: { isDelete: true },
        });

        break;

      case PackageCheckupType.CHOICE:
        await this.prisma.$transaction([
          this.prisma.packageChoice.update({
            where: { id },
            data: { isDelete: true },
          }),
          this.prisma.package.update({
            where: { id: deleted.package.id },
            data: {
              requiredChoiceCount:
                deleted.package.requiredChoiceCount -
                deleted.requiredChoiceCount,
            },
          }),
        ]);

        break;
      case PackageCheckupType.ADD:
        await this.prisma.packageAdd.update({
          where: { id },
          data: { isDelete: true },
        });

        break;
      default:
        throw new BadRequestException({
          message: '올바른 검사 종류가 아닙니다.',
        });
    }

    const selectedPackage = await this.prisma.package.findUnique({
      where: { id: deleted.package.id },
      include: {
        packageBases: {
          where: { isDelete: false },
          include: {
            packageToCheckupSmallTypes: { where: { isDelete: false } },
          },
        },
        packageChoices: {
          where: { isDelete: false },
          include: {
            packageToCheckupSmallTypes: { where: { isDelete: false } },
          },
        },
      },
    });

    const obj = {};

    if (type === PackageCheckupType.BASE) {
      obj['packageBaseCount'] = selectedPackage.packageBases.reduce(
        (a, c) => (a += c.packageToCheckupSmallTypes.length),

        0,
      );
    } else if (type === PackageCheckupType.CHOICE) {
      obj['requiredChoiceCount'] = selectedPackage.packageChoices.reduce(
        (a, c) => (a += c.requiredChoiceCount),
        0,
      );
    }
    if (type !== PackageCheckupType.ADD) {
      await this.ioredisService.hset(`PACKAGE=${selectedPackage.id}`, obj);
    }
    await this.createRedisPackage(selectedPackage.id);
    await this.prisma.package.update({
      data: {
        updatedAt: new Date(),
      },
      where: {
        id: selectedPackage.id,
      },
    });

    // const stream = this.ioredisService.stream(
    //   undefined,
    //   undefined,
    //   `PackageResolver-seePackageDetailBy*-{"id":${selectedPackage.id}}`,
    // );
    // stream.on('data', (keys) => {
    //   if (keys.length) {
    //     const pipeline = this.ioredisService.pipeline();
    //     keys.forEach((key) => {
    //       pipeline.del(key);
    //     });
    //     pipeline.exec();
    //   }
    // });
    return true;
  }

  // 패키지 코드 생성
  private createPackageCode(id: number) {
    return (
      'P' +
      `${new Date().getFullYear()}` +
      '0'.repeat(4 - `${id}`.length) +
      `${id}`
    );
  }

  // geo redis 패키지 name
  private createGeoRedisPackageName(
    price: string,
    id: number,
    gender?: string,
  ) {
    return (
      'PRICE=' +
      '0'.repeat(12 - `${price}`.length) +
      price +
      'GENDER=' +
      `${!gender ? 0 : gender === 'MALE' ? 1 : 2}` +
      'PACKAGE=' +
      `${id}`
    );
  }

  // 패키지 비교
  async seeComparePackage({
    searchWord,
    latitude,
    longitude,
  }: SeeComparePackageArgs) {
    const mainKey = 'package';
    const redisPackageKeys = await this.ioredisService.georadius(
      mainKey,
      latitude,
      longitude,
      640,
    );
    // 타입 지정
    const base = redisPackageKeys as string[][];

    const redisPackages = await Promise.all(
      base.map(async (id) => {
        const packageId = id[0].slice(id[0].indexOf('PACKAGE='));
        const value = await this.ioredisService.hgetall(packageId);

        const packageValue = value as unknown as RedisPackage;

        return { ...packageValue, distance: roundNumber10(+id[1]) };
      }),
    );

    const condition = (v: RedisPackage) => {
      // default: 전체 이용 패키지
      let result = true;
      // 병원명 검색어
      if (searchWord) {
        result =
          result &&
          v.hospitalName
            .toLocaleLowerCase()
            .includes(searchWord.toLocaleLowerCase());
      }

      return result;
    };

    const filtereds = redisPackages.filter(condition);

    const comparePackages = await Promise.all(
      filtereds.map(async (v) => {
        const packages = await this.prisma.package.findFirst({
          where: { id: +v.id, isVisible: true, isDelete: false },
          include: {
            packageBases: {
              where: { isDelete: false },
              include: {
                packageToCheckupSmallTypes: {
                  include: {
                    checkupSmallType: { include: { checkupMediumType: true } },
                  },
                  where: { isDelete: false },
                },
              },
            },
            packageChoices: {
              where: { isDelete: false },
              include: {
                packageToCheckupSmallTypes: {
                  include: {
                    checkupSmallType: { include: { checkupMediumType: true } },
                  },
                },
              },
            },
          },
        });

        return {
          ...packages,
          distance: v.distance,
          hospitalName: v.hospitalName,
        };
      }),
    );
    return comparePackages;
  }

  async createRedisPackage(id: number) {
    const checkupList = checkup;

    const insertedPackage = await this.prisma.package.findUnique({
      where: { id },
      include: {
        packageBases: {
          include: {
            packageToCheckupSmallTypes: {
              include: { checkupSmallType: true },
              where: { isDelete: false },
            },
          },
          where: { isDelete: false },
        },
        packageAdds: {
          include: {
            packageToCheckupSmallTypes: {
              include: { checkupSmallType: true },
              where: { isDelete: false },
            },
          },
          where: { isDelete: false },
        },
        packageChoices: {
          include: {
            packageToCheckupSmallTypes: {
              include: { checkupSmallType: true },
              where: { isDelete: false },
            },
          },
          where: { isDelete: false },
        },
      },
    });

    const checkupTypes = [];

    const [bases, choice, add] = await Promise.all([
      insertedPackage.packageBases
        .map((v) => v.packageToCheckupSmallTypes)
        .flat(),
      insertedPackage.packageChoices
        .map((v) => v.packageToCheckupSmallTypes)
        .flat(),
      insertedPackage.packageAdds
        .map((v) => v.packageToCheckupSmallTypes)
        .flat(),
    ]);

    await Promise.all([
      bases.map((v2) => {
        checkupList.map((key) => {
          if (
            v2.checkupSmallType.name.includes(key) &&
            !checkupTypes.includes(key)
          ) {
            checkupTypes.push(key);
          }
        });
      }),
      choice.map((v2) => {
        checkupList.map((key) => {
          if (
            v2.checkupSmallType.name.includes(key) &&
            !checkupTypes.includes(key)
          ) {
            checkupTypes.push(key);
          }
        });
      }),
      add.map((v2) => {
        checkupList.map((key) => {
          if (
            v2.checkupSmallType.name.includes(key) &&
            !checkupTypes.includes(key)
          ) {
            checkupTypes.push(key);
          }
        });
      }),
    ]);

    await this.ioredisService.hset(`PACKAGE=${id}`, {
      checkupTypes: JSON.stringify(checkupTypes),
    });
  }
}
