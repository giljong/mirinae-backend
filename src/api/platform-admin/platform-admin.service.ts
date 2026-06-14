import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Prisma, PrismaClient } from '@prisma/client';
import { GoogleOtpService, PasswordService, PrismaService } from 'src/services';
import {
  CreateAccessTokenByPlatformAdminArgs,
  CreatePlatformAdminArgs,
  CreateOtpQrCodeArgs,
  DeletePlatformAdminArgs,
  SeePlatformAdminsByAdminArgs,
  UpdatePlatformAdminArgs,
  UpdateOtpSecretArgs,
  ValidateArgs,
  UpdatePasswordByPlatformAdminArgs,
  ValidatePlatformAdminArgs,
  DeleteOtpSecretByPlatformAdminArgs,
} from './dto/args';

@Injectable()
export class PlatformAdminService {
  private readonly prisma: PrismaClient;
  constructor(
    private readonly prismaService: PrismaService,
    private readonly passwordService: PasswordService,
    private readonly googleOtpService: GoogleOtpService,
    private readonly jwtService: JwtService,
  ) {
    this.prisma = this.prismaService.getInstance();
  }

  // 관리자 토큰 생성
  async createAccessTokenByPlatformAdmin({
    email,
    code,
  }: CreateAccessTokenByPlatformAdminArgs) {
    const platformAdmin = await this.prisma.platformAdmin.findFirst({
      where: {
        email,
        isDelete: false,
      },
      select: {
        id: true,
        platformAdminRoles: true,
        otpSecret: true,
        role: true,
      },
    });

    if (!platformAdmin) {
      throw new BadRequestException({
        message: '존재하지 않는 관리자입니다.',
      });
    }

    if (platformAdmin.platformAdminRoles.length < 1) {
      throw new BadRequestException({
        message: '권한설정이 안 된 계정입니다.',
      });
    }

    if (!platformAdmin.otpSecret) {
      throw new BadRequestException({
        message: 'OTP 설정이 안 된 계정입니다.',
      });
    }

    const isVerify = this.googleOtpService.verify(
      code,
      platformAdmin.otpSecret,
    );
    if (!isVerify) {
      throw new BadRequestException({
        message: '올바르지 않은 인증번호입니다.\n다시 시도해주시기 바랍니다.',
      });
    }

    const accessToken = this.jwtService.sign({
      id: platformAdmin.id,
      role: platformAdmin.role,
    });

    return accessToken;
  }

  // 관리자 검증
  async validatePlatformAdmin({ email, password }: ValidatePlatformAdminArgs) {
    const platformAdmin = await this.prisma.platformAdmin.findFirst({
      where: {
        email,
        isDelete: false,
      },
      select: {
        id: true,
        password: true,
        otpSecret: true,
      },
    });

    if (!platformAdmin) {
      throw new BadRequestException({
        message: '존재하지 않는 관리자입니다.',
      });
    }

    const isValidatePassword = await this.passwordService.validatePassword(
      password,
      platformAdmin.password,
    );

    if (!isValidatePassword) {
      throw new BadRequestException({
        message: '올바르지 않은 비밀번호입니다.',
      });
    }
    if (!platformAdmin.otpSecret) {
      const { url, secret } =
        await this.googleOtpService.createQRCodeURLAndSecret(email);

      return { url, otpSecret: secret };
    }
    return { url: '', otpSecret: '' };
  }

  // 로그인 관리자 OTP 설정
  async updateOtpSecretOnLogin({
    email,
    code,
    otpSecret,
  }: UpdateOtpSecretArgs) {
    const platformAdmin = await this.prisma.platformAdmin.findFirst({
      where: {
        email,
        isDelete: false,
      },
      select: {
        id: true,
        password: true,
        otpSecret: true,
        role: true,
      },
    });

    if (!platformAdmin) {
      throw new BadRequestException({ message: '존재하지 않는 계정입니다.' });
    }

    const isVerify = this.googleOtpService.verify(code, otpSecret);
    if (!isVerify) {
      throw new BadRequestException({
        message: '올바르지 않은 인증번호입니다.\n다시 시도해주시기 바랍니다.',
      });
    }

    await this.prisma.platformAdmin.update({
      where: {
        email,
      },
      data: {
        otpSecret,
      },
    });

    const accessToken = this.jwtService.sign({
      id: platformAdmin.id,
      role: platformAdmin.role,
    });

    return accessToken;
  }

  // 관리자 생성 (관리자)
  async createPlatformAdmin({
    email,
    password,
    name,
    phone,
    platformAdminRoleIds,
  }: CreatePlatformAdminArgs) {
    const platformAdminCount = await this.prisma.platformAdmin.count({
      where: {
        OR: [
          {
            email,
          },
          {
            phone,
          },
        ],
      },
    });

    if (platformAdminCount > 0) {
      throw new BadRequestException({
        message: '해당 이메일 또는 연락처로 가입한 계정이 이미 존재합니다.',
      });
    }

    const platformAdminRoleIdArr = platformAdminRoleIds.map((value) => ({
      id: value,
    }));

    const OR: Prisma.PlatformAdminRoleWhereUniqueInput[] = [
      ...platformAdminRoleIdArr,
    ];
    const platformAdminRoleCount = await this.prisma.platformAdminRole.count({
      where: {
        OR,
        NOT: {
          name: 'MASTER',
        },
      },
    });

    if (platformAdminRoleIds.length !== platformAdminRoleCount) {
      throw new BadRequestException({
        message: '올바르지 않은 권한 ID가 포함되어있습니다.',
      });
    }

    const hashedPassword = await this.passwordService.hashPassword(password);

    await this.prisma.platformAdmin.create({
      data: {
        email,
        password: hashedPassword,
        name,
        phone,
        platformAdminRoles: {
          connect: [...platformAdminRoleIdArr],
        },
      },
    });

    return true;
  }

  // 관리자 수정 (관리자)
  async updatePlatformAdmin({
    email,
    password,
    name,
    phone,
    platformAdminRoleIds,
  }: UpdatePlatformAdminArgs) {
    const platformAdmin = await this.prisma.platformAdmin.findFirst({
      where: {
        email,
        isDelete: false,
      },
      select: {
        platformAdminRoles: true,
      },
    });

    if (!platformAdmin) {
      throw new BadRequestException({
        message: '존재하지 않는 관리자입니다.',
      });
    }

    const data: Prisma.PlatformAdminUpdateInput = {};

    if (password) {
      const hashedPassword = await this.passwordService.hashPassword(password);

      data.password = hashedPassword;
    }

    if (name) {
      data.name = name;
    }

    if (phone) {
      const phoneCount = await this.prisma.platformAdmin.count({
        where: {
          phone,
          NOT: {
            email,
          },
        },
      });
      if (phoneCount > 0) {
        throw new BadRequestException({
          message: '다른 계정에서 사용중인 연락처입니다.',
        });
      }

      data.phone = phone;
    }

    if (platformAdminRoleIds && platformAdminRoleIds.length > 0) {
      const originPlatformAdminRoleIdArr = platformAdmin.platformAdminRoles.map(
        (value) => ({
          id: value.id,
        }),
      );
      const newPlatformAdminRoleIdArr = platformAdminRoleIds.map((value) => ({
        id: value,
      }));

      const OR: Prisma.PlatformAdminRoleWhereUniqueInput[] = [
        ...newPlatformAdminRoleIdArr,
      ];
      const platformAdminRoleCount = await this.prisma.platformAdminRole.count({
        where: {
          OR,
          NOT: {
            name: 'MASTER',
          },
        },
      });

      if (platformAdminRoleIds.length !== platformAdminRoleCount) {
        throw new BadRequestException({
          message: '올바르지 않은 권한 ID가 포함되어있습니다.',
        });
      }

      data.platformAdminRoles = {
        disconnect: [...originPlatformAdminRoleIdArr],
        connect: [...newPlatformAdminRoleIdArr],
      };
    }

    await this.prisma.platformAdmin.update({
      where: {
        email,
      },
      data,
    });

    return true;
  }

  // 관리자 삭제 (관리자)
  async deletePlatformAdmin({ email }: DeletePlatformAdminArgs) {
    const count = await this.prisma.platformAdmin.count({
      where: {
        email,
        isDelete: false,
        NOT: {
          platformAdminRoles: {
            some: { name: 'MASTER' },
          },
        },
      },
    });

    if (count !== 1) {
      throw new BadRequestException({
        message: '삭제할 수 없는 계정이거나, 존재하지 않는 계정입니다.',
      });
    }

    await this.prisma.platformAdmin.update({
      where: { email },
      data: {
        email: null,
        phone: null,
        isDelete: true,
      },
    });

    return true;
  }

  // 관리자 OTP QR Code 생성
  async createOtpQrCode({ email }: CreateOtpQrCodeArgs) {
    const { url, secret } =
      await this.googleOtpService.createQRCodeURLAndSecret(email);

    return { url, otpSecret: secret };
  }

  // 관리자 OTP Secret 업데이트
  async updateOtpSecret({ email, code, otpSecret }: UpdateOtpSecretArgs) {
    const count = await this.prisma.platformAdmin.count({
      where: { email, isDelete: false },
    });

    if (count < 1) {
      throw new BadRequestException({ message: '존재하지 않는 계정입니다.' });
    }

    const isVerify = this.googleOtpService.verify(code, otpSecret);
    if (!isVerify) {
      throw new BadRequestException({
        message: '올바르지 않은 인증번호입니다.\n다시 시도해주시기 바랍니다.',
      });
    }

    await this.prisma.platformAdmin.update({
      where: {
        email,
      },
      data: {
        otpSecret,
      },
    });

    return true;
  }

  // 관리자 OTP 삭제
  async deleteOtpSecretByPlatformAdmin({
    email,
  }: DeleteOtpSecretByPlatformAdminArgs) {
    const count = await this.prisma.platformAdmin.count({
      where: {
        email,
        isDelete: false,
      },
    });
    if (count < 1) {
      throw new BadRequestException({ message: '존재하지 않는 계정입니다.' });
    }

    await this.prisma.platformAdmin.update({
      data: {
        otpSecret: null,
      },
      where: {
        email,
      },
    });

    return true;
  }

  // 비밀번호 변경 (관리자)
  async updatePasswordByPlatformAdmin(
    { currentPassword, newPassword }: UpdatePasswordByPlatformAdminArgs,
    adminId: string,
    adminPassword: string,
  ) {
    const isValidatePassword = await this.passwordService.validatePassword(
      currentPassword,
      adminPassword,
    );

    if (!isValidatePassword) {
      throw new BadRequestException({
        message: '현재 비밀번호가 올바르지 않습니다.',
      });
    }

    const hashedPassword = await this.passwordService.hashPassword(newPassword);

    await this.prisma.platformAdmin.update({
      data: {
        password: hashedPassword,
      },
      where: {
        id: adminId,
      },
    });

    return true;
  }

  // platform-admin-strategy validate
  async validate({ id, role }: ValidateArgs) {
    const platformAdmin = await this.prisma.platformAdmin.findFirst({
      where: { id, role, isDelete: false },
      include: {
        platformAdminRoles: true,
      },
    });

    if (!platformAdmin) {
      throw new UnauthorizedException({
        message: '접근 권한이 없습니다.',
      });
    }

    return platformAdmin;
  }

  // 관리자 목록 조회 (관리자)
  async seePlatformAdminsByAdmin({
    searchWord,
    skip,
    take,
  }: SeePlatformAdminsByAdminArgs) {
    const where: Prisma.PlatformAdminWhereInput = { isDelete: false };

    if (searchWord) {
      where.OR = [
        {
          email: { contains: searchWord },
        },
        {
          name: { contains: searchWord },
        },
        {
          phone: { contains: searchWord },
        },
      ];
    }

    const [platformAdmins, totalCount] = await this.prisma.$transaction([
      this.prisma.platformAdmin.findMany({
        where,
        take,
        skip,
        orderBy: { createdAt: 'desc' },
        include: { platformAdminRoles: true },
      }),
      this.prisma.platformAdmin.count({ where }),
    ]);

    return { platformAdmins, totalCount };
  }
}
