import { HttpService } from '@nestjs/axios';
import {
  BadRequestException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  Prisma,
  User,
  LoginKind as LoginKindClient,
  PrismaClient,
} from '@prisma/client';
import { CounselStatusType, LoginKind } from 'src/models';
import { FileService, PasswordService, PrismaService } from 'src/services';
import { IamportService } from '../iamport/iamport.service';
import {
  CancelUserWithdrawalByAdminArgs,
  CreateAccessTokenByUserArgs,
  CreateUserArgs,
  DeleteUserByUserArgs,
  DeleteUserEnterpriseCodeByPlatformAdminArgs,
  FindUserEmailArgs,
  FindUserPasswordArgs,
  SeeUserDetailByAdminArgs,
  SeeUsersByAdminArgs,
  SeeUsersStatsByPlatformAdminArgs,
  TransferReserverCounselArgs,
  UpdatePasswordByUserArgs,
  UpdateUserAddressByAdminArgs,
  UpdateUserInfoByUserArgs,
  ValidateArgs,
} from './dto/args';
import {
  AppleSignInService,
  AppleSignUpService,
  EmailSignInService,
  EmailSignUpService,
  FacebookSignInService,
  FacebookSignUpService,
  GoogleSignInService,
  GoogleSignUpService,
  KakaoSignInService,
  KakaoSignUpService,
  NaverSignInService,
  NaverSignUpService,
} from './services';
import * as moment from 'moment';

@Injectable()
export class UserService {
  private readonly prisma: PrismaClient;
  constructor(
    private readonly prismaService: PrismaService,
    private readonly passwordService: PasswordService,
    private readonly configService: ConfigService,
    private readonly fileService: FileService,
    private readonly iamportService: IamportService,
    private readonly emailSignInService: EmailSignInService,
    private readonly naverSignInService: NaverSignInService,
    private readonly facebookSignInService: FacebookSignInService,
    private readonly kakaoSignInService: KakaoSignInService,
    private readonly googleSignInService: GoogleSignInService,
    private readonly appleSignInService: AppleSignInService,
    private readonly emailSignUpService: EmailSignUpService,
    private readonly naverSignUpService: NaverSignUpService,
    private readonly facebookSignUpService: FacebookSignUpService,
    private readonly kakaoSignUpService: KakaoSignUpService,
    private readonly googleSignUpService: GoogleSignUpService,
    private readonly appleSignUpService: AppleSignUpService,
    private readonly httpService: HttpService,
  ) {
    this.prisma = this.prismaService.getInstance();
  }

  loginKindConverter(kind: LoginKind | LoginKindClient) {
    switch (kind) {
      case LoginKind.EMAIL:
        return '이메일';
      case LoginKind.KAKAO:
        return '카카오';
      case LoginKind.APPLE:
        return '애플';
      case LoginKind.FACEBOOK:
        return '페이스북';
      case LoginKind.GOOGLE:
        return '구글';
      case LoginKind.NAVER:
        return '네이버';
      default:
        throw new BadRequestException({
          message: '존재하지 않는 로그인 종류 입니다.',
        });
    }
  }

  // 회원 토큰 생성
  async createAccessTokenByUser({
    kind,
    email,
    password,
    socialToken,
  }: CreateAccessTokenByUserArgs) {
    let accessToken;
    switch (kind) {
      case LoginKind.EMAIL:
        accessToken = await this.emailSignInService.run({
          kind,
          email,
          password,
        });
        break;

      case LoginKind.KAKAO:
        accessToken = await this.kakaoSignInService.run({
          kind,
          socialToken,
        });
        break;

      // case LoginKind.NAVER:
      //   accessToken = await this.naverSignInService.run({
      //     kind,
      //     email,
      //     socialLoginId,
      //   });
      //   break;

      // case LoginKind.FACEBOOK:
      //   accessToken = await this.facebookSignInService.run({
      //     kind,
      //     email,
      //     socialLoginId,
      //   });
      //   break;

      // case LoginKind.GOOGLE:
      //   accessToken = await this.googleSignInService.run({
      //     kind,
      //     email,
      //     socialLoginId,
      //   });
      //   break;

      // case LoginKind.APPLE:
      //   accessToken = await this.appleSignInService.run({
      //     kind,
      //     email,
      //     socialLoginId,
      //   });
      //   break;

      default:
        throw new BadRequestException({
          message: '로그인 종류가 올바르지 않습니다.',
        });
    }

    return accessToken;
  }

  // 회원 생성
  async createUser({
    kind,
    email,
    password,
    impUid,
    socialToken,
  }: CreateUserArgs) {
    switch (kind) {
      case LoginKind.EMAIL:
        return await this.emailSignUpService.run({
          kind,
          email,
          password,
          impUid,
        });

      case LoginKind.KAKAO:
        return await this.kakaoSignUpService.run({
          kind,
          impUid,
          socialToken,
        });

      // case LoginKind.NAVER:
      //   await this.naverSignUpService.run({
      //     kind,
      //     email,
      //     impUid,
      //     socialLoginId,
      //   });
      //   break;

      // case LoginKind.FACEBOOK:
      //   await this.facebookSignUpService.run({
      //     kind,
      //     email,
      //     impUid,
      //     socialLoginId,
      //   });
      //   break;

      // case LoginKind.GOOGLE:
      //   await this.googleSignUpService.run({
      //     kind,
      //     email,
      //     impUid,
      //     socialLoginId,
      //   });
      //   break;

      // case LoginKind.APPLE:
      //   await this.appleSignUpService.run({
      //     kind,
      //     email,
      //     impUid,
      //     socialLoginId,
      //   });
      //   break;

      default:
        throw new BadRequestException({
          message: '로그인 종류가 올바르지 않습니다.',
        });
    }

    // return true;
  }

  // 추가 예약자 상담 불러오기
  async transferReserverCounsel({ email }: TransferReserverCounselArgs) {
    const user = await this.prisma.user.findFirst({
      where: { isDelete: false, email },
      include: { personalInfo: true, counsels: true },
    });
    if (!user) {
      throw new NotFoundException({
        message: '존재하지 않거나 이미 탈퇴한 회원입니다.',
      });
    }
    const reserver = await this.prisma.reserver.findFirst({
      where: {
        name: user.personalInfo.name,
        phone: user.personalInfo.phone,
        birth: user.personalInfo.birth.replace(/-/g, ''),
      },
      include: {
        counsels: true,
      },
    });
    if (!reserver) {
      throw new BadRequestException({
        message: '회원정보와 일치하는 추가 예약자가 존재하지 않습니다.',
      });
    }

    const transactionArr = [];
    const updateData: Prisma.ReserverUpdateInput = {
      isDelete: true,
      phone: null,
    };

    if (reserver.counsels.length > 0) {
      transactionArr.push(
        this.prisma.user.update({
          where: { id: user.id },
          data: {
            counsels: { connect: reserver.counsels.map((v) => ({ id: v.id })) },
          },
        }),
      );
      updateData.counsels = {
        disconnect: reserver.counsels.map((v) => ({ id: v.id })),
      };
    }

    transactionArr.push(
      this.prisma.reserver.update({
        where: { id: reserver.id },
        data: updateData,
      }),
    );

    await this.prisma.$transaction([...transactionArr]);

    return true;
  }

  // 아이디 찾기
  async findUserEmail({ impUid }: FindUserEmailArgs) {
    const authInfo = await this.iamportService.getAuthInfoByImpUid(impUid);

    if (!authInfo.certified) {
      throw new BadRequestException({
        message: '인증되지 않는 정보입니다.\n다시 시도해주시기 바랍니다.',
      });
    }

    const user = await this.prisma.user.findFirst({
      where: {
        personalInfo: { name: authInfo.name, phone: authInfo.phone },
        uniqueKey: authInfo.uniqueKey,
        isDelete: false,
      },
    });

    if (!user) {
      throw new BadRequestException({
        message: '존재하지 않는 계정입니다.\n입력한 정보를 다시 확인 해주세요.',
      });
    }

    if (user.kind === LoginKind.EMAIL) {
      return user.email;
    } else {
      throw new BadRequestException({
        message: `${this.loginKindConverter(
          user.kind,
        )}(으)로 가입한 회원 입니다.\n해당 플랫폼의 간편 로그인을 이용하세요.`,
      });
    }
  }

  // 비밀번호 찾기
  async findUserPassword({ email, impUid, password }: FindUserPasswordArgs) {
    const authInfo = await this.iamportService.getAuthInfoByImpUid(impUid);

    if (!authInfo.certified) {
      throw new BadRequestException({
        message: '인증되지 않는 정보입니다.\n다시 시도해주시기 바랍니다.',
      });
    }

    const user = await this.prisma.user.findFirst({
      where: {
        email,
        personalInfo: { name: authInfo.name, phone: authInfo.phone },
        uniqueKey: authInfo.uniqueKey,
        isDelete: false,
      },
    });

    if (!user) {
      throw new BadRequestException({
        message: '존재하지 않는 계정입니다.\n입력한 정보를 다시 확인 해주세요.',
      });
    }

    if (user.kind === 'KAKAO') {
      throw new BadRequestException({
        message:
          '카카오로 가입한 계정이 존재합니다.\n카카오 계정을 확인해주세요.',
      });
    }

    // if (user.kind === 'FACEBOOK') {
    //   throw new BadRequestException({
    //     message:
    //       '페이스북으로 가입한 계정이 존재합니다.\n페이스북 계정을 확인해주세요.',
    //   });
    // }

    // if (user.kind === 'GOOGLE') {
    //   throw new BadRequestException({
    //     message: '구글로 가입한 계정이 존재합니다.\n구글 계정을 확인해주세요.',
    //   });
    // }

    // if (user.kind === 'NAVER') {
    //   throw new BadRequestException({
    //     message:
    //       '네이버로 가입한 계정이 존재합니다.\n네이버 계정을 확인해주세요.',
    //   });
    // }

    const hashedPassword = await this.passwordService.hashPassword(password);

    await this.prisma.user.update({
      where: {
        id: user.id,
      },
      data: {
        password: hashedPassword,
        impUid,
      },
    });

    return true;
  }

  // 비밀번호 변경 (회원)
  async updatePasswordByUser(
    { currentPassword, newPassword }: UpdatePasswordByUserArgs,
    userId: string,
    userPassword: string,
    kind: LoginKind,
  ) {
    if (kind !== LoginKind.EMAIL) {
      throw new BadRequestException({
        message: '비밀번호 변경이 불가능한 계정입니다.',
      });
    }

    const isValidatePassword = await this.passwordService.validatePassword(
      currentPassword,
      userPassword,
    );

    if (!isValidatePassword) {
      throw new BadRequestException({
        message: '현재 비밀번호가 올바르지 않습니다.',
      });
    }

    const hashedPassword = await this.passwordService.hashPassword(newPassword);

    await this.prisma.user.update({
      where: { id: userId },
      data: {
        password: hashedPassword,
      },
    });

    return true;
  }

  // 회원탈퇴
  async deleteUserByUser(
    { withdrawalCategoryId }: DeleteUserByUserArgs,
    userId: string,
  ) {
    const [withdrawalCategoryCount, user] = await this.prisma.$transaction([
      this.prisma.withdrawalCategory.count({
        where: { id: withdrawalCategoryId },
      }),
      this.prisma.user.findUnique({ where: { id: userId } }),
    ]);

    if (withdrawalCategoryCount < 1) {
      throw new NotFoundException({
        message: '존재하지 않는 탈퇴 사유 입니다.',
      });
    }

    if (!user) {
      throw new NotFoundException({
        message: '존재하지 않는 회원 입니다.',
      });
    }

    if (user.isDelete) {
      throw new BadRequestException({
        message: '이미 탈퇴한 회원 입니다.',
      });
    }

    await this.prisma.user.update({
      where: { id: userId },
      data: {
        isDelete: true,
        withdrawalCategoryId,
        deletedAt: new Date(),
        reservers: {
          updateMany: { data: { isDelete: true }, where: { userId } },
        },
      },
    });

    return true;
  }

  // 탈퇴 철회(관리자)
  async cancelUserWithdrawalByAdmin({ id }: CancelUserWithdrawalByAdminArgs) {
    const user = await this.prisma.user.findUnique({ where: { id } });

    if (!user) {
      throw new NotFoundException({
        message: '존재하지 않는 회원 입니다.',
      });
    }

    if (!user.isDelete) {
      throw new BadRequestException({ message: '탈퇴하지 않은 회원 입니다.' });
    }

    if (!user.deletedAt) {
      throw new BadRequestException({
        message: '탈퇴 일자가 존재하지 않습니다.',
      });
    }

    const appliedDeletedAt = new Date(
      moment(user.deletedAt).add(30, 'days').format(),
    );

    if (appliedDeletedAt < new Date()) {
      throw new BadRequestException({
        message: '탈퇴 후 30일이 지난 회원 이므로 철회가 불가능 합니다.',
      });
    }

    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        isDelete: false,
        deletedAt: null,
        withdrawalCategory: { disconnect: true },
      },
    });

    return true;
  }

  // 내 정보 조회
  async seeMyInfoByUser(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      include: {
        personalInfo: { include: { enterprise: true } },
        counsels: true,
        reviews: { where: { isDelete: false } },
        enterpriseCodes: true,
        favorites: true,
        reservers: { where: { isDelete: false }, include: { counsels: true } },
        gifticons: { where: { expiredAt: { lte: new Date() }, usedAt: null } },
      },
    });

    const now = new Date();

    // 사용 가능한 기업 추천 코드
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

    // 상담취소/예약취소 가 아닌 상담
    const filtereds = user.counsels.filter(
      (i) =>
        i.latestCounselStatusType !== CounselStatusType.CANCEL &&
        i.latestCounselStatusType !== CounselStatusType.CANCEL_RESERVATION,
    );

    const reserverCounselCount = user.reservers.reduce(
      (p, c) => (p += c.counsels.length),
      0,
    );
    const reservationCount = filtereds.length + reserverCounselCount;
    const reviewCount = user.reviews.length;
    const reserverCount = user.reservers.length;
    const favoriteCount = user.favorites.length;
    const gifticonCount = user.gifticons.length ?? 0;

    return {
      ...user,
      reservationCount,
      reviewCount,
      reserverCount,
      favoriteCount,
      gifticonCount,
      usableEnterpriseCode: usableEnterpriseCode?.code ?? null,
      enterpriseName: user.personalInfo.enterprise?.name ?? null,
      basicMoney: user.personalInfo.basicMoney ?? null,
    };
  }

  // 회원 목록 조회 (관리자)
  async seeUsersByAdmin({ take, skip, searchWord }: SeeUsersByAdminArgs) {
    const where: Prisma.UserWhereInput = { isDelete: false };

    if (searchWord) {
      where.OR = [
        { email: { contains: searchWord } },
        {
          personalInfo: {
            OR: [
              { name: { contains: searchWord } },
              { phone: { contains: searchWord } },
            ],
          },
        },
      ];
    }

    const [baseUsers, totalCount] = await this.prisma.$transaction([
      this.prisma.user.findMany({
        where,
        take,
        skip,
        include: {
          personalInfo: { include: { enterprise: true } },
          reservers: true,
          counsels: true,
        },
        orderBy: {
          createdAt: 'desc',
        },
      }),
      this.prisma.user.count({ where }),
    ]);

    const users = baseUsers.map((user) => {
      let [isEnterprise, enterpriseName, counselCount, paymentCount] = [
        false,
        null,
        0,
        0,
      ];

      if (user.personalInfo.enterprise) {
        isEnterprise = true;
        enterpriseName = user.personalInfo.enterprise.name;
      }

      if (user.counsels.length > 0) {
        counselCount = user.counsels.length;

        paymentCount = user.counsels.filter(
          (counsel) =>
            counsel.latestCounselStatusType ===
            CounselStatusType.CHECKUP_COMPLETE,
        ).length;
      }

      return {
        ...user,
        isEnterprise,
        enterpriseName,
        counselCount,
        paymentCount,
      };
    });

    return { users, totalCount };
  }

  // 회원 상세 조회 (관리자)
  async seeUserDetailByAdmin({ email }: SeeUserDetailByAdminArgs) {
    const user = await this.prisma.user.findFirst({
      where: {
        email,
        isDelete: false,
      },
      include: {
        personalInfo: { include: { enterprise: true } },
        enterpriseCodes: {
          where: {
            startedAt: { lte: new Date() },
            endedAt: { gt: new Date() },
          },
          include: { enterprise: true },
        },
        counsels: {
          include: { counselStatus: { take: 1, orderBy: { id: 'desc' } } },
        },
      },
    });

    if (!user) {
      throw new BadRequestException({ message: '존재하지 않는 회원입니다.' });
    }

    const enterprise = user.personalInfo.enterprise;

    let [
      isEnterprise,
      enterpriseName,
      validEnterpriseCode,
      validEnterpriseCodeStartedAt,
      validEnterpriseCodeEndedAt,
    ] = [false, null, null, null, null];

    if (enterprise) {
      isEnterprise = true;
      enterpriseName = enterprise.name;

      if (user.enterpriseCodes.length > 0) {
        // 사용 가능한 기업 코드
        const enterpriseCodeCheck = user.enterpriseCodes
          // 유효기간 내 기업 코드가 있으면서
          .filter((code) => code.enterpriseId === enterprise.id)
          .find(
            (i) =>
              // 상담이 없거나
              !user.counsels ||
              user.counsels.length < 1 ||
              // 상담이 있는데
              // 검진 완료가 아닐 경우
              user.counsels.findIndex(
                (v) =>
                  v.enterpriseCodeId === i.id &&
                  v.latestCounselStatusType !== CounselStatusType.CANCEL &&
                  v.latestCounselStatusType !==
                    CounselStatusType.CANCEL_RESERVATION,
              ) < 0,
          );

        if (enterpriseCodeCheck) {
          validEnterpriseCode = enterpriseCodeCheck.code;
          validEnterpriseCodeStartedAt = enterpriseCodeCheck.startedAt;
          validEnterpriseCodeEndedAt = enterpriseCodeCheck.endedAt;
        }
      }
    }

    return {
      ...user,
      isEnterprise,
      enterpriseName,
      validEnterpriseCode,
      validEnterpriseCodeStartedAt,
      validEnterpriseCodeEndedAt,
    };
  }

  // 회원 정보 수정 (회원)
  async updateUserInfoByUser(
    { impUid, zip, address, addressDetail }: UpdateUserInfoByUserArgs,
    userId: string,
  ) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { personalInfo: { select: { name: true, phone: true } } },
    });

    const data: Prisma.UserUpdateInput = { personalInfo: { update: {} } };

    if (impUid) {
      const authInfo = await this.iamportService.getAuthInfoByImpUid(impUid);

      if (!authInfo.certified) {
        throw new BadRequestException({
          message: '인증되지 않는 정보입니다.\n다시 시도해주시기 바랍니다.',
        });
      }

      if (
        user.uniqueKey !== authInfo.uniqueKey ||
        user.personalInfo.name !== authInfo.name
      ) {
        throw new BadRequestException({
          message: '회원 정보와 일치하지 않는 전화번호 입니다.',
        });
      }

      if (user.personalInfo.phone !== authInfo.phone) {
        data.impUid = impUid;
        data.personalInfo.update.phone = authInfo.phone;
      }
    }

    if (zip && address && addressDetail) {
      data.personalInfo.update.zip = zip;
      data.personalInfo.update.address = address;
      data.personalInfo.update.addressDetail = addressDetail;
    }

    await this.prisma.user.update({
      where: {
        id: userId,
      },
      data,
    });

    return true;
  }

  // 회원 정보 수정 (관리자)
  async updateUserAddressByAdmin({
    email,
    zip,
    address,
    addressDetail,
  }: UpdateUserAddressByAdminArgs) {
    const user = await this.prisma.user.findFirst({
      where: { email, isDelete: false },
    });

    if (!user) {
      throw new NotFoundException({ message: '존재하지 않는 회원 입니다.' });
    }

    await this.prisma.user.update({
      where: {
        id: user.id,
      },
      data: { personalInfo: { update: { zip, address, addressDetail } } },
    });

    return true;
  }

  async deleteUserEnterpriseCodeByPlatformAdmin({
    userCodeInfos,
  }: DeleteUserEnterpriseCodeByPlatformAdminArgs) {
    const now = new Date();

    const users = await this.prisma.$transaction(
      userCodeInfos
        .filter((v) => v.enterpriseCode.length > 0)
        .map((v) => {
          return this.prisma.user.findFirst({
            where: {
              email: v.email,
              isDelete: false,
            },
            include: {
              personalInfo: true,
              enterpriseCodes: {
                where: {
                  startedAt: { lte: now },
                  endedAt: { gt: now },
                },
              },
              counsels: {
                include: { counselStatus: { orderBy: { id: 'desc' } } },
              },
            },
          });
        }),
    );

    const transactionArr = [];

    users.forEach((user) => {
      if (!user) {
        throw new BadRequestException({
          message: '존재하지 않는 회원이거나 탈퇴한 회원입니다.',
        });
      }

      if (!user.enterpriseCodes) {
        throw new BadRequestException({
          message:
            '존재하지 않는 추천코드이거나 유효기간이 지난 추천코드입니다.',
        });
      }
      const idx = userCodeInfos.findIndex(
        (codeInfo) => codeInfo.email === user.email,
      );
      transactionArr.push(
        this.prisma.user.update({
          data: {
            enterpriseCodes: {
              disconnect: { code: userCodeInfos[idx].enterpriseCode },
            },
          },
          where: {
            id: user.id,
          },
        }),
      );
    });
    await this.prisma.$transaction([...transactionArr]);
    return true;
  }

  // user-strategy validate
  async validate({ id, role }: ValidateArgs): Promise<User> {
    const user = await this.prisma.user.findFirst({
      where: { id, role, isDelete: false },
    });

    if (!user) {
      throw new UnauthorizedException({
        message: '접근 권한이 없습니다.',
      });
    }

    return user;
  }

  async seeUsersStatsByPlatformAdmin({
    referDate,
  }: SeeUsersStatsByPlatformAdminArgs) {
    const registered = await this.prisma.user.count({
      where: { isDelete: false, createdAt: { lt: referDate } },
    });

    const unregistered = await this.prisma.reserver.count({
      where: { isDelete: false, createdAt: { lt: referDate } },
    });

    const enterpriseRegistered = await this.prisma.user.count({
      where: {
        personalInfo: { enterpriseId: { not: null } },
        isDelete: false,
        createdAt: { lt: referDate },
      },
    });

    const enterpriseUnregistered = await this.prisma.personalInfo.findMany({
      where: { enterpriseId: { not: null }, createdAt: { lt: referDate } },
      select: { user: { select: { personalInfoId: true } } },
    });
    const enterpriseUnregisteredCount = enterpriseUnregistered.filter(
      (v) => v.user === null,
    ).length;
    const totalCount = registered + unregistered + enterpriseUnregisteredCount;

    return {
      totalCount: totalCount,
      registerCount: registered,
      unregisterCount: unregistered,
      enterpriseRegisterCount: enterpriseRegistered,
      enterpriseUnregisterCount: enterpriseUnregisteredCount,
    };
  }
}
