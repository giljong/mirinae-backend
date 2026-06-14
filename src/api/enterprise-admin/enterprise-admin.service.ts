import {
  BadRequestException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Prisma, PrismaClient } from '@prisma/client';
import { PasswordService, PrismaService } from 'src/services';
import {
  CreateAccessTokenByEnterpriseAdminArgs,
  CreateEnterpriseAdminArgs,
  DeleteEnterpriseAdminArgs,
  SeeEnterpriseAdminsByAdminArgs,
  UpdateEnterpriseAdminArgs,
  ValidateArgs,
} from './dto/args';

@Injectable()
export class EnterpriseAdminService {
  private readonly prisma: PrismaClient;
  constructor(
    private readonly prismaService: PrismaService,
    private readonly passwordService: PasswordService,
    private readonly jwtService: JwtService,
  ) {
    this.prisma = this.prismaService.getInstance();
  }

  // enterprise-admin-strategy validate
  async validate({ id, role }: ValidateArgs) {
    const enterpriseAdmin = await this.prisma.enterpriseAdmin.findFirst({
      where: { id, role, isDelete: false },
      include: {
        enterprise: true,
      },
    });

    if (!enterpriseAdmin || !enterpriseAdmin.enterprise) {
      throw new UnauthorizedException({
        message: '접근 권한이 없습니다.',
      });
    }

    if (enterpriseAdmin.enterprise.isDelete) {
      throw new BadRequestException({
        message: '제휴가 끝난 기업의 관리자 입니다.',
      });
    }

    return enterpriseAdmin;
  }

  // 기업 관리자 토큰 생성
  async createAccessTokenByEnterpriseAdmin({
    email,
    password,
  }: CreateAccessTokenByEnterpriseAdminArgs) {
    const enterpriseAdmin = await this.prisma.enterpriseAdmin.findFirst({
      where: {
        email,
        isDelete: false,
      },
      select: {
        id: true,
        password: true,
        role: true,
        enterprise: true,
      },
    });

    if (!enterpriseAdmin) {
      throw new BadRequestException({
        message: '존재하지 않는 관리자입니다.',
      });
    }

    if (!enterpriseAdmin.enterprise || enterpriseAdmin.enterprise.isDelete) {
      throw new BadRequestException({
        message: '제휴되지 않은 기업의 관리자입니다.',
      });
    }

    const isValidatePassword = await this.passwordService.validatePassword(
      password,
      enterpriseAdmin.password,
    );

    if (!isValidatePassword) {
      throw new BadRequestException({
        message: '올바르지 않는 비밀번호입니다.',
      });
    }

    const accessToken = this.jwtService.sign({
      id: enterpriseAdmin.id,
      role: enterpriseAdmin.role,
    });

    return accessToken;
  }

  // 기업 관리자 생성 (관리자)
  async createEnterpriseAdmin({
    code,
    email,
    name,
    phone,
    password,
  }: CreateEnterpriseAdminArgs) {
    const [enterpriseCount, enterpriseAdminCount] =
      await this.prisma.$transaction([
        this.prisma.enterprise.count({ where: { code } }),
        this.prisma.enterpriseAdmin.count({
          where: {
            email,
          },
        }),
      ]);

    if (enterpriseCount < 1) {
      throw new NotFoundException({ message: '존재하지 않는 기업 입니다.' });
    }

    if (enterpriseAdminCount > 0) {
      throw new BadRequestException({
        message: '이미 존재하는 이메일 입니다.',
      });
    }

    const hashedPassword = await this.passwordService.hashPassword(password);

    await this.prisma.enterpriseAdmin.create({
      data: {
        enterprise: { connect: { code } },
        email,
        password: hashedPassword,
        name,
        phone,
      },
    });

    return true;
  }

  // 기업 관리자 수정 (관리자)
  async updateEnterpriseAdmin({
    email,
    name,
    phone,
    password,
  }: UpdateEnterpriseAdminArgs) {
    const enterpriseAdminCount = await this.prisma.enterpriseAdmin.count({
      where: {
        email,
      },
    });

    if (enterpriseAdminCount === 0) {
      throw new NotFoundException({
        message: '존재하지 않는 기업 관리자입니다.',
      });
    }

    const data: Prisma.EnterpriseAdminUpdateInput = {};
    if (password) {
      const hashedPassword = await this.passwordService.hashPassword(password);
      data.password = hashedPassword;
    }

    if (name) {
      data.name = name;
    }

    if (phone) {
      data.phone = phone;
    }

    await this.prisma.enterpriseAdmin.update({
      data,
      where: { email },
    });

    return true;
  }

  // 기업 관리자 삭제 (관리자)
  async deleteEnterpriseAdmin({ email }: DeleteEnterpriseAdminArgs) {
    const count = await this.prisma.enterpriseAdmin.count({
      where: {
        email,
        isDelete: false,
      },
    });

    if (count < 1) {
      throw new BadRequestException({
        message: '존재하지 않는 기업 관리자 입니다.',
      });
    }

    await this.prisma.enterpriseAdmin.update({
      where: { email },
      data: {
        email: null,
        isDelete: true,
      },
    });

    return true;
  }

  // 기업 관리자 목록 조회 (관리자)
  async seeEnterpriseAdminsByAdmin({
    searchWord,
    skip,
    take,
  }: SeeEnterpriseAdminsByAdminArgs) {
    const where: Prisma.EnterpriseAdminWhereInput = { isDelete: false };

    if (searchWord) {
      where.OR = [
        {
          email: { contains: searchWord },
        },
        {
          enterprise: { name: { contains: searchWord } },
        },
      ];
    }

    const [enterpriseAdmins, totalCount] = await this.prisma.$transaction([
      this.prisma.enterpriseAdmin.findMany({
        where,
        take,
        skip,
        orderBy: { createdAt: 'desc' },
        include: { enterprise: true },
      }),
      this.prisma.enterpriseAdmin.count({ where }),
    ]);

    return { enterpriseAdmins, totalCount };
  }
}
