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
  CreateAccessTokenByHospitalAdminArgs,
  CreateHospitalAdminArgs,
  DeleteHospitalAdminArgs,
  SeeHospitalAdminsByAdminArgs,
  UpdateHospitalAdminArgs,
  ValidateArgs,
} from './dto/args';

@Injectable()
export class HospitalAdminService {
  private readonly prisma: PrismaClient;
  constructor(
    private readonly prismaService: PrismaService,
    private readonly passwordService: PasswordService,
    private readonly jwtService: JwtService,
  ) {
    this.prisma = this.prismaService.getInstance();
  }

  // 병원 관리자 토큰 생성
  async createAccessTokenByHospitalAdmin({
    email,
    password,
  }: CreateAccessTokenByHospitalAdminArgs) {
    const hospitalAdmin = await this.prisma.hospitalAdmin.findFirst({
      where: {
        email,
        isDelete: false,
      },
      select: {
        id: true,
        password: true,
        role: true,
        hospital: { select: { isPartner: true } },
      },
    });

    if (!hospitalAdmin) {
      throw new BadRequestException({
        message: '존재하지 않는 관리자입니다.',
      });
    }

    if (!hospitalAdmin.hospital.isPartner) {
      throw new BadRequestException({
        message: '제휴되지 않은 병원 관리자입니다.',
      });
    }

    const isValidatePassword = await this.passwordService.validatePassword(
      password,
      hospitalAdmin.password,
    );

    if (!isValidatePassword) {
      throw new BadRequestException({
        message: '올바르지 않는 비밀번호입니다.',
      });
    }

    const accessToken = this.jwtService.sign({
      id: hospitalAdmin.id,
      role: hospitalAdmin.role,
    });

    return accessToken;
  }

  // 병원 관리자 생성 (관리자)
  async createHospitalAdmin({
    code,
    email,
    name,
    phone,
    password,
  }: CreateHospitalAdminArgs) {
    const [hospitalCount, hospitalAdminCount] = await this.prisma.$transaction([
      this.prisma.hospital.count({ where: { code } }),
      this.prisma.hospitalAdmin.count({
        where: {
          email,
        },
      }),
    ]);

    if (hospitalCount < 1) {
      throw new NotFoundException({ message: '존재하지 않는 병원 입니다.' });
    }

    if (hospitalAdminCount > 0) {
      throw new BadRequestException({
        message: '이미 존재하는 이메일 입니다.',
      });
    }

    const hashedPassword = await this.passwordService.hashPassword(password);

    await this.prisma.hospitalAdmin.create({
      data: {
        hospital: { connect: { code } },
        email,
        password: hashedPassword,
        name,
        phone,
      },
    });

    return true;
  }

  // 병원 관리자 수정 (관리자)
  async updateHospitalAdmin({
    email,
    name,
    phone,
    password,
  }: UpdateHospitalAdminArgs) {
    const hospitalAdminCount = await this.prisma.hospitalAdmin.count({
      where: {
        email,
      },
    });

    if (hospitalAdminCount === 0) {
      throw new NotFoundException({
        message: '존재하지 않는 병원 관리자입니다.',
      });
    }

    const data: Prisma.HospitalAdminUpdateInput = {};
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

    await this.prisma.hospitalAdmin.update({
      data,
      where: { email },
    });

    return true;
  }

  // 병원 관리자 삭제 (관리자)
  async deleteHospitalAdmin({ email }: DeleteHospitalAdminArgs) {
    const count = await this.prisma.hospitalAdmin.count({
      where: {
        email,
        isDelete: false,
      },
    });

    if (count < 1) {
      throw new BadRequestException({
        message: '존재하지 않는 병원 관리자 입니다.',
      });
    }

    await this.prisma.hospitalAdmin.update({
      where: { email },
      data: {
        email: null,
        isDelete: true,
      },
    });

    return true;
  }

  // hospital-admin-strategy validate
  async validate({ id, role }: ValidateArgs) {
    const hospitalAdmin = await this.prisma.hospitalAdmin.findFirst({
      where: { id, role, isDelete: false },
      include: {
        hospital: true,
      },
    });

    if (!hospitalAdmin || !hospitalAdmin.hospital) {
      throw new UnauthorizedException({
        message: '접근 권한이 없습니다.',
      });
    }

    if (!hospitalAdmin.hospital.isPartner) {
      throw new BadRequestException({
        message: '제휴가 끝난 병원의 관리자 입니다.',
      });
    }

    return hospitalAdmin;
  }

  // 병원 관리자 목록 조회 (관리자)
  async seeHospitalAdminsByAdmin({
    searchWord,
    skip,
    take,
  }: SeeHospitalAdminsByAdminArgs) {
    const where: Prisma.HospitalAdminWhereInput = { isDelete: false };

    if (searchWord) {
      where.OR = [
        {
          email: { contains: searchWord },
        },
        {
          hospital: { name: { contains: searchWord } },
        },
      ];
    }

    const [hospitalAdmins, totalCount] = await this.prisma.$transaction([
      this.prisma.hospitalAdmin.findMany({
        where,
        take,
        skip,
        orderBy: { createdAt: 'desc' },
        include: { hospital: true },
      }),
      this.prisma.hospitalAdmin.count({ where }),
    ]);

    return { hospitalAdmins, totalCount };
  }
}
