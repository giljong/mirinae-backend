import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, PrismaClient } from '@prisma/client';
import * as moment from 'moment';
import { PrismaService, RsaService } from 'src/services';
import { isEmpty } from 'src/utils';
import { TransferPrivacyBizmsgService } from '../bizmsg/services';
import { IoredisService } from '../ioredis/ioredis.service';
import {
  CreateReserverByPlatformAdminArgs,
  CreateReserverByUserArgs,
  SeeReserversByPlatformAdminArgs,
  SeeReserversByUserArgs,
  DeleteReserverByUserArgs,
  UpdateReserverByUserArgs,
  UpdateReserverByPlatformAdminArgs,
  SeeReserverDetailByUserArgs,
  transferPrivacyBizmsgArgs,
  seePrivacyBizmsgTtlCheckArgs,
  UpdateReserverIsAgreeArgs,
  DeleteReserverByPlatformAdminArgs,
} from './dto/args';

@Injectable()
export class ReserverService {
  private readonly prisma: PrismaClient;
  constructor(
    private readonly prismaService: PrismaService,
    private readonly transferPrivacyBizmsgService: TransferPrivacyBizmsgService,
    private readonly ioredisService: IoredisService,
    private readonly rsaService: RsaService,
  ) {
    this.prisma = this.prismaService.getInstance();
  }

  //추가 예약자 목록 조회 (관리자)
  async seeReserversByPlatformAdmin({
    searchWord,
    skip,
    take,
    email,
  }: SeeReserversByPlatformAdminArgs) {
    const where: Prisma.ReserverWhereInput = {
      isDelete: false,
    };
    if (searchWord) {
      where.OR = [
        { name: { contains: searchWord } },
        { phone: { contains: searchWord } },
        { email: { contains: searchWord } },
        { user: { personalInfo: { name: { contains: searchWord } } } },
        { platformAdmin: { name: { contains: searchWord } } },
      ];
    }

    if (email) {
      where.user = { email };
    }

    const [reservers, totalCount] = await this.prisma.$transaction([
      this.prisma.reserver.findMany({
        where,
        skip,
        take,
        include: {
          platformAdmin: true,
          user: {
            include: {
              personalInfo: true,
            },
          },
        },
        orderBy: {
          createdAt: 'desc',
        },
      }),
      this.prisma.reserver.count({ where }),
    ]);

    return { reservers, totalCount };
  }
  //추가 예약자 목록 조회 (회원)
  async seeReserversByUser(
    { skip, take }: SeeReserversByUserArgs,
    userId: string,
  ) {
    const where: Prisma.ReserverWhereInput = {
      userId,
      isDelete: false,
    };

    const [reservers, totalCount] = await this.prisma.$transaction([
      this.prisma.reserver.findMany({
        where,
        skip,
        take,
        orderBy: {
          createdAt: 'desc',
        },
      }),
      this.prisma.reserver.count({
        where,
      }),
    ]);

    return {
      reservers,
      totalCount,
    };
  }
  //추가 예약자 상세 조회 (회원)
  async seeReserverDetailByUser(
    { id }: SeeReserverDetailByUserArgs,
    userId: string,
  ) {
    const reserver = await this.prisma.reserver.findFirst({
      where: { id, isDelete: false, userId },
    });

    if (!reserver) {
      throw new NotFoundException({
        message: '존재하지 않거나 삭제된 추가 예약자입니다.',
      });
    }

    return reserver;
  }
  //추가 예약자 생성 (회원)
  async createReserverByUser(
    {
      birth,
      email,
      gender,
      isForeigner,
      name,
      phone,
      relation,
    }: CreateReserverByUserArgs,
    userId: string,
  ) {
    const user = await this.prisma.user.findFirst({
      where: { id: userId },
      include: { personalInfo: true },
    });

    if (phone) {
      const [userPhoneCount, reserverPhoneCount] =
        await this.prisma.$transaction([
          this.prisma.user.count({
            where: {
              personalInfo: { phone },
            },
          }),

          this.prisma.reserver.count({
            where: {
              phone,
            },
          }),
        ]);
      if (userPhoneCount > 0 || reserverPhoneCount > 0) {
        throw new BadRequestException({
          message: '이미 사용중인 전화번호입니다.',
        });
      }
    }

    const now = new Date(moment().format('YYYY-MM-DD'));
    if (birth > now) {
      throw new BadRequestException({
        message: '생일은 오늘보다 이전만 선택할 수 있습니다.',
      });
    }
    const birthStr = moment(birth).format('YYYYMMDD');

    if (
      name === user.personalInfo.name &&
      moment(birth).format('YYYY-MM-DD') === user.personalInfo.birth
    ) {
      throw new BadRequestException({
        message:
          '본인의 이름과 생년월일이 같은\n추가 예약자는 생성할 수 없습니다.',
      });
    }

    await this.prisma.reserver.create({
      data: {
        birth: birthStr,
        email,
        gender,
        isForeigner,
        name,
        phone,
        relation,
        userId,
      },
    });
    return true;
  }
  //추가 예약자 목록 생성 (관리자)
  async createReserverByPlatformAdmin(
    {
      address,
      addressDetail,
      birth,
      email,
      gender,
      isForeigner,
      name,
      phone,
      zip,
      memo,
    }: CreateReserverByPlatformAdminArgs,
    platformAdminId: string,
  ) {
    if (phone) {
      const [userPhoneCount, reserverPhoneCount] =
        await this.prisma.$transaction([
          this.prisma.user.count({
            where: {
              personalInfo: { phone },
            },
          }),

          this.prisma.reserver.count({
            where: {
              phone,
            },
          }),
        ]);

      if (userPhoneCount > 0 || reserverPhoneCount > 0) {
        throw new BadRequestException({
          message: '이미 사용중인 전화번호입니다.',
        });
      }
    }

    const now = new Date(moment().format('YYYY-MM-DD'));
    if (birth > now) {
      throw new BadRequestException({
        message: '생일은 오늘보다 이전만 선택할 수 있습니다.',
      });
    }
    const birthStr = moment(birth).format('YYYYMMDD');

    await this.prisma.reserver.create({
      data: {
        birth: birthStr,
        email,
        gender,
        isForeigner,
        name,
        phone,
        relation: '본인',
        platformAdminId,
        address,
        addressDetail,
        zip,
        memo,
      },
    });
    return true;
  }
  //추가 예약자 삭제 (회원)
  async deleteReserverByUser({ id }: DeleteReserverByUserArgs, userId: string) {
    const reserver = await this.prisma.reserver.findFirst({
      where: { id, userId },
    });

    if (!reserver) {
      throw new NotFoundException({
        message: '존재하지 않는 추가 예약자입니다.',
      });
    }

    if (reserver.isDelete) {
      throw new BadRequestException({
        message: '이미 삭제된 추가 예약자입니다.',
      });
    }

    await this.prisma.reserver.update({
      data: {
        isDelete: true,
        phone: null,
      },
      where: {
        id,
      },
    });

    return true;
  }
  //추가 예약자 수정 (회원)
  async updateReserverByUser(
    {
      birth,
      email,
      gender,
      id,
      isForeigner,
      name,
      phone,
      relation,
    }: UpdateReserverByUserArgs,
    userId: string,
  ) {
    const user = await this.prisma.user.findFirst({
      where: { id: userId },
      include: { personalInfo: true },
    });
    const reserver = await this.prisma.reserver.findFirst({
      where: {
        id,
        userId,
        isDelete: false,
      },
    });

    if (!reserver) {
      throw new NotFoundException({
        message: '존재하지 않는 추가 예약자입니다.',
      });
    }

    const data: Prisma.ReserverUpdateInput = {};

    if (!isEmpty(email)) {
      data.email = email;
    }

    if (!isEmpty(phone)) {
      const [userPhoneCount, reserverPhoneCount] =
        await this.prisma.$transaction([
          this.prisma.user.count({
            where: {
              personalInfo: { phone },
            },
          }),

          this.prisma.reserver.count({
            where: {
              phone,
              NOT: { id },
            },
          }),
        ]);
      if (userPhoneCount > 0 || reserverPhoneCount > 0) {
        throw new BadRequestException({
          message: '이미 사용중인 전화번호입니다.',
        });
      }
      data.phone = phone;
    }

    if (!isEmpty(name)) {
      data.name = name;
    }

    if (!isEmpty(birth)) {
      const now = new Date(moment().format('YYYY-MM-DD'));
      if (birth > now) {
        throw new BadRequestException({
          message: '생일은 오늘보다 이전만 선택할 수 있습니다.',
        });
      }
      data.birth = moment(birth).format('YYYYMMDD');
    }

    if (!isEmpty(gender)) {
      data.gender = gender;
    }

    if (!isEmpty(relation)) {
      data.relation = relation;
    }

    if (!isEmpty(isForeigner)) {
      data.isForeigner = isForeigner;
    }

    if (
      name === user.personalInfo.name &&
      moment(birth).format('YYYY-MM-DD') === user.personalInfo.birth
    ) {
      throw new BadRequestException({
        message:
          '본인의 이름과 생년월일이 같은\n추가 예약자로 수정 할 수 없습니다.',
      });
    }

    await this.prisma.reserver.update({
      data,
      where: {
        id,
      },
    });

    return true;
  }
  //추가 예약자 삭제 (관리자)
  async deleteReserverByPlatformAdmin({
    id,
  }: DeleteReserverByPlatformAdminArgs) {
    const reserver = await this.prisma.reserver.findFirst({
      where: { id },
    });

    if (!reserver) {
      throw new NotFoundException({
        message: '존재하지 않는 추가 예약자입니다.',
      });
    }

    if (!reserver.platformAdminId) {
      throw new BadRequestException({
        message: '관리자가 생성한 추가 예약자만 삭제할 수 있습니다.',
      });
    }

    if (reserver.isDelete) {
      throw new BadRequestException({
        message: '이미 삭제된 추가 예약자입니다.',
      });
    }

    await this.prisma.reserver.update({
      data: {
        isDelete: true,
        email: null,
      },
      where: {
        id,
      },
    });

    return true;
  }
  //추가 예약자 목록 삭제 (관리자)
  async updateReserverByPlatformAdmin({
    address,
    addressDetail,
    birth,
    email,
    gender,
    id,
    isForeigner,
    name,
    phone,
    zip,
    memo,
  }: UpdateReserverByPlatformAdminArgs) {
    const reserver = await this.prisma.reserver.findFirst({
      where: {
        id,
        isDelete: false,
      },
    });

    if (!reserver) {
      throw new NotFoundException({
        message: '존재하지 않는 추가 예약자입니다.',
      });
    }

    if (!reserver.platformAdminId) {
      throw new BadRequestException({
        message: '관리자가 생성한 추가 예약자만 수정할 수 있습니다.',
      });
    }

    const data: Prisma.ReserverUpdateInput = {};

    if (!isEmpty(email)) {
      data.email = email;
    }

    if (!isEmpty(phone)) {
      const [userPhoneCount, reserverPhoneCount] =
        await this.prisma.$transaction([
          this.prisma.user.count({
            where: {
              personalInfo: { phone },
            },
          }),

          this.prisma.reserver.count({
            where: {
              phone,
              NOT: { id },
            },
          }),
        ]);
      if (userPhoneCount > 0 || reserverPhoneCount > 0) {
        throw new BadRequestException({
          message: '이미 사용중인 전화번호입니다.',
        });
      }
      data.phone = phone;
    }

    if (!isEmpty(name)) {
      data.name = name;
    }
    if (!isEmpty(memo)) {
      data.memo = memo;
    }

    if (!isEmpty(birth)) {
      const now = new Date(moment().format('YYYY-MM-DD'));
      if (birth > now) {
        throw new BadRequestException({
          message: '생일은 오늘보다 이전만 선택할 수 있습니다.',
        });
      }
      data.birth = moment(birth).format('YYYYMMDD');
    }

    if (!isEmpty(gender)) {
      data.gender = gender;
    }

    if (!isEmpty(isForeigner)) {
      data.isForeigner = isForeigner;
    }

    if (!isEmpty(zip)) {
      data.zip = zip;
    }

    if (!isEmpty(address)) {
      data.address = address;
    }

    if (!isEmpty(addressDetail)) {
      data.addressDetail = addressDetail;
    }

    if (reserver.userId) {
      const user = await this.prisma.user.findFirst({
        where: { id: reserver.userId },
        include: { personalInfo: true },
      });
      if (
        name === user.personalInfo.name &&
        moment(birth).format('YYYY-MM-DD') === user.personalInfo.birth
      ) {
        throw new BadRequestException({
          message:
            '예약자 본인의 이름과 생년월일이 같은\n추가 예약자로는  수정 할 수 없습니다.',
        });
      }
    }

    await this.prisma.reserver.update({
      data,
      where: {
        id,
      },
    });

    return true;
  }
  //비회원 개인정보 이용동의 알림톡 발송 - (관리자)
  async transferPrivacyBizmsg(
    { name, phone }: transferPrivacyBizmsgArgs,
    platformAdminId: string,
  ) {
    const existReserver = await this.prisma.reserver.count({
      where: { phone },
    });
    if (existReserver > 0) {
      throw new BadRequestException({
        message: '이미 존재 하는 사용자입니다.',
      });
    }

    await this.prisma.$transaction(async (tx) => {
      await tx.reserver.create({
        data: {
          name,
          phone,
          isAgree: null,
          platformAdmin: { connect: { id: platformAdminId } },
        },
      });
      const encUserInfo = await this.transferPrivacyBizmsgService.run({
        name,
        phone,
      });
      await this.ioredisService.set(
        `encUserInfo=${encUserInfo}`,
        Date.now(),
        86400,
      );
    });
    return true;
  }
  //비회원 개인정보 이용동의 알림톡 만기 여부 확인
  async seePrivacyBizmsgTtlCheck({
    encUserInfo,
  }: seePrivacyBizmsgTtlCheckArgs) {
    const replacedUserInfo = encUserInfo.replace(/\s/g, '+');

    const data = await this.ioredisService.get(
      `encUserInfo=${replacedUserInfo}`,
    );

    return !!data;
  }
  //비회원 개인정보 이용동의 여부 수정
  async updateReserverIsAgree({
    encUserInfo,
    isAgree,
  }: UpdateReserverIsAgreeArgs) {
    const replacedUserInfo = encUserInfo.replace(/\s/g, '+');
    const decUserInfo = this.rsaService.rsaDecryption(replacedUserInfo);
    const reserverInfo = JSON.parse(decUserInfo);
    const redisInfo = await this.ioredisService.get(
      `encUserInfo=${replacedUserInfo}`,
    );
    if (!redisInfo) {
      throw new NotFoundException({ message: '일치하는 정보가 없습니다.' });
    }

    const reserver = await this.prisma.reserver.findFirst({
      where: { phone: reserverInfo.phone, isDelete: false },
    });

    if (!reserver) {
      throw new NotFoundException({ message: '일치하는 정보가 없습니다.' });
    }

    await this.prisma.reserver.update({
      where: {
        id: +reserver.id,
      },
      data: {
        isAgree,
      },
    });

    return true;
  }
}
