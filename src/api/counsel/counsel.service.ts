import {
  BadRequestException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import {
  Prisma,
  PackageCheckupType as PackageCheckupTypeClient,
  PaymentStatus,
  PrismaClient,
} from '@prisma/client';
import {
  CheckupMediumType,
  CheckupSmallType,
  CounselSearchDateType,
  CounselStatusType,
  CounselType,
  Gender,
  PackageCheckupType,
  PackagePaymentType,
  PackageType,
  RedisPackage,
  Role,
} from 'src/models';
import { PrismaService } from 'src/services';
import {
  CancelCounselByUserArgs,
  CreateCounseByPlatformAdminlArgs,
  CreateSelectCounselArgs,
  CreateSimpleCounselArgs,
  DeleteCounselByAdminArgs,
  ResendAlarmTalkArgs,
  SeeCounselDetailArgs,
  SeeCounselDetailByUserArgs,
  seeCounselPackageByUserArgs,
  SeeCounselsArgs,
  SeeCounselsByUserArgs,
  SeeCurrentPackagesArgs,
  ToggleCounselIsNationalArgs,
  UpdateCounselAddressByAdminArgs,
  UpdateCounselCheckupCompleteArgs,
  UpdateCounselDesiredDateByPlatformAdminArgs,
  UpdateCounselFixedReservationDateArgs,
  UpdateCounselPackageByAdminArgs,
  UpdateCounselPaymentTypeArgs,
} from './dto/args';
import {
  ListOnCreateSelectCounselInput,
  ListOnUpdateCounselPackageByAdminInput,
  PackageOnUpdateCounselPackageByAdminInput,
} from './dto/input';
import * as moment from 'moment';
import {
  createMerchantUid,
  customFlat,
  isEmpty,
  roundNumber10,
} from 'src/utils';
import {
  TransferHospitalBizmsgService,
  CreateSelectCounselBizmsgService,
  CreateSimpleCounselBizmsgService,
} from '../bizmsg/services';
import { IoredisService } from '../ioredis/ioredis.service';
import { PaymentService } from '../payment/payment.service';
import { IamportService } from '../iamport/iamport.service';

@Injectable()
export class CounselService {
  private readonly prisma: PrismaClient;
  constructor(
    private readonly prismaService: PrismaService,
    private readonly transferHospitalBizmsgService: TransferHospitalBizmsgService,
    private readonly createSelectCounsellBizmsgService: CreateSelectCounselBizmsgService,
    private readonly createSimpleCounsellBizmsgService: CreateSimpleCounselBizmsgService,
    private readonly ioredisService: IoredisService,
    private readonly paymentService: PaymentService,
    private readonly iamportService: IamportService,
  ) {
    this.prisma = this.prismaService.getInstance();
  }

  private momentFunc(date: Date) {
    const getDay = date.getDay();

    const result = moment(date).format('YYYY-MM-DD');

    switch (getDay) {
      case 0:
        return `${result}(일)`;
      case 1:
        return `${result}(월)`;
      case 2:
        return `${result}(화)`;
      case 3:
        return `${result}(수)`;
      case 4:
        return `${result}(목)`;
      case 5:
        return `${result}(금)`;
      case 6:
        return `${result}(토)`;
    }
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

  private equalConditionFunc(
    item: any,
    type: PackageCheckupType | PackageCheckupTypeClient,
  ) {
    switch (type) {
      case PackageCheckupType.BASE:
        return {
          id: item.packageBase.id,
          name: item.packageBase.name,
          isDelete: item.isDelete,
        };
      case PackageCheckupType.CHOICE:
        return {
          id: item.packageChoice.id,
          name: item.packageChoice.name,
          isDelete: item.isDelete,
        };
      case PackageCheckupType.ADD:
        return {
          id: item.packageAdd.id,
          name: item.packageAdd.name,
          isDelete: item.isDelete,
        };
      default:
        throw new BadRequestException({
          message: '존재하지 않는 패키지 검사 종류 입니다.',
        });
    }
  }

  private reduceCounselPackageFunc(
    arr: any[],
    type: PackageCheckupType | PackageCheckupTypeClient,
  ): {
    id: number;
    name: string;
    isDelete: boolean;
    lists: (CheckupMediumType & {
      checkupSmallTypes: CheckupSmallType[];
    })[];
  }[] {
    if (!arr || arr.length < 1) {
      return [];
    }

    const result = arr.reduce((a, c) => {
      const equalCondition = this.equalConditionFunc(c, type);

      const equal = a.find(({ id }) => id === equalCondition.id);

      const value = { ...c.checkupSmallType };

      if (c.price) {
        value['price'] = c.price;
      }

      if (!equal) {
        a.push({
          id: equalCondition.id,
          name: equalCondition.name,
          isDelete: equalCondition.isDelete,
          lists: [
            {
              ...c.checkupSmallType.checkupMediumType,
              checkupSmallTypes: [value],
            },
          ],
        });
      } else {
        const condition = equal.lists.findIndex(
          ({ id }) => id === c.checkupSmallType.checkupMediumType.id,
        );

        if (condition < 0) {
          equal.lists.push({
            ...c.checkupSmallType.checkupMediumType,
            checkupSmallTypes: [value],
          });
        } else {
          equal.lists[condition].checkupSmallTypes.push(value);
        }
      }
      return a;
    }, []);

    return result;
  }

  // 상담 대기 개수 조회 (관리자)
  async seeCountWaitCounsel() {
    const count = await this.prisma.counsel.count({
      where: {
        latestCounselStatusType: CounselStatusType.WAIT,
        OR: [{ user: { isDelete: false } }, { reserver: { isDelete: false } }],
        isDelete: false,
      },
    });

    return count;
  }

  // 상담 병원 전달 완료 개수 조회 (관리자)
  async seeCountTransferCompleteCounsel(hospitalId: string) {
    const count = await this.prisma.counsel.count({
      where: {
        package: { hospitalId },
        latestCounselStatusType: CounselStatusType.TRANSFER_COMPLETE,
        OR: [{ user: { isDelete: false } }, { reserver: { isDelete: false } }],
        isDelete: false,
      },
    });

    return count;
  }

  // 상담 목록 조회 (회원)
  async seeCounselsByUser(
    { take, skip, gte, lte }: SeeCounselsByUserArgs,
    userId: string,
  ) {
    const where: Prisma.CounselWhereInput = {
      OR: [{ userId }, { reserver: { isDelete: false, userId } }],
      createdAt: { gte, lte },
      isDelete: false,
    };

    const [baseCounsels, totalCount] = await Promise.all([
      this.prisma.counsel.findMany({
        where,
        take,
        skip,
        include: {
          reserver: true,
          user: { include: { personalInfo: true } },
          package: { include: { hospital: true } },
          packageToCheckupSmallTypes: {
            include: {
              packageAdd: true,
              packageBase: true,
              packageChoice: true,
              checkupSmallType: { include: { checkupMediumType: true } },
            },
            orderBy: [
              { checkupSmallType: { checkupMediumType: { name: 'asc' } } },
              { checkupSmallType: { name: 'asc' } },
            ],
          },
        },
        orderBy: { id: 'desc' },
      }),
      this.prisma.counsel.count({ where }),
    ]);
    const counsels = [];
    const promises = [];

    for (const counsel of baseCounsels) {
      const [packageBases, packageChoices, packageAdds] = await Promise.all([
        counsel.packageToCheckupSmallTypes.filter((v) => v.packageBaseId),
        counsel.packageToCheckupSmallTypes.filter((v) => v.packageChoiceId),
        counsel.packageToCheckupSmallTypes.filter((v) => v.packageAddId),
      ]);

      promises.push(
        Promise.all([
          this.reduceCounselPackageFunc(packageBases, PackageCheckupType.BASE),
          this.reduceCounselPackageFunc(
            packageChoices,
            PackageCheckupType.CHOICE,
          ),
          this.reduceCounselPackageFunc(packageAdds, PackageCheckupType.ADD),
        ]).then(([bases, choices, adds]) => {
          counsels.push({ ...counsel, bases, choices, adds });
        }),
      );
    }

    await Promise.all(promises);

    return {
      counsels,
      totalCount,
    };
  }

  // 상담 목록 조회 (관리자)
  async seeCounsels(
    {
      take,
      skip,
      searchWord,
      email,
      latestCounselStatusType,
      counselSearchDateType,
      endedAt,
      startedAt,
      isExact,
    }: SeeCounselsArgs,
    id: string,
    role: Role,
  ) {
    // 탈퇴하지 않은 회원 상담 조회
    const where: Prisma.CounselWhereInput = {
      isDelete: false,
    };

    if (email) {
      where.user = { email: { equals: email } };
    } else {
      if (searchWord) {
        if (isExact) {
          where.OR = [
            {
              package: {
                OR: [
                  { name: { startsWith: searchWord } },
                  { hospital: { name: { startsWith: searchWord } } },
                ],
              },
            },
            {
              user: {
                personalInfo: {
                  OR: [
                    {
                      name: { startsWith: searchWord },
                    },
                    {
                      phone: { startsWith: searchWord },
                    },
                  ],
                },
              },
            },
            {
              reserver: {
                OR: [
                  {
                    name: { startsWith: searchWord },
                  },
                  {
                    phone: { startsWith: searchWord },
                  },
                ],
              },
            },
          ];
        } else {
          where.OR = [
            {
              package: {
                OR: [
                  { name: { contains: searchWord } },
                  { hospital: { name: { contains: searchWord } } },
                ],
              },
            },
            {
              user: {
                personalInfo: {
                  OR: [
                    {
                      name: { contains: searchWord },
                    },
                    {
                      phone: { contains: searchWord },
                    },
                  ],
                },
              },
            },
            {
              reserver: {
                OR: [
                  {
                    name: { contains: searchWord },
                  },
                  {
                    phone: { contains: searchWord },
                  },
                ],
              },
            },
          ];
        }
      }
      if (latestCounselStatusType) {
        where.latestCounselStatusType = latestCounselStatusType;
      }

      if (startedAt) {
        switch (counselSearchDateType) {
          case CounselSearchDateType.DESIRE_DATE:
            where.desiredDate1 = { gte: startedAt };
            where.desiredDate2 = { gte: startedAt };
            break;
          case CounselSearchDateType.FIXED_RESERVATION_DATE:
            where.fixedReservationDate = { gte: startedAt };
            break;
          case CounselSearchDateType.CREATED_AT:
            where.createdAt = { gte: startedAt };
            break;
          default:
            throw new BadRequestException({
              message: '검색하려는 날짜 종류를 입력하세요.',
            });
        }
      }

      if (endedAt) {
        switch (counselSearchDateType) {
          case CounselSearchDateType.DESIRE_DATE:
            where.desiredDate1 = { lte: endedAt };
            where.desiredDate2 = { lte: endedAt };
            break;
          case CounselSearchDateType.FIXED_RESERVATION_DATE:
            where.fixedReservationDate = { lte: endedAt };
            break;
          case CounselSearchDateType.CREATED_AT:
            where.createdAt = { lte: endedAt };
            break;
          default:
            throw new BadRequestException({
              message: '검색하려는 날짜 종류를 입력하세요.',
            });
        }
      }
    }

    if (startedAt && endedAt) {
      switch (counselSearchDateType) {
        case CounselSearchDateType.DESIRE_DATE:
          where.desiredDate1 = { gte: startedAt, lte: endedAt };
          where.desiredDate2 = { gte: startedAt, lte: endedAt };
          break;
        case CounselSearchDateType.FIXED_RESERVATION_DATE:
          where.fixedReservationDate = { gte: startedAt, lte: endedAt };
          break;
        case CounselSearchDateType.CREATED_AT:
          where.createdAt = { gte: startedAt, lte: endedAt };
          break;
        default:
          throw new BadRequestException({
            message: '검색하려는 날짜 종류를 입력하세요.',
          });
      }
    }

    if (role === Role.PLATFORM_ADMIN) {
      const [counsels, totalCount] = await this.prisma.$transaction([
        this.prisma.counsel.findMany({
          where,
          include: {
            user: { include: { personalInfo: true } },
            package: { include: { hospital: true } },
            counselStatus: {
              take: 1,
              include: { platformAdmin: true, hospitalAdmin: true },
              orderBy: { id: 'desc' },
            },
            reserver: true,
            platformAdmin: true,
          },
          take,
          skip,
          orderBy: { id: 'desc' },
        }),
        this.prisma.counsel.count({ where }),
      ]);

      return { counsels, totalCount };
    } else if (role === Role.HOSPITAL_ADMIN) {
      const hospitalAdmin = await this.prisma.hospitalAdmin.findUnique({
        where: { id },
        select: { hospitalId: true },
      });

      where.package = { hospitalId: hospitalAdmin.hospitalId };

      const bases = await this.prisma.counsel.findMany({
        where,
        include: {
          user: { include: { personalInfo: true } },
          package: { include: { hospital: true } },
          counselStatus: {
            take: 1,
            include: { platformAdmin: true, hospitalAdmin: true },
            orderBy: { id: 'desc' },
          },
          reserver: true,
        },
        orderBy: { id: 'desc' },
      });

      const filtereds = bases.filter(
        (counsel) =>
          counsel.latestCounselStatusType ===
            CounselStatusType.TRANSFER_COMPLETE ||
          counsel.latestCounselStatusType ===
            CounselStatusType.FIX_RESERVATION ||
          counsel.latestCounselStatusType ===
            CounselStatusType.CANCEL_RESERVATION ||
          counsel.latestCounselStatusType ===
            CounselStatusType.CHECKUP_COMPLETE ||
          counsel.latestCounselStatusType ===
            CounselStatusType.HOSPITAL_ONGOING ||
          counsel.latestCounselStatusType === CounselStatusType.HOSPITAL_STAY,
      );

      return {
        counsels: filtereds.slice(skip, skip + take),
        totalCount: filtereds.length,
      };
    } else if (role === Role.ENTERPRISE_ADMIN) {
      const enterpriseAdmin = await this.prisma.enterpriseAdmin.findUnique({
        where: { id },
        select: { enterpriseId: true },
      });

      // 기업 회원 조건 추가
      where.user = {
        personalInfo: {
          enterpriseId: enterpriseAdmin.enterpriseId,
        },
      };

      where.package = {
        enterprises: { some: { id: enterpriseAdmin.enterpriseId } },
      };
    } else {
      throw new UnauthorizedException({ message: '권한이 없습니다.' });
    }

    const bases = await this.prisma.counsel.findMany({
      where,
      include: {
        user: { include: { personalInfo: true } },
        package: { include: { hospital: true } },
        counselStatus: {
          take: 1,
          include: { platformAdmin: true, hospitalAdmin: true },
          orderBy: { id: 'desc' },
        },
      },
      orderBy: { id: 'desc' },
    });

    // 병원 전달 이상의 현황
    const filtereds = bases.filter(
      (counsel) =>
        counsel.latestCounselStatusType ===
          CounselStatusType.TRANSFER_COMPLETE ||
        counsel.latestCounselStatusType === CounselStatusType.FIX_RESERVATION ||
        counsel.latestCounselStatusType ===
          CounselStatusType.CANCEL_RESERVATION ||
        counsel.latestCounselStatusType === CounselStatusType.CHECKUP_COMPLETE,
    );

    return {
      counsels: filtereds.slice(skip, skip + take),
      totalCount: filtereds.length,
    };
  }

  // 상담 상세 내역 조회 (회원)
  async seeCounselDetailByUser(
    { id }: SeeCounselDetailByUserArgs,
    userId: string,
  ) {
    const counsel = await this.prisma.counsel.findUnique({
      where: { id },
      include: {
        user: { include: { personalInfo: true } },
        package: { include: { hospital: true } },
        reserver: { include: { user: true } },
      },
    });

    if (!counsel) {
      throw new NotFoundException({ message: '존재하지 않는 상담 입니다.' });
    }

    if (counsel.userId !== userId && counsel.reserver.userId !== userId) {
      throw new BadRequestException({
        message: '본인의 상담 내역만 조회할 수 있습니다.',
      });
    }

    const payment = await this.prisma.payment.findFirst({
      where: { counselId: id },
    });

    return { ...counsel, payment };
  }

  // 상담 상세 내역 조회 (관리자)
  async seeCounselDetail(
    { id }: SeeCounselDetailArgs,
    adminId: string,
    role: Role,
  ) {
    const counsel = await this.prisma.counsel.findUnique({
      where: { id },
      include: {
        user: { include: { personalInfo: true } },
        reserver: { include: { user: { include: { personalInfo: true } } } },
        platformAdmin: true,
        // CMS에서 패키지의 선택/추가 검사 정보를 바탕으로 수정할 후보들을 구성하기 때문에 include
        package: {
          include: {
            enterprises: true,
            hospital: { include: { hospitalSchedules: true } },
            packageChoices: {
              include: {
                packageToCheckupSmallTypes: {
                  include: {
                    checkupSmallType: { include: { checkupMediumType: true } },
                  },
                },
              },
            },
            packageAdds: {
              include: {
                packageToCheckupSmallTypes: {
                  include: {
                    checkupSmallType: { include: { checkupMediumType: true } },
                  },
                },
              },
            },
          },
        },
        packageToCheckupSmallTypes: {
          include: {
            packageBase: true,
            packageChoice: true,
            packageAdd: true,
            checkupSmallType: {
              include: {
                checkupMediumType: { include: { checkupLargeType: true } },
              },
            },
          },
          orderBy: [
            { packageChoice: { name: 'asc' } },
            { checkupSmallType: { checkupMediumType: { name: 'asc' } } },
            { checkupSmallType: { name: 'asc' } },
          ],
        },
        counselStatus: {
          include: { platformAdmin: true, hospitalAdmin: true },
          orderBy: { id: 'desc' },
        },
        event: {
          include: {
            packages: {
              include: { hospital: true },
              where: { isDelete: false },
            },
          },
        },
      },
    });

    if (!counsel) {
      throw new NotFoundException({ message: '존재하지 않는 상담 입니다.' });
    }

    if (role === Role.HOSPITAL_ADMIN) {
      const hospitalAdmin = await this.prisma.hospitalAdmin.findUnique({
        where: { id: adminId },
        select: { hospitalId: true },
      });

      if (counsel.package.hospitalId !== hospitalAdmin.hospitalId) {
        throw new BadRequestException({
          message: '본 병원의 상담 내역만 조회할 수 있습니다.',
        });
      }
    } else if (role === Role.ENTERPRISE_ADMIN) {
      const enterpriseAdmin = await this.prisma.enterpriseAdmin.findUnique({
        where: { id: adminId },
        select: { enterpriseId: true },
      });

      if (
        counsel.user.personalInfo.enterpriseId !== enterpriseAdmin.enterpriseId
      ) {
        throw new BadRequestException({
          message: '본 기업 회원의 상담 내역만 조회할 수 있습니다.',
        });
      }
    } else if (role === Role.USER) {
      throw new UnauthorizedException({ message: '권한이 없습니다.' });
    }

    const [bases, choices, adds] = await Promise.all([
      counsel.packageToCheckupSmallTypes.filter((v) => v.packageBaseId),
      counsel.packageToCheckupSmallTypes.filter((v) => v.packageChoiceId),
      counsel.packageToCheckupSmallTypes.filter((v) => v.packageAddId),
    ]);

    const [packageBases, packageChoices, packageAdds] = await Promise.all([
      this.reduceCounselPackageFunc(bases, PackageCheckupType.BASE),
      this.reduceCounselPackageFunc(choices, PackageCheckupType.CHOICE),
      this.reduceCounselPackageFunc(adds, PackageCheckupType.ADD),
    ]);

    return { ...counsel, packageBases, packageChoices, packageAdds };
  }

  // 선택 상담 신청
  async createSelectCounsel(
    {
      packageId,
      packageChoices,
      packageAdds,
      desiredDate1,
      desiredDate2,
      zip,
      address,
      addressDetail,
      inquiry,
      isNational,
      reserverId,
      merchantUid,
      impUid,
    }: CreateSelectCounselArgs,
    userId: string,
  ) {
    if (desiredDate1 === desiredDate2) {
      throw new BadRequestException({
        message: '검진 희망 일자는 서로 다른 날 이어야 합니다.',
      });
    }

    const now = new Date(moment().format('YYYY-MM-DD 00:00:00'));
    let name = '';
    let phone = '';

    if (desiredDate1 < now || desiredDate2 < now) {
      throw new BadRequestException({
        message: '지난 날짜는 선택할 수 없습니다.',
      });
    }

    const selectedPackage = await this.prisma.package
      .findFirstOrThrow({
        where: { id: packageId, isDelete: false },
        include: {
          hospital: { select: { fee: true, name: true } },
          packageBases: {
            where: { isDelete: false },
            include: {
              packageToCheckupSmallTypes: { where: { isDelete: false } },
            },
          },
          packageChoices: {
            where: { isDelete: false },
            include: {
              packageToCheckupSmallTypes: {
                where: { isDelete: false },
                orderBy: [
                  { checkupSmallType: { checkupMediumType: { index: 'asc' } } },
                  { checkupSmallType: { name: 'asc' } },
                ],
              },
            },
            orderBy: { name: 'asc' },
          },
          packageAdds: {
            where: { isDelete: false },
            include: {
              packageToCheckupSmallTypes: {
                where: { isDelete: false },
              },
            },
          },
          enterprises: true,
        },
      })
      .catch(() => {
        throw new NotFoundException({
          message: '존재하지 않는 패키지 입니다.',
        });
      });

    if (!selectedPackage.isVisible) {
      throw new BadRequestException({
        message: '해당 패키지는 현재 예약 불가 상태 입니다.',
      });
    }

    const paymentUpdateData: Prisma.PaymentUpdateInput = {
      impUid,
    };

    if (selectedPackage.paymentType === PackagePaymentType.ADVANCE) {
      if (merchantUid) {
        const payment = await this.prisma.payment
          .findFirstOrThrow({
            where: { merchantUid },
          })
          .catch(() => {
            throw new NotFoundException({
              message: '결제내역이 존재하지 않습니다.',
            });
          });

        if (payment.paymentStatus === PaymentStatus.WAIT) {
          const coincide = await this.paymentService.seePaymentForPackage(
            impUid,
          );

          if (coincide.status === 'success') {
            paymentUpdateData.paymentStatus = PaymentStatus.SUCCESS;
          }
          if (coincide.status === 'forgery') {
            paymentUpdateData.paymentStatus = PaymentStatus.FAILURE;
          }
        }
      }
    }

    if (
      (packageChoices?.length ?? 0) === 0 &&
      selectedPackage.packageChoices.length > 0
    ) {
      throw new BadRequestException({
        message: '선택 검사를 입력하세요.',
      });
    }

    const packageToCheckupSmallTypesConnect = customFlat(
      selectedPackage.packageBases.map((v) => {
        return v.packageToCheckupSmallTypes.map((i) => ({ id: i.id }));
      }),
    );

    if (packageChoices && packageChoices.length > 0) {
      // 선택 검사 배열 중복 제거
      const packageChoicesSet = packageChoices.map((v) => {
        const lists = v.lists.reduce((a, c) => {
          if (
            a.findIndex(
              ({ checkupSmallTypeId }) =>
                checkupSmallTypeId === c.checkupSmallTypeId,
            ) === -1
          ) {
            a.push(c);
          }

          return a;
        }, []) as ListOnCreateSelectCounselInput[];

        return { ...v, lists };
      });

      for (const item of packageChoicesSet) {
        const origin = selectedPackage.packageChoices.find(
          (v) => v.id === item.id,
        );

        // 입력한 선택 검사가 존재하지 않으면
        if (!origin) {
          throw new BadRequestException({
            message: '선택 검사 항목이 올바르지 않습니다.',
          });
        }

        if (origin.requiredChoiceCount !== item.lists.length) {
          throw new BadRequestException({
            message: '지정된 선택 검사 개수와 일치하지 않습니다.',
          });
        }

        // 패키지의 선택 검사별 세부 항목 중 입력한 값이랑 맞지 않는 애가 하나라도 있으면 에러
        if (
          item.lists.findIndex(
            (v) =>
              origin.packageToCheckupSmallTypes.findIndex(
                (i) => i.checkupSmallTypeId === v.checkupSmallTypeId,
              ) < 0,
          ) > -1
        ) {
          throw new BadRequestException({
            message: '선택 검사 세부 항목이 올바르지 않습니다.',
          });
        }

        packageToCheckupSmallTypesConnect.push(
          ...origin.packageToCheckupSmallTypes
            .filter(
              (v) =>
                item.lists.findIndex(
                  (i) => v.checkupSmallTypeId === i.checkupSmallTypeId,
                ) > -1,
            )
            .map((item) => ({ id: item.id })),
        );
      }
    }

    let addPrice = 0;

    // 추가 검사를 입력했다면
    if (packageAdds && packageAdds.length > 0) {
      // 추가 검사 배열 중복 제거
      const packageAddSet = packageAdds.map((v) => {
        const lists = v.lists.reduce((a, c) => {
          if (
            a.findIndex(
              ({ checkupSmallTypeId }) =>
                checkupSmallTypeId === c.checkupSmallTypeId,
            ) === -1
          ) {
            a.push(c);
          }

          return a;
        }, []) as ListOnCreateSelectCounselInput[];

        return { ...v, lists };
      });

      for (const item of packageAddSet) {
        const origin = selectedPackage.packageAdds.find(
          (v) => v.id === item.id,
        );

        // 패키지의 추가 검사 중 입력한 값이랑 맞지 않는 애가 하나라도 있으면 에러
        if (!origin) {
          throw new BadRequestException({
            message: '추가 검사 항목이 올바르지 않습니다.',
          });
        }

        // 패키지의 추가 검사별 세부 항목 중 입력한 값이랑 맞지 않는 애가 하나라도 있으면 에러
        if (
          item.lists.findIndex(
            (v) =>
              origin.packageToCheckupSmallTypes.findIndex(
                (i) => i.checkupSmallTypeId === v.checkupSmallTypeId,
              ) < 0,
          ) > -1
        ) {
          throw new BadRequestException({
            message: '추가 검사 세부 항목이 올바르지 않습니다.',
          });
        }

        const createds = origin.packageToCheckupSmallTypes.filter(
          (v) =>
            item.lists.findIndex(
              (i) => v.checkupSmallTypeId === i.checkupSmallTypeId,
            ) > -1,
        );

        addPrice += createds.reduce((a, c) => (a += +c.price), 0);

        packageToCheckupSmallTypesConnect.push(
          ...createds.map((item) => ({ id: item.id })),
        );
      }
    }

    const data: Prisma.CounselCreateInput = {
      type: CounselType.SELECT,
      desiredDate1,
      desiredDate2,
      zip,
      address,
      addressDetail,
      totalPrice: selectedPackage.isEvent
        ? `${+selectedPackage.discountPrice + addPrice}`
        : `${+selectedPackage.price + addPrice}`,
      baseSelectPrice: selectedPackage.isEvent
        ? selectedPackage.discountPrice
        : selectedPackage.price,
      addPrice: `${addPrice}`,
      fee: selectedPackage.hospital.fee,
      package: { connect: { id: packageId } },
      counselStatus: { create: { type: CounselStatusType.WAIT } },
      latestCounselStatusType: CounselStatusType.WAIT,
      packageToCheckupSmallTypes: {
        connect: packageToCheckupSmallTypesConnect,
      },
      inquiry,
      isNational,
      paymentType: selectedPackage.paymentType,
    };

    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        personalInfo: true,
        enterpriseCodes: true,
        counsels: true,
      },
    });

    if (reserverId) {
      const reserver = await this.prisma.reserver.findFirst({
        where: { id: reserverId, userId },
      });
      if (!reserver) {
        throw new BadRequestException({
          message: '존재하지 않는 추가 예약자입니다.',
        });
      }

      if (
        selectedPackage.gender &&
        selectedPackage.gender !== reserver.gender
      ) {
        throw new BadRequestException({
          message: `해당 패키지는 ${
            selectedPackage.gender === Gender.MALE ? '남성' : '여성'
          } 전용 입니다.`,
        });
      }
      name = reserver.name;
      phone = reserver.phone;
      data.reserver = { connect: { id: reserverId } };
    }

    if (!reserverId) {
      data.user = { connect: { id: userId } };
      name = user.personalInfo.name;
      phone = user.personalInfo.phone;
    }

    if (
      selectedPackage.gender &&
      selectedPackage.gender !== user.personalInfo.gender &&
      !reserverId
    ) {
      throw new BadRequestException({
        message: `해당 패키지는 ${
          selectedPackage.gender === Gender.MALE ? '남성' : '여성'
        } 전용 입니다.`,
      });
    }

    // 패키지가 기업 전용이면
    if (selectedPackage.type === PackageType.BUSINESS && !reserverId) {
      if (
        // 기업 회원이 아니거나
        !user.personalInfo.enterpriseId
      ) {
        throw new BadRequestException({
          message: '해당 패키지는 기업 회원용 입니다.',
        });
      }

      if (
        // 패키지의 기업들 중 회원의 기업이 없는 경우
        selectedPackage.enterprises.findIndex(
          (i) => i.id === user.personalInfo.enterpriseId,
        ) < 0
      ) {
        throw new BadRequestException({
          message: '해당 패키지는 다른 기업 전용 패키지 입니다.',
        });
      }

      // 사용 가능한 기업 코드
      const enterpriseCodeCheck = user.enterpriseCodes
        // 유효기간 내 기업 코드가 있으면서
        .filter(
          (code) =>
            user.personalInfo.enterpriseId === code.enterpriseId &&
            code.startedAt <= now &&
            now < code.endedAt,
        )
        .find(
          (i) =>
            // 상담이 없거나
            !user.counsels ||
            user.counsels.length < 1 ||
            // 상담이 있는데 취소가 아닐 경우
            user.counsels.findIndex(
              (v) =>
                v.enterpriseCodeId === i.id &&
                v.latestCounselStatusType !== CounselStatusType.CANCEL &&
                v.latestCounselStatusType !==
                  CounselStatusType.CANCEL_RESERVATION,
            ) < 0,
        );

      if (!enterpriseCodeCheck) {
        throw new BadRequestException({
          message: '유효한 기업 추천 코드가 존재하지 않습니다.',
        });
      } else {
        data.enterpriseCode = { connect: { id: enterpriseCodeCheck.id } };
      }
    }

    await this.prisma.$transaction(async (tx) => {
      const { id: counselId } = await tx.counsel.create({
        data,
      });
      let paymentId = 0;
      if (selectedPackage.paymentType === PackagePaymentType.ONSITE) {
        const onsiteMerchantUid = createMerchantUid(userId);

        const { id: pId } = await tx.payment.create({
          data: {
            merchantUid: onsiteMerchantUid,
            amount: '',
            packagePaymentType: PackagePaymentType.ONSITE,
            counselId,
            ownUser: { connect: { id: userId } },
            paymentStatus: PaymentStatus.WAIT,
          },
        });
        paymentId = pId;
      } else {
        const payment = await tx.payment
          .findFirstOrThrow({
            where: { merchantUid },
            include: { gifticon: true },
          })
          .catch(() => {
            throw new NotFoundException({
              message: '결제내역이 존재하지 않습니다.',
            });
          });

        paymentUpdateData.counselId = counselId;
        paymentId = payment.id;

        if (paymentUpdateData.paymentStatus === 'SUCCESS' && payment.gifticon) {
          paymentUpdateData.gifticon = {
            update: {
              usedAt: new Date(),
              giftOrder: { update: { usedQuantity: { increment: 1 } } },
            },
          };
        }

        await tx.payment.update({
          data: paymentUpdateData,
          where: { id: payment.id },
        });
      }

      await tx.counselToPayment.create({
        data: { counselId, paymentId },
      });

      await tx.counsel.update({
        where: { id: counselId },
        data: { paymentId },
      });
    });

    await this.createSelectCounsellBizmsgService
      .run({
        hospitalName: selectedPackage.hospital.name,
        name,
        phone: !phone ? user.personalInfo.phone : phone,
      })
      .catch((e) =>
        console.log(
          `${moment().format('YYYY-MM-DD HH:mm:ss')} [ERROR] ${user.role} ${
            user.id
          } ${e.message ?? e}`,
        ),
      );

    return true;
  }

  // 상담 신청 - 관리자
  async createCounselByPlatformAdmin(
    {
      packageId,
      packageChoices,
      packageAdds,
      desiredDate1,
      desiredDate2,
      zip,
      address,
      addressDetail,
      isNational,
      reserverId,
      userEmail,
      content,
      paymentType,
    }: CreateCounseByPlatformAdminlArgs,
    platformAdminId: string,
  ) {
    if (!reserverId && !userEmail) {
      throw new BadRequestException({
        message: '비회원이나 회원을 선택하세요.',
      });
    }

    if (desiredDate1 === desiredDate2) {
      throw new BadRequestException({
        message: '검진 희망 일자는 서로 다른 날 이어야 합니다.',
      });
    }

    const selectedPackage = await this.prisma.package.findUnique({
      where: { id: packageId },
      include: {
        hospital: { select: { fee: true, name: true } },
        packageBases: {
          where: { isDelete: false },
          include: {
            packageToCheckupSmallTypes: { where: { isDelete: false } },
          },
        },
        packageChoices: {
          where: { isDelete: false },
          include: {
            packageToCheckupSmallTypes: {
              where: { isDelete: false },
            },
          },
        },
        packageAdds: {
          where: { isDelete: false },
          include: {
            packageToCheckupSmallTypes: {
              where: { isDelete: false },
            },
          },
        },
        enterprises: true,
      },
    });

    if (!selectedPackage) {
      throw new NotFoundException({ message: '존재하지 않는 패키지 입니다.' });
    }

    if (!selectedPackage.isVisible) {
      throw new BadRequestException({
        message: '해당 패키지는 현재 예약 불가 상태 입니다.',
      });
    }

    if (selectedPackage.isDelete) {
      throw new BadRequestException({ message: '삭제된 패키지 입니디.' });
    }

    if (
      (packageChoices?.length ?? 0) === 0 &&
      selectedPackage.packageChoices.length > 0
    ) {
      throw new BadRequestException({
        message: '선택 검사를 입력하세요.',
      });
    }

    const packageToCheckupSmallTypesConnect = customFlat(
      selectedPackage.packageBases.map((v) => {
        return v.packageToCheckupSmallTypes.map((i) => ({ id: i.id }));
      }),
    );

    if (packageChoices && packageChoices.length > 0) {
      // 선택 검사 배열 중복 제거
      const packageChoicesSet = packageChoices.map((v) => {
        const lists = v.lists.reduce((a, c) => {
          if (
            a.findIndex(
              ({ checkupSmallTypeId }) =>
                checkupSmallTypeId === c.checkupSmallTypeId,
            ) === -1
          ) {
            a.push(c);
          }

          return a;
        }, []) as ListOnCreateSelectCounselInput[];

        return { ...v, lists };
      });

      for (const item of packageChoicesSet) {
        const origin = selectedPackage.packageChoices.find(
          (v) => v.id === item.id,
        );

        // 입력한 선택 검사가 존재하지 않으면
        if (!origin) {
          throw new BadRequestException({
            message: '선택 검사 항목이 올바르지 않습니다.',
          });
        }

        if (origin.requiredChoiceCount !== item.lists.length) {
          throw new BadRequestException({
            message: '지정된 선택 검사 개수와 일치하지 않습니다.',
          });
        }

        // 패키지의 선택 검사별 세부 항목 중 입력한 값이랑 맞지 않는 애가 하나라도 있으면 에러
        if (
          item.lists.findIndex(
            (v) =>
              origin.packageToCheckupSmallTypes.findIndex(
                (i) => i.checkupSmallTypeId === v.checkupSmallTypeId,
              ) < 0,
          ) > -1
        ) {
          throw new BadRequestException({
            message: '선택 검사 세부 항목이 올바르지 않습니다.',
          });
        }

        packageToCheckupSmallTypesConnect.push(
          ...origin.packageToCheckupSmallTypes
            .filter(
              (v) =>
                item.lists.findIndex(
                  (i) => v.checkupSmallTypeId === i.checkupSmallTypeId,
                ) > -1,
            )
            .map((item) => ({ id: item.id })),
        );
      }
    }

    let addPrice = 0;

    // 추가 검사를 입력했다면
    if (packageAdds && packageAdds.length > 0) {
      // 추가 검사 배열 중복 제거
      const packageAddSet = packageAdds.map((v) => {
        const lists = v.lists.reduce((a, c) => {
          if (
            a.findIndex(
              ({ checkupSmallTypeId }) =>
                checkupSmallTypeId === c.checkupSmallTypeId,
            ) === -1
          ) {
            a.push(c);
          }

          return a;
        }, []) as ListOnCreateSelectCounselInput[];

        return { ...v, lists };
      });

      for (const item of packageAddSet) {
        const origin = selectedPackage.packageAdds.find(
          (v) => v.id === item.id,
        );

        // 패키지의 추가 검사 중 입력한 값이랑 맞지 않는 애가 하나라도 있으면 에러
        if (!origin) {
          throw new BadRequestException({
            message: '추가 검사 항목이 올바르지 않습니다.',
          });
        }

        // 패키지의 추가 검사별 세부 항목 중 입력한 값이랑 맞지 않는 애가 하나라도 있으면 에러
        if (
          item.lists.findIndex(
            (v) =>
              origin.packageToCheckupSmallTypes.findIndex(
                (i) => i.checkupSmallTypeId === v.checkupSmallTypeId,
              ) < 0,
          ) > -1
        ) {
          throw new BadRequestException({
            message: '추가 검사 세부 항목이 올바르지 않습니다.',
          });
        }

        const createds = origin.packageToCheckupSmallTypes.filter(
          (v) =>
            item.lists.findIndex(
              (i) => v.checkupSmallTypeId === i.checkupSmallTypeId,
            ) > -1,
        );

        addPrice += createds.reduce((a, c) => (a += +c.price), 0);

        packageToCheckupSmallTypesConnect.push(
          ...createds.map((item) => ({ id: item.id })),
        );
      }
    }

    const data: Prisma.CounselCreateInput = {
      type: CounselType.SIMPLE,
      desiredDate1,
      desiredDate2,
      zip,
      address,
      addressDetail,
      totalPrice: `${+selectedPackage.price + addPrice}`,
      baseSelectPrice: selectedPackage.price,
      addPrice: `${addPrice}`,
      fee: selectedPackage.hospital.fee,
      package: { connect: { id: packageId } },
      counselStatus: {
        create: {
          type: CounselStatusType.TRANSFER_COMPLETE,
          platformAdmin: { connect: { id: platformAdminId } },
          content,
        },
      },
      latestCounselStatusType: CounselStatusType.TRANSFER_COMPLETE,
      packageToCheckupSmallTypes: {
        connect: packageToCheckupSmallTypesConnect,
      },
      isNational,
      platformAdmin: { connect: { id: platformAdminId } },
      paymentType,
    };

    if (!isEmpty(reserverId)) {
      const reserver = await this.prisma.reserver.findFirst({
        where: { id: reserverId, isDelete: false, isAgree: true },
      });
      if (!reserver) {
        throw new BadRequestException({
          message: '존재하지 않는 추가 예약자입니다.',
        });
      }

      if (
        selectedPackage.gender &&
        selectedPackage.gender !== reserver.gender
      ) {
        throw new BadRequestException({
          message: `해당 패키지는 ${
            selectedPackage.gender === Gender.MALE ? '남성' : '여성'
          } 전용 입니다.`,
        });
      }

      data.reserver = { connect: { id: reserverId } };

      if (!address && !zip && reserver.address && reserver.zip) {
        data.address = reserver.address;
        data.zip = reserver.zip;
        if (reserver.addressDetail && !addressDetail) {
          data.addressDetail = reserver.addressDetail;
        }
      }
    }

    if (!isEmpty(userEmail)) {
      const user = await this.prisma.user.findFirst({
        where: { email: userEmail, isDelete: false },
        include: { personalInfo: true },
      });
      if (!user) {
        throw new BadRequestException({
          message: '존재하지 않는 회원입니다.',
        });
      }

      if (
        selectedPackage.gender &&
        selectedPackage.gender !== user.personalInfo.gender
      ) {
        throw new BadRequestException({
          message: `해당 패키지는 ${
            selectedPackage.gender === Gender.MALE ? '남성' : '여성'
          } 전용 입니다.`,
        });
      }

      data.user = { connect: { id: user.id } };
      if (
        !address &&
        !zip &&
        user.personalInfo.address &&
        user.personalInfo.zip
      ) {
        data.address = user.personalInfo.address;
        data.zip = user.personalInfo.zip;
        if (user.personalInfo.addressDetail && !addressDetail) {
          data.addressDetail = user.personalInfo.addressDetail;
        }
      }
    }

    // 패키지가 기업 전용이면
    if (selectedPackage.type === PackageType.BUSINESS) {
      throw new BadRequestException({
        message: '해당 패키지는 기업 회원용 입니다.',
      });
    }
    await this.prisma.$transaction(async (tx) => {
      const { id, userId, reserverId } = await tx.counsel.create({
        data,
      });

      const paymentCreateData: Prisma.PaymentCreateInput = {
        amount: `${+selectedPackage.price + addPrice}`,
        merchantUid: createMerchantUid(platformAdminId),
        packagePaymentType: PackagePaymentType.ONSITE,
        counselId: id,
      };

      if (userId) {
        paymentCreateData.ownUser = { connect: { id: userId } };
      }

      if (reserverId) {
        paymentCreateData.reserver = { connect: { id: reserverId } };
      }

      const { id: paymentId } = await tx.payment.create({
        data: paymentCreateData,
      });
      await tx.counsel.update({
        data: {
          paymentId,
        },
        where: {
          id,
        },
      });
    });

    return true;
  }

  // 간편 상담 신청
  async createSimpleCounsel(
    {
      counselTime,
      desiredDate1,
      desiredDate2,
      inquiry,
      eventId,
    }: CreateSimpleCounselArgs,
    userId: string,
  ) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { personalInfo: true },
    });

    if (!user) {
      throw new BadRequestException({
        message: '존재하지 않는 유저입니다.',
      });
    }

    if (desiredDate1 === desiredDate2) {
      throw new BadRequestException({
        message: '검진 희망 일자는 서로 다른 날 이어야 합니다.',
      });
    }

    const now = new Date(moment().format('YYYY-MM-DD 00:00:00'));

    if (desiredDate1 < now || desiredDate2 < now) {
      throw new BadRequestException({
        message: '지난 날짜는 선택할 수 없습니다.',
      });
    }

    const isEvent = eventId ? true : false;

    const data: Prisma.CounselCreateInput = {
      user: { connect: { id: userId } },
      type: CounselType.SIMPLE,
      counselTime,
      desiredDate1,
      desiredDate2,
      inquiry,
      counselStatus: { create: { type: CounselStatusType.WAIT } },
      latestCounselStatusType: CounselStatusType.WAIT,
      isEvent,
    };

    if (eventId) {
      data.event = { connect: { id: eventId } };
    }

    await this.prisma.counsel.create({
      data,
    });

    const { phone, name } = user.personalInfo;

    this.createSimpleCounsellBizmsgService
      .run({
        name,
        phone,
      })
      .catch((e) =>
        console.log(
          `${moment().format('YYYY-MM-DD HH:mm:ss')} [ERROR] ${user.role} ${
            user.id
          } ${e.message ?? e}`,
        ),
      );

    return true;
  }

  // 상담 주소 수정 (관리자)
  async updateCounselAddressByAdmin({
    id,
    zip,
    address,
    addressDetail,
  }: UpdateCounselAddressByAdminArgs) {
    const count = await this.prisma.counsel.count({ where: { id } });

    if (count < 1) {
      throw new NotFoundException({
        message: '존재하지 않는 상담 내역 입니다.',
      });
    }

    await this.prisma.counsel.update({
      where: { id },
      data: { zip, address, addressDetail },
    });

    return true;
  }

  // 상담 패키지 수정 (관리자)
  async updateCounselPackageByAdmin({
    id,
    packageId,
    packageChoices,
    packageAdds,
  }: UpdateCounselPackageByAdminArgs) {
    const counsel = await this.prisma.counsel.findUnique({
      where: { id },
      include: {
        package: {
          include: {
            hospital: { select: { fee: true } },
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
            packageAdds: {
              where: { isDelete: false },
              include: {
                packageToCheckupSmallTypes: { where: { isDelete: false } },
              },
            },
          },
        },
        packageToCheckupSmallTypes: true,
        user: {
          include: {
            personalInfo: true,
            enterpriseCodes: true,
            counsels: { include: { counselStatus: true } },
          },
        },
        reserver: true,
      },
    });

    if (!counsel) {
      throw new NotFoundException({
        message: '존재하지 않는 상담 내역 입니다.',
      });
    }

    if (
      counsel.latestCounselStatusType === CounselStatusType.CHECKUP_COMPLETE
    ) {
      throw new BadRequestException({
        message: '검진 완료된 상담은 수정할 수 없습니다.',
      });
    }

    let packageChoicesSet: PackageOnUpdateCounselPackageByAdminInput[];
    let packageAddsSet: PackageOnUpdateCounselPackageByAdminInput[];

    if (packageChoices) {
      packageChoicesSet = packageChoices.map((choice) => {
        const lists = choice.lists.reduce((a, c) => {
          if (
            a.findIndex(
              ({ checkupSmallTypeId }) =>
                checkupSmallTypeId === c.checkupSmallTypeId,
            ) === -1
          ) {
            a.push(c);
          }

          return a;
        }, []) as ListOnUpdateCounselPackageByAdminInput[];

        return { ...choice, lists };
      });
    }

    if (packageAdds) {
      // 추가 검사 배열 중복 제거
      packageAddsSet = packageAdds.map((add) => {
        const lists = add.lists.reduce((a, c) => {
          if (
            a.findIndex(
              ({ checkupSmallTypeId }) =>
                checkupSmallTypeId === c.checkupSmallTypeId,
            ) === -1
          ) {
            a.push(c);
          }

          return a;
        }, []) as ListOnUpdateCounselPackageByAdminInput[];

        return { ...add, lists };
      });
    }

    const data: Prisma.CounselUpdateInput = {};

    let addPrice = 0;

    const disconnectedPackageToCheckupSmallTypes = [];
    const connectedPackageToCheckupSmallTypes = [];

    // 이미 패키지가 있는 상담이면서 입력한 패키지와 같을 경우
    if (counsel.packageId && packageId === counsel.packageId) {
      if (!counsel.package.isVisible) {
        throw new BadRequestException({
          message:
            '현재 예약된 패키지는 예약 불가 상태이므로 변경할 수 없습니다.',
        });
      }

      if (counsel.package.isDelete) {
        throw new BadRequestException({
          message: '현재 예약된 패키지는 삭제되었으므로 변경할 수 없습니다.',
        });
      }

      data.totalPrice = counsel.package.price;

      data.baseSelectPrice = counsel.package.price;

      data.fee = counsel.package.hospital.fee;

      // 패키지 기본 검사가 변경됐을 수 있으므로
      disconnectedPackageToCheckupSmallTypes.push(
        ...counsel.packageToCheckupSmallTypes
          .filter((v) => v.type === PackageCheckupType.BASE)
          .map((item) => ({ id: item.id })),
      );

      connectedPackageToCheckupSmallTypes.push(
        ...customFlat(
          counsel.package.packageBases.map((item) => {
            return item.packageToCheckupSmallTypes.map((v) => ({
              id: v.id,
            }));
          }),
        ),
      );

      // 입력된 선택 검사가 있으면
      for (const item of packageChoicesSet) {
        const origin = counsel.package.packageChoices.find(
          (v) => v.id === item.id,
        );

        // 입력한 선택 검사가 해당 패키지 선택 검사 목록에 존재하지 않으면
        if (!origin) {
          throw new BadRequestException({
            message: '선택 검사 항목이 올바르지 않습니다.',
          });
        }

        if (origin.requiredChoiceCount !== item.lists.length) {
          throw new BadRequestException({
            message: '지정된 선택 검사 개수와 일치하지 않습니다.',
          });
        }

        // 패키지의 선택 검사별 세부 항목 중 입력한 값이랑 맞지 않는 애가 하나라도 있으면 에러
        if (
          item.lists.findIndex(
            (v) =>
              origin.packageToCheckupSmallTypes.findIndex(
                (i) => i.checkupSmallTypeId === v.checkupSmallTypeId,
              ) < 0,
          ) > -1
        ) {
          throw new BadRequestException({
            message: '선택 검사 세부 항목이 올바르지 않습니다.',
          });
        }

        const createds = origin.packageToCheckupSmallTypes.filter(
          (v) =>
            item.lists.findIndex(
              (i) => v.checkupSmallTypeId === i.checkupSmallTypeId,
            ) > -1,
        );

        disconnectedPackageToCheckupSmallTypes.push(
          ...origin.packageToCheckupSmallTypes.map((v) => ({ id: v.id })),
        );

        connectedPackageToCheckupSmallTypes.push(
          ...createds.map((v) => ({ id: v.id })),
        );
      }

      for (const item of packageAddsSet) {
        const origin = counsel.package.packageAdds.find(
          (v) => v.id === item.id,
        );

        // 입력한 추가 검사가 존재하지 않으면
        if (!origin) {
          throw new BadRequestException({
            message: '추가 검사 항목이 올바르지 않습니다.',
          });
        }

        // 패키지의 추가 검사별 세부 항목 중 입력한 값이랑 맞지 않는 애가 하나라도 있으면 에러
        if (
          item.lists.findIndex(
            (v) =>
              origin.packageToCheckupSmallTypes.findIndex(
                (i) => i.checkupSmallTypeId === v.checkupSmallTypeId,
              ) < 0,
          ) > -1
        ) {
          throw new BadRequestException({
            message: '추가 검사 세부 항목이 올바르지 않습니다.',
          });
        }

        const createds = origin.packageToCheckupSmallTypes.filter(
          (v) =>
            item.lists.findIndex(
              (i) => v.checkupSmallTypeId === i.checkupSmallTypeId,
            ) > -1,
        );

        disconnectedPackageToCheckupSmallTypes.push(
          ...origin.packageToCheckupSmallTypes.map((v) => ({ id: v.id })),
        );

        connectedPackageToCheckupSmallTypes.push(
          ...createds.map((v) => ({ id: v.id })),
        );

        addPrice += createds.reduce((a, c) => (a += +c.price), 0);
      }

      data.totalPrice = `${+data.totalPrice + addPrice}`;
      data.addPrice = `${addPrice}`;
    } else {
      const updatedPackage = await this.prisma.package.findUnique({
        where: { id: packageId },
        include: {
          hospital: { select: { fee: true } },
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
          packageAdds: {
            where: { isDelete: false },
            include: {
              packageToCheckupSmallTypes: { where: { isDelete: false } },
            },
          },
          enterprises: true,
        },
      });

      if (!updatedPackage) {
        throw new NotFoundException({
          message: '존재하지 않는 패키지 입니다.',
        });
      }

      if (!updatedPackage.isVisible) {
        throw new BadRequestException({
          message: '해당 패키지는 현재 예약 불가 상태 입니다.',
        });
      }

      if (updatedPackage.isDelete) {
        throw new BadRequestException({ message: '삭제된 패키지 입니디.' });
      }

      // 패키지가 기업 전용이면
      if (updatedPackage.type === PackageType.BUSINESS) {
        if (
          // 기업 회원이 아니거나
          !counsel.user.personalInfo.enterpriseId ||
          // 패키지의 기업들 중 회원의 기업이 없는 경우
          updatedPackage.enterprises.findIndex(
            (i) => i.id === counsel.user.personalInfo.enterpriseId,
          ) < 0
        ) {
          throw new BadRequestException({
            message:
              '선택한 패키지는 회원의 기업과 다른 기업 전용 패키지 입니다.',
          });
        }

        const now = new Date();

        // 사용 가능한 기업 코드
        const enterpriseCodeCheck = counsel.user.enterpriseCodes
          // 유효기간 내 기업 코드가 있으면서
          .find(
            (code) =>
              counsel.user.personalInfo.enterpriseId === code.enterpriseId &&
              code.startedAt <= now &&
              now < code.endedAt &&
              // 상담에 안 쓰인
              counsel.user.counsels.findIndex(
                (v) => v.enterpriseCodeId === code.id,
              ) < 0,
          );

        if (!enterpriseCodeCheck) {
          throw new BadRequestException({
            message:
              '선택한 패키지와 맞는 기업 추천 코드가 존재하지 않는 회원 입니다..',
          });
        } else {
          data.enterpriseCode = { connect: { id: enterpriseCodeCheck.id } };
        }
      }

      data.totalPrice = updatedPackage.price;

      data.baseSelectPrice = updatedPackage.price;

      data.fee = updatedPackage.hospital.fee;

      data.package = { connect: { id: updatedPackage.id } };

      data.paymentType = updatedPackage.paymentType;

      connectedPackageToCheckupSmallTypes.push(
        ...customFlat(
          updatedPackage.packageBases.map((item) => {
            return item.packageToCheckupSmallTypes.map((v) => ({
              id: v.id,
            }));
          }),
        ),
      );

      if (counsel.packageId) {
        disconnectedPackageToCheckupSmallTypes.push(
          ...counsel.packageToCheckupSmallTypes
            .filter((v) => v.type === PackageCheckupType.BASE)
            .map((item) => ({ id: item.id })),
          ...counsel.packageToCheckupSmallTypes
            .filter((v) => v.type === PackageCheckupType.CHOICE)
            .map((item) => ({ id: item.id })),
          ...counsel.packageToCheckupSmallTypes
            .filter((v) => v.type === PackageCheckupType.ADD)
            .map((item) => ({ id: item.id })),
        );
      }

      for (const item of packageChoicesSet) {
        const origin = updatedPackage.packageChoices.find(
          (v) => v.id === item.id,
        );

        if (!origin) {
          throw new BadRequestException({
            message: '선택 검사 항목이 올바르지 않습니다.',
          });
        }

        if (item.lists.length !== origin.requiredChoiceCount) {
          throw new BadRequestException({
            message: `지정된 선택 검사 개수와 일치하지 않습니다.`,
          });
        }

        if (
          item.lists.findIndex(
            (v) =>
              origin.packageToCheckupSmallTypes.findIndex(
                (i) => i.checkupSmallTypeId === v.checkupSmallTypeId,
              ) < 0,
          ) > -1
        ) {
          throw new BadRequestException({
            message: '선택 검사 세부 항목이 올바르지 않습니다.',
          });
        }

        const updatedChoices = origin.packageToCheckupSmallTypes.filter(
          (v) =>
            item.lists.findIndex(
              (i) => v.checkupSmallTypeId === i.checkupSmallTypeId,
            ) > -1,
        );

        connectedPackageToCheckupSmallTypes.push(
          ...updatedChoices.map((v) => ({ id: v.id })),
        );
      }

      for (const item of packageAddsSet) {
        const origin = updatedPackage.packageAdds.find((v) => v.id === item.id);

        // 입력한 추가 검사가 존재하지 않으면
        if (!origin) {
          throw new BadRequestException({
            message: '추가 검사 항목이 올바르지 않습니다.',
          });
        }

        // 패키지의 추가 검사별 세부 항목 중 입력한 값이랑 맞지 않는 애가 하나라도 있으면 에러
        if (
          item.lists.findIndex(
            (v) =>
              origin.packageToCheckupSmallTypes.findIndex(
                (i) => i.checkupSmallTypeId === v.checkupSmallTypeId,
              ) < 0,
          ) > -1
        ) {
          throw new BadRequestException({
            message: '추가 검사 세부 항목이 올바르지 않습니다.',
          });
        }

        const updatedAdds = origin.packageToCheckupSmallTypes.filter(
          (v) =>
            item.lists.findIndex(
              (i) => v.checkupSmallTypeId === i.checkupSmallTypeId,
            ) > -1,
        );

        connectedPackageToCheckupSmallTypes.push(
          ...updatedAdds.map((v) => ({ id: v.id })),
        );

        addPrice += updatedAdds.reduce((a, c) => (a += +c.price), 0);
      }

      data.totalPrice = `${+data.totalPrice + addPrice}`;
    }

    await this.prisma.$transaction(async (tx) => {
      await tx.counsel.update({ where: { id }, data });

      const { totalPrice: updatedTotalPrice } = await tx.counsel.update({
        where: { id },
        data: {
          packageToCheckupSmallTypes: {
            disconnect: disconnectedPackageToCheckupSmallTypes,
          },
        },
      });

      await tx.counsel.update({
        where: { id },
        data: {
          packageToCheckupSmallTypes: {
            connect: connectedPackageToCheckupSmallTypes,
          },
        },
      });

      const payment = await tx.payment.findFirst({
        where: {
          counselId: id,
        },
      });

      console.log(payment);

      if (payment) {
        await tx.payment.update({
          data: {
            amount: updatedTotalPrice,
            packagePaymentType: data.paymentType,
          },
          where: {
            counselId: id,
          },
        });
      } else {
        if (counsel.user) {
          const onsiteMerchantUid = createMerchantUid(counsel.user.id);
          const paymentCreateData: Prisma.PaymentCreateInput = {
            amount: updatedTotalPrice,
            packagePaymentType: PackagePaymentType.ONSITE,
            counselId: id,
            paymentStatus: PaymentStatus.WAIT,
            ownUser: { connect: { id: counsel.user.id } },
            merchantUid: onsiteMerchantUid,
          };
          const { id: paymentId } = await tx.payment.create({
            data: paymentCreateData,
          });
          await tx.counselToPayment.create({
            data: {
              counselId: id,
              paymentId,
            },
          });
        }
        if (counsel.reserver) {
          const onsiteMerchantUid = createMerchantUid(`${counsel.reserver.id}`);
          const paymentCreateData: Prisma.PaymentCreateInput = {
            amount: updatedTotalPrice,
            packagePaymentType: PackagePaymentType.ONSITE,
            counselId: id,
            paymentStatus: PaymentStatus.WAIT,
            reserver: { connect: { id: counsel.reserver.id } },
            merchantUid: onsiteMerchantUid,
          };
          const { id: paymentId } = await tx.payment.create({
            data: paymentCreateData,
          });
          await tx.counselToPayment.create({
            data: {
              counselId: id,
              paymentId,
            },
          });
        }
      }
    });

    return true;
  }

  // 예약 확정 일자 수정 (관리자)
  async updateCounselFixedReservationDate(
    { id, fixedReservationDate }: UpdateCounselFixedReservationDateArgs,
    role: Role,
  ) {
    const counsel = await this.prisma.counsel.findUnique({
      where: { id },
      include: { counselStatus: { take: 1, orderBy: { id: 'desc' } } },
    });

    if (!counsel) {
      throw new NotFoundException({ message: '존재하지 않는 상담 입니다.' });
    }

    if (counsel.latestCounselStatusType !== CounselStatusType.FIX_RESERVATION) {
      throw new BadRequestException({
        message: '예약 확정일을 변경할 수 없는 상태 입니다.',
      });
    }

    if (
      fixedReservationDate < new Date(moment().format('YYYY-MM-DD 00:00:00')) &&
      role === Role.HOSPITAL_ADMIN
    ) {
      throw new BadRequestException({
        message: '지난 날짜는 확정일로 지정할 수 없습니다.',
      });
    }

    await this.prisma.counsel.update({
      where: { id },
      data: { fixedReservationDate },
    });

    return true;
  }

  // 알림톡 재발송
  async resendAlarmTalk({ id }: ResendAlarmTalkArgs) {
    const counsel = await this.prisma.counsel.findUnique({
      where: { id },
      include: {
        user: { include: { personalInfo: true } },
        package: { include: { hospital: true } },
        reserver: true,
      },
    });

    if (!counsel) {
      throw new NotFoundException({ message: '존재하지 않는 상담 입니다.' });
    }

    let name = '';
    let phone = '';

    if (counsel.user) {
      const { name: userName, phone: userPhone } = counsel.user.personalInfo;
      name = userName;
      phone = userPhone;
    }

    if (counsel.reserver) {
      name = counsel.reserver.name;
      phone = counsel.reserver.phone;
    }

    try {
      switch (counsel.latestCounselStatusType) {
        case CounselStatusType.TRANSFER_COMPLETE:
          await this.transferHospitalBizmsgService
            .run({
              phone,
              hospitalName: counsel.package?.hospital?.name ?? '',
              name,
            })
            .catch((e) => {
              throw e;
            });

          break;
        case CounselStatusType.WAIT:
          if (counsel.type === CounselType.SIMPLE) {
            await this.createSimpleCounsellBizmsgService
              .run({
                name,
                phone,
              })
              .catch((e) => {
                throw e;
              });
          } else {
            await this.createSelectCounsellBizmsgService
              .run({
                phone,
                hospitalName: counsel.package.hospital.name,
                name,
              })
              .catch((e) => {
                throw e;
              });
          }
          break;

        default:
          throw new BadRequestException({
            message: '알림톡 재전송이 불가한 상태 입니다.',
          });
      }
    } catch (e) {
      throw new BadRequestException({
        message: `${e.message ?? e}`,
      });
    }

    return true;
  }

  async toggleCounselIsNational({ id }: ToggleCounselIsNationalArgs) {
    const counsel = await this.prisma.counsel.findUnique({
      where: { id },
    });
    if (!counsel) {
      throw new NotFoundException({ message: '존재하지 않는 상담입니다.' });
    }
    await this.prisma.counsel.update({
      data: {
        isNational: !counsel.isNational,
      },
      where: { id },
    });
    return true;
  }
  // 상담 패키지 조회
  async seeCounselPackageByUser(
    { id }: seeCounselPackageByUserArgs,
    userId: string,
  ) {
    const reservation = await this.prisma.counsel.findFirst({
      where: { id },
      include: {
        reserver: true,
        package: {
          include: {
            // 기본 검사
            packageBases: {
              where: {
                isDelete: false,
                packageToCheckupSmallTypes: {
                  some: { checkupSmallType: { isDelete: false } },
                },
              },
              include: {
                packageToCheckupSmallTypes: {
                  include: {
                    checkupSmallType: {
                      include: {
                        checkupMediumType: {
                          include: { checkupLargeType: true },
                        },
                      },
                    },
                  },
                },
              },
            },
            // 선택 검사
            packageChoices: {
              where: {
                isDelete: false,
                packageToCheckupSmallTypes: {
                  some: { checkupSmallType: { isDelete: false } },
                },
              },
              include: {
                packageToCheckupSmallTypes: {
                  include: {
                    checkupSmallType: { include: { checkupMediumType: true } },
                  },
                },
              },
            },
            // 추가 검사
            packageAdds: {
              where: {
                isDelete: false,
                packageToCheckupSmallTypes: {
                  some: { checkupSmallType: { isDelete: false } },
                },
              },
              include: {
                packageToCheckupSmallTypes: {
                  include: {
                    checkupSmallType: { include: { checkupMediumType: true } },
                  },
                },
              },
            },
          },
        },
        packageToCheckupSmallTypes: {
          include: {
            packageBase: true,
            packageChoice: true,
            packageAdd: true,
            checkupSmallType: { include: { checkupMediumType: true } },
          },
          orderBy: [
            { checkupSmallType: { checkupMediumType: { name: 'asc' } } },
            { checkupSmallType: { name: 'asc' } },
          ],
        },
      },
    });
    if (!reservation) {
      throw new NotFoundException({ message: '존재하지 않는 예약 입니다.' });
    }

    if (
      reservation.userId !== userId &&
      reservation.reserver.userId !== userId
    ) {
      throw new BadRequestException({
        message: '본인의 예약만 확인할 수 있습니다.',
      });
    }

    if (isEmpty(reservation.package)) {
      throw new NotFoundException({ message: '패키지가 없습니다.' });
    }

    const reservationPickUped = reservation.packageToCheckupSmallTypes;

    const [bases, choices, adds] = await Promise.all([
      reservationPickUped.filter((v) => v.packageBaseId),
      reservationPickUped.filter((v) => v.packageChoiceId),
      reservationPickUped.filter((v) => v.packageAddId),
    ]);

    const [packageBases, packageChoices, packageAdds] = await Promise.all([
      reservation.package.packageBases.map((base) => {
        return {
          id: base.id,
          name: base.name,
          lists: this.reduceFunc(base.packageToCheckupSmallTypes),
        };
      }),
      reservation.package.packageChoices
        ? reservation.package.packageChoices.map((choice) => {
            return {
              id: choice.id,
              name: choice.name,
              requiredChoiceCount: choice.requiredChoiceCount,
              lists: this.reduceFunc(choice.packageToCheckupSmallTypes),
            };
          })
        : [],
      reservation.package.packageAdds.map((add) => {
        return {
          id: add.id,
          name: add.name,
          lists: this.reduceFunc(add.packageToCheckupSmallTypes),
        };
      }),
    ]);

    // 선택된 패키지들 종류별로
    const [selectedBases, selectedChoices, selectedAdds] = await Promise.all([
      this.reduceCounselPackageFunc(bases, PackageCheckupType.BASE),
      this.reduceCounselPackageFunc(choices, PackageCheckupType.CHOICE),
      this.reduceCounselPackageFunc(adds, PackageCheckupType.ADD),
    ]);

    return {
      ...reservation.package,
      selectedBases,
      selectedChoices,
      selectedAdds,
      bases: packageBases,
      choices: packageChoices,
      adds: packageAdds,
    };
  }

  // 실시간 예약 현황 보기
  async seeCurrentPackages({
    latitude,
    longitude,
    take,
    skip,
  }: SeeCurrentPackagesArgs) {
    //원하는 패키지 얻어오기
    const mainKey = 'current';
    const redisPackageKeys = await this.ioredisService.georadius(
      mainKey,
      latitude,
      longitude,
      640,
    );
    // 타입 지정
    const base = redisPackageKeys as string[][];

    // 반환 값 변경
    const currentPackages = await Promise.all(
      base.map(async (id) => {
        const packageId = id[0].slice(id[0].indexOf('CURRENT='));
        const value = (await this.ioredisService.hgetall(
          packageId,
        )) as unknown as { packageId: number; createdAt: Date } & RedisPackage;
        const clCd = value.clCd ? +value.clCd : null;
        const time = new Date(value.createdAt);
        return {
          ...value,
          packageId: value.packageId,
          distance: roundNumber10(+id[1]),
          clCd: clCd,
          createdAt: time,
          isEvent: `${value.isEvent}` === 'true',
          gender: !value.gender
            ? null
            : value.gender === 'MALE'
            ? Gender.MALE
            : Gender.FEMALE,
        };
      }),
    );

    const totalCount = currentPackages.length;

    const dateToNum = (date: Date) => {
      return +moment(date).format('YYYYMMDDHHmmss');
    };

    // take, skip 적용
    const packages = await Promise.all(
      currentPackages
        .sort((a, b) => dateToNum(b.createdAt) - dateToNum(a.createdAt))
        .slice(skip, skip + take)
        .map(async (p) => {
          return {
            ...p,
            packageId: p.packageId,
          };
        }),
    );

    return { packages, totalCount };
  }

  // 상담 취소 (회원)
  async cancelCounselByUser({ id }: CancelCounselByUserArgs, userId: string) {
    const counsel = await this.prisma.counsel
      .findFirstOrThrow({
        where: { id, userId },
        include: { reserver: true },
      })
      .catch(() => {
        throw new NotFoundException({ message: '존재하지 않는 예약 입니다.' });
      });

    if (counsel.reserver?.userId !== userId) {
      throw new BadRequestException({
        message: '본인이 예약한 제3자 예약만 취소 할 수 있습니다.',
      });
    }

    const payment = await this.prisma.payment.findFirst({
      where: {
        counselId: counsel.id,
      },
    });

    if (counsel.latestCounselStatusType === CounselStatusType.WAIT) {
      await this.prisma.$transaction(async (tx) => {
        await tx.counsel.update({
          where: { id },
          data: {
            latestCounselStatusType: CounselStatusType.CANCEL,
          },
        });

        await tx.counselStatus.create({
          data: {
            counselId: id,
            type: CounselStatusType.CANCEL,
          },
        });

        // 선택 상담의 경우
        if (counsel.packageId) {
          const cancelPackage = await tx.package.findFirst({
            where: { id: counsel.packageId },
          });

          await tx.payment.update({
            where: { counselId: counsel.id },
            data: { paymentStatus: PaymentStatus.CANCEL },
          });

          // 사전 결제 하고 결제 성공했을시
          if (
            payment.paymentStatus === PaymentStatus.SUCCESS &&
            cancelPackage.paymentType === PackagePaymentType.ADVANCE
          ) {
            await this.iamportService.cancelPaymentByImpUid(
              payment.impUid,
              +payment.amount,
              '회원 상담 취소',
            );
          }
        }
      });
    } else {
      throw new BadRequestException({
        message: '상담 대기 상태인 예약내역만 취소할 수 있습니다.',
      });
    }

    return true;
  }

  // 상담들 검진 완료 처리 (관리자)
  async updateCounselCheckupComplete(
    { ids }: UpdateCounselCheckupCompleteArgs,
    platformAdminId: string,
  ) {
    const idsSet = [...new Set(ids)];
    const counsels = await this.prisma.$transaction(
      idsSet.map((id) =>
        this.prisma.counsel.findFirst({
          where: { id },
          include: { counselStatus: true },
        }),
      ),
    );

    if (counsels.length !== idsSet.length) {
      throw new BadRequestException({
        message: '올바르지 않은 상담내역이 존재합니다.',
      });
    }

    if (
      counsels.filter(
        (v) => v.latestCounselStatusType !== CounselStatusType.FIX_RESERVATION,
      ).length
    ) {
      throw new BadRequestException({
        message: '예약확정인 상담만 검진완료로 변경이 가능합니다.',
      });
    }

    await this.prisma.$transaction(
      counsels.map((counsel) =>
        this.prisma.counsel.update({
          data: {
            latestCounselStatusType: CounselStatusType.CHECKUP_COMPLETE,
            counselStatus: {
              create: [
                {
                  content: '일괄 검진 완료 적용',
                  isAuto: false,
                  type: CounselStatusType.CHECKUP_COMPLETE,
                  platformAdmin: { connect: { id: platformAdminId } },
                },
              ],
            },
          },
          where: {
            id: counsel.id,
          },
        }),
      ),
    );

    return true;
  }

  async updateCounselDesiredDateByPlatformAdmin({
    id,
    desiredDate1,
    desiredDate2,
  }: UpdateCounselDesiredDateByPlatformAdminArgs) {
    if (desiredDate1 === desiredDate2) {
      throw new BadRequestException({
        message: '검진 희망 일자는 서로 다른 날 이어야 합니다.',
      });
    }

    const counsel = await this.prisma.counsel.findFirst({
      where: {
        id,
      },
    });

    if (!counsel) {
      throw new NotFoundException({ message: '존재하지 않는 상담내역입니다.' });
    }

    await this.prisma.counsel.update({
      data: {
        desiredDate1,
        desiredDate2,
      },
      where: {
        id,
      },
    });

    return true;
  }

  // 상담 삭제 (관리자)
  async deleteCounselByAdmin({ ids }: DeleteCounselByAdminArgs) {
    const idsSet = new Set(ids);
    const counsels = await this.prisma.$transaction(
      [...idsSet].map((id) =>
        this.prisma.counsel.findFirst({
          where: { id, isDelete: false },
        }),
      ),
    );
    if (counsels.length !== ids.length) {
      throw new BadRequestException({
        message: '존재하지 않거나 삭제된 상담입니다.',
      });
    }
    await this.prisma.$transaction(
      counsels.map((counsel) =>
        this.prisma.counsel.update({
          data: {
            isDelete: true,
          },
          where: { id: counsel.id },
        }),
      ),
    );
    return true;
  }

  // 상담 결제방식 수정
  async updateCounselPaymentType(
    { id, paymentType }: UpdateCounselPaymentTypeArgs,
    adminId: string,
    role: Role,
  ) {
    const counsel = await this.prisma.counsel.findFirst({
      where: {
        id,
        isDelete: false,
      },
      include: {
        package: true,
      },
    });

    if (!counsel) {
      throw new NotFoundException({
        message: '존재하지 않거나 삭제된 상담입니다.',
      });
    }

    if (role === Role.HOSPITAL_ADMIN) {
      const hospitalAdmin = await this.prisma.hospitalAdmin.findFirst({
        where: {
          isDelete: false,
          id: adminId,
        },
      });
      if (hospitalAdmin.hospitalId !== counsel.package.hospitalId) {
        throw new BadRequestException({
          message: '수정할 권한이 없는 상담입니다.',
        });
      }
    }

    await this.prisma.$transaction(async (tx) => {
      await tx.counsel.update({
        data: {
          paymentType,
        },
        where: {
          id,
        },
      });

      const payment = await tx.payment.findFirst({
        where: {
          counselId: id,
        },
      });

      if (payment) {
        await tx.payment.update({
          data: {
            packagePaymentType: paymentType,
          },
          where: {
            counselId: id,
          },
        });
      }
    });

    return true;
  }
}
