import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Prisma, PrismaClient } from '@prisma/client';
import { Corporation } from 'src/models';
import { PasswordService, PrismaService } from 'src/services';
import {
  CreateAccessTokenByCorporationArgs,
  CreateCorporationArgs,
  DeleteCorporationArgs,
  SeeCorporationsArgs,
  UpdateCorporationArgs,
  UpdatePasswordByCorporationArgs,
  ValidateArgs,
} from './dto/args';

@Injectable()
export class CorporationService {
  private readonly prisma: PrismaClient;

  constructor(
    private readonly prismaService: PrismaService,
    private readonly passwordService: PasswordService,
    private readonly jwtService: JwtService,
  ) {
    this.prisma = this.prismaService.getInstance();
  }

  // 법인 목록 조회
  async seeCorporations({ take, skip, searchWord }: SeeCorporationsArgs) {
    const where: Prisma.CorporationWhereInput = {
      name: searchWord ? { contains: searchWord } : undefined,
      representative: searchWord ? { contains: searchWord } : undefined,
      representativePhone: searchWord ? { contains: searchWord } : undefined,
      isDelete: false,
    };

    const [corporations, totalCount] = await this.prisma.$transaction([
      this.prisma.corporation.findMany({
        where,
        take,
        skip,
        orderBy: { id: 'desc' },
      }),
      this.prisma.corporation.count({ where }),
    ]);
    console.log({ corporations });
    return {
      corporations,
      totalCount,
    };
  }

  // 법인 생성 (관리자)
  async createCorporation({
    loginId,
    corporateNumber,
    name,
    zip,
    address,
    addressDetail,
    representative,
    representativePhone,
  }: CreateCorporationArgs) {
    const [corporateNumberCount, loginIdCount] = await Promise.all([
      this.prisma.corporation.count({ where: { corporateNumber } }),
      this.prisma.corporation.count({ where: { loginId } }),
    ]);

    if (corporateNumberCount > 0) {
      throw new BadRequestException({
        message: '이미 존재하는 법인 입니다.',
      });
    }

    if (loginIdCount > 0) {
      throw new BadRequestException({
        message: '이미 존재하는 법인 ID 입니다.',
      });
    }

    // CHECK: 초기 비밀번호 체크
    const hashedPassword = await this.passwordService.hashPassword(
      corporateNumber,
    );

    await this.prisma.corporation.create({
      data: {
        loginId,
        corporateNumber,
        password: hashedPassword,
        name,
        zip,
        address,
        addressDetail,
        representative,
        representativePhone,
      },
    });

    return true;
  }

  // 법인 수정 (관리자)
  async updateCorporation({
    loginId,
    corporateNumber,
    name,
    zip,
    address,
    addressDetail,
    representative,
    representativePhone,
  }: UpdateCorporationArgs) {
    const corporation = await this.prisma.corporation
      .findFirstOrThrow({
        where: {
          loginId,
          isDelete: false,
        },
      })
      .catch(() => {
        throw new BadRequestException({
          message: '존재하지 않는 법인 입니다.',
        });
      });

    if (corporation.corporateNumber !== corporateNumber) {
      const corporateNumberCount = await this.prisma.corporation.count({
        where: { corporateNumber },
      });

      if (corporateNumberCount > 0) {
        throw new BadRequestException({
          message: '이미 존재하는 법인 입니다.',
        });
      }
    }

    await this.prisma.corporation.update({
      where: {
        loginId,
      },
      data: {
        corporateNumber,
        name,
        zip,
        address,
        addressDetail,
        representative,
        representativePhone,
      },
    });

    return true;
  }

  // 법인 삭제 (관리자)
  async deleteCorporation({ loginId }: DeleteCorporationArgs) {
    await this.prisma.corporation
      .findFirstOrThrow({ where: { loginId, isDelete: false } })
      .catch(() => {
        throw new BadRequestException({
          message: '존재하지 않는 법인 입니다.',
        });
      });

    await this.prisma.corporation.update({
      where: {
        loginId,
      },
      data: { isDelete: true },
    });

    return true;
  }

  // 법인 로그인
  async createAccessTokenByCorporation({
    loginId,
    password,
  }: CreateAccessTokenByCorporationArgs) {
    const corporation = await this.prisma.corporation.findFirst({
      where: {
        loginId,
        isDelete: false,
      },
    });

    if (!corporation) {
      throw new BadRequestException({
        message: '존재하지 않거나 탈퇴한 회원 입니다.',
      });
    }

    const isValidatePassword = await this.passwordService.validatePassword(
      password,
      corporation.password,
    );

    if (!isValidatePassword) {
      throw new BadRequestException({
        message: '올바르지 않은 비밀번호입니다.',
      });
    }

    const accessToken = this.jwtService.sign({
      id: corporation.id,
    });

    return accessToken;
  }

  // 비밀번호 변경 (법인)
  async updatePasswordByCorporation(
    { currentPassword, newPassword }: UpdatePasswordByCorporationArgs,
    corporationId: string,
    corporationPassword: string,
  ) {
    const isValidatePassword = await this.passwordService.validatePassword(
      currentPassword,
      corporationPassword,
    );

    if (!isValidatePassword) {
      throw new BadRequestException({
        message: '현재 비밀번호가 올바르지 않습니다.',
      });
    }

    const hashedPassword = await this.passwordService.hashPassword(newPassword);

    await this.prisma.corporation.update({
      where: { id: corporationId },
      data: {
        password: hashedPassword,
      },
    });

    return true;
  }

  // corporation-strategy validate
  async validate({ loginId }: ValidateArgs): Promise<Corporation> {
    const corporation = await this.prisma.corporation.findFirst({
      where: { loginId, isDelete: false },
    });

    if (!corporation) {
      throw new UnauthorizedException({
        message: '접근 권한이 없습니다.',
      });
    }

    return corporation;
  }
}
