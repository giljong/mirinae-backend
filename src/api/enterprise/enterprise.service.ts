import {
  BadRequestException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { Prisma, PrismaClient } from '@prisma/client';
import { CounselStatusType, PersonalInfo, Role } from 'src/models';
import { PrismaService } from 'src/services';
import {
  CreateEnterpriseByAdminArgs,
  CreateEnterprisePersonalInfosByAdminArgs,
  DeleteEnterprisePersonalInfoByAdminArgs,
  SeeEnterpriseDetailByAdminArgs,
  SeeEnterprisePersonalInfosArgs,
  SeeEnterprisesArgs,
  UpdateEnterpriseByAdminArgs,
} from './dto/args';
import { CreateEnterprisePersonalInfosByAdminInput } from './dto/input';

@Injectable()
export class EnterpriseService {
  private readonly prisma: PrismaClient;
  constructor(private readonly prismaService: PrismaService) {
    this.prisma = this.prismaService.getInstance();
  }

  // 기업 코드 생성
  private createEnterpriseCode(id: number) {
    return (
      'E' +
      `${new Date().getFullYear()}` +
      '0'.repeat(4 - `${id}`.length) +
      `${id}`
    );
  }
  // 기업 목록 조회 (관리자)
  async seeEnterprises({ take, skip, searchWord }: SeeEnterprisesArgs) {
    const where: Prisma.EnterpriseWhereInput = {};

    if (searchWord) {
      where.name = { contains: searchWord };
    }

    const [enterprises, totalCount] = await this.prisma.$transaction([
      this.prisma.enterprise.findMany({
        where,
        take,
        skip,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.enterprise.count({ where }),
    ]);

    return { enterprises, totalCount };
  }

  // 기업 상세 조회 (관리자)
  async seeEnterpriseDetailByAdmin({ id }: SeeEnterpriseDetailByAdminArgs) {
    const enterprise = await this.prisma.enterprise.findUnique({
      where: { id },
      include: { personalInfos: { include: { user: true } } },
    });

    if (!enterprise) {
      throw new NotFoundException({ message: '존재하지 않는 기업 입니다.' });
    }

    return enterprise;
  }

  // 기업 생성 (관리자)
  async createEnterpriseByAdmin({
    name,
    zip,
    address,
    addressDetail,
    corporateNumber,
    phone,
    representative,
    managerName,
    managerPhone,
  }: CreateEnterpriseByAdminArgs) {
    const [count, totalCount] = await this.prisma.$transaction([
      this.prisma.enterprise.count({
        where: { corporateNumber },
      }),
      this.prisma.enterprise.count(),
    ]);

    if (count > 0) {
      throw new BadRequestException({ message: '이미 존재하는 기업 입니다.' });
    }

    await this.prisma.enterprise.create({
      data: {
        name,
        zip,
        address,
        addressDetail,
        corporateNumber,
        phone,
        representative,
        managerName,
        managerPhone,
        code: this.createEnterpriseCode(totalCount + 1),
      },
    });

    return true;
  }

  // 기업 수정 (관리자)
  async updateEnterpriseByAdmin({
    id,
    name,
    zip,
    address,
    addressDetail,
    corporateNumber,
    phone,
    representative,
    managerName,
    managerPhone,
  }: UpdateEnterpriseByAdminArgs) {
    const count = await this.prisma.enterprise.count({ where: { id } });

    if (count < 1) {
      throw new NotFoundException({ message: '존재하지 않는 기업 입니다.' });
    }

    const data: Prisma.EnterpriseUpdateInput = {};

    if (name) {
      data.name = name;
    }

    if (zip && address && addressDetail) {
      data.zip = zip;
      data.address = address;
      data.addressDetail = addressDetail;
    }

    if (corporateNumber) {
      data.corporateNumber = corporateNumber;
    }

    if (phone) {
      data.phone = phone;
    }

    if (representative) {
      data.representative = representative;
    }

    if (managerName) {
      data.managerName = managerName;
    }

    if (managerPhone) {
      data.managerPhone = managerPhone;
    }

    await this.prisma.enterprise.update({ where: { id }, data });

    return true;
  }

  // 기업 사용자 정보 생성
  async createEnterprisePersonalInfosByAdmin({
    personalInfos,
  }: CreateEnterprisePersonalInfosByAdminArgs) {
    const flatteneds = personalInfos.reduce((a, c) => {
      if (
        a.findIndex(
          ({ name, phone, birth }) =>
            name === c.name && phone === c.phone && birth === c.birth,
        ) === -1
      ) {
        a.push(c);
      }

      return a;
    }, []) as CreateEnterprisePersonalInfosByAdminInput[];

    const transactionArr = [];

    await Promise.all(
      flatteneds.map(async (personalInfo) => {
        const [enterpriseCount, existing] = await this.prisma.$transaction([
          this.prisma.enterprise.count({
            where: {
              name: personalInfo.enterpriseName,
              code: personalInfo.enterpriseCode,
            },
          }),
          this.prisma.personalInfo.findFirst({
            where: {
              name: personalInfo.name,
              phone: personalInfo.phone,
              birth: personalInfo.birth,
            },
          }),
        ]);

        if (enterpriseCount < 1) {
          throw new NotFoundException({
            message: `기업명 '${personalInfo.enterpriseName}' - 기업코드 '${personalInfo.enterpriseCode}'는 존재하지 않는 기업입니다.\n기업명 또는 기업코드를 확인해 주세요.`,
          });
        }

        if (!existing) {
          transactionArr.push(
            this.prisma.personalInfo.create({
              data: {
                name: personalInfo.name,
                phone: personalInfo.phone,
                birth: personalInfo.birth,
                enterprise: { connect: { code: personalInfo.enterpriseCode } },
                basicMoney: personalInfo.basicMoney,
              },
            }),
          );
        } else {
          transactionArr.push(
            this.prisma.personalInfo.update({
              where: { id: existing.id },
              data: {
                enterprise: { connect: { code: personalInfo.enterpriseCode } },
                basicMoney: personalInfo.basicMoney,
              },
            }),
          );
        }
      }),
    );

    const transactionResults = (await this.prisma.$transaction([
      ...transactionArr,
    ])) as PersonalInfo[];

    const results = transactionResults.map(async (info) => {
      const personalInfo = await this.prisma.personalInfo.findUnique({
        where: { id: info.id },
        include: { user: true, enterprise: true },
      });

      return personalInfo;
    });

    return results;
  }

  // 기업 사용자 정보 목록 조회 (관리자)
  async seeEnterprisePersonalInfos(
    { take, skip, searchWord }: SeeEnterprisePersonalInfosArgs,
    id: string,
    role: Role,
  ) {
    const where: Prisma.PersonalInfoWhereInput = {
      enterpriseId: { not: null },
      AND: [{ OR: [{ user: { isDelete: false } }, { user: null }] }],
    };

    if (role === Role.ENTERPRISE_ADMIN) {
      const enterpriseAdmin = await this.prisma.enterpriseAdmin.findUnique({
        where: { id },
        select: { enterpriseId: true },
      });

      where.enterpriseId = enterpriseAdmin.enterpriseId;

      if (searchWord) {
        where.AND = [
          {
            OR: [
              { name: { contains: searchWord } },
              { phone: { contains: searchWord } },
            ],
          },
          {
            OR: [{ user: { isDelete: false } }, { user: null }],
          },
        ];
      }
    } else if (role === Role.PLATFORM_ADMIN) {
      where.enterpriseId = { not: null };

      if (searchWord) {
        where.AND = [
          {
            OR: [
              { enterprise: { name: { contains: searchWord } } },
              { name: { contains: searchWord } },
              { phone: { contains: searchWord } },
            ],
          },
          {
            OR: [{ user: { isDelete: false } }, { user: null }],
          },
        ];
      }
    } else {
      throw new UnauthorizedException({ message: '권한이 없습니다.' });
    }

    const now = new Date();

    const [personalInfos, totalCount] = await this.prisma.$transaction([
      this.prisma.personalInfo.findMany({
        where,
        take,
        skip,
        include: {
          user: {
            include: {
              enterpriseCodes: {
                where: {
                  startedAt: { lte: now },
                  endedAt: { gt: now },
                },
                orderBy: { id: 'desc' },
              },
              counsels: {
                include: { counselStatus: { orderBy: { id: 'desc' } } },
              },
            },
          },
          enterprise: true,
        },
        orderBy: { id: 'desc' },
      }),
      this.prisma.personalInfo.count({ where }),
    ]);

    const results = personalInfos.map((personalInfo) => {
      // 유효 일자 내 코드
      const codes =
        !personalInfo.user || !personalInfo.user.enterpriseCodes
          ? []
          : personalInfo.user.enterpriseCodes.filter(
              (enterpriseCode) =>
                personalInfo.enterpriseId === enterpriseCode.enterpriseId,
            );

      let enterpriseCode: string = null;
      let enterpriseCodeUsedAt: Date = null;

      if (codes.length > 0) {
        // 사용 전인 코드
        const target = codes.find(
          (i) =>
            // 상담이 없거나
            !personalInfo.user.counsels ||
            personalInfo.user.counsels.length < 1 ||
            // 상담이 있는데
            // 검진 완료가 아닐 경우
            personalInfo.user.counsels.findIndex(
              (v) =>
                v.enterpriseCodeId === i.id &&
                v.latestCounselStatusType !== CounselStatusType.CANCEL &&
                v.latestCounselStatusType !==
                  CounselStatusType.CANCEL_RESERVATION,
            ) < 0,
        );

        if (!target) {
          enterpriseCode = codes[0].code;
          enterpriseCodeUsedAt = personalInfo.user.counsels
            .find((item) => item.enterpriseCodeId === codes[0].id)
            .counselStatus.find(
              (value) => value.type === CounselStatusType.CHECKUP_COMPLETE,
            ).createdAt;
        } else {
          enterpriseCode = target.code;
        }
      }

      return {
        ...personalInfo,
        enterpriseCode,
        enterpriseCodeUsedAt,
      };
    });

    return { personalInfos: results, totalCount };
  }
  //오기입된 기업사용자 제거 - (관리자)
  async deleteEnterprisePersonalInfoByAdmin({
    idArr,
  }: DeleteEnterprisePersonalInfoByAdminArgs) {
    const Users = await this.prisma.$transaction(
      idArr.map((v) => {
        return this.prisma.personalInfo.findMany({
          where: { id: v },
        });
      }),
    );

    const UsersFlat = Users.flat();

    if (UsersFlat.length < 1) {
      throw new NotFoundException({
        message: '존재 하지 않는 개인정보입니다.',
      });
    }

    UsersFlat.forEach(async (v) => {
      const user = await this.prisma.user.findFirst({
        where: { personalInfoId: v.id },
      });
      if (user === null) {
        await this.prisma.personalInfo.delete({ where: { id: v.id } });
      }
    });

    return true;
  }
}
