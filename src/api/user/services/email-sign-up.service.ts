import { BadRequestException, Injectable } from '@nestjs/common';
import { Prisma, PrismaClient } from '@prisma/client';
import * as moment from 'moment';
import { IamportService } from 'src/api/iamport/iamport.service';
import { Gender } from 'src/models';
import { PasswordService, PrismaService } from 'src/services';
import { CreateUserArgs } from '../dto/args';

@Injectable()
export class EmailSignUpService {
  private readonly prisma: PrismaClient;
  constructor(
    private readonly prismaService: PrismaService,
    private readonly passwordService: PasswordService,
    private readonly iamportService: IamportService,
  ) {
    this.prisma = this.prismaService.getInstance();
  }

  // 이메일 회원가입
  async run({ email, password, impUid }: CreateUserArgs) {
    const authInfo = await this.iamportService.getAuthInfoByImpUid(impUid);

    if (!authInfo.certified) {
      throw new BadRequestException({
        message: '인증되지 않는 정보입니다.\n다시 시도해주시기 바랍니다.',
      });
    }

    const [emailCount, userCount, personalInfo, reserver] =
      await this.prisma.$transaction([
        this.prisma.user.count({
          where: {
            email,
            isDelete: false,
          },
        }),
        this.prisma.user.count({
          where: {
            isDelete: false,
            uniqueKey: authInfo.uniqueKey,
          },
        }),
        this.prisma.personalInfo.findFirst({
          where: {
            name: authInfo.name,
            phone: authInfo.phone,
            birth: authInfo.birthday,
            user: null,
          },
        }),
        this.prisma.reserver.findFirst({
          where: {
            name: authInfo.name,
            phone: authInfo.phone,
            birth: moment(authInfo.birthday).format('YYYYMMDD'),
          },
          include: {
            user: {
              include: { personalInfo: true },
            },
            platformAdmin: true,
          },
        }),
      ]);

    if (emailCount > 0) {
      throw new BadRequestException({
        message: '이미 존재하는 이메일입니다.',
      });
    }

    if (userCount > 0) {
      throw new BadRequestException({
        message:
          '이미 회원님의 계정이 존재합니다.\n아이디 찾기를 이용해주세요.',
      });
    }

    const hashedPassword = await this.passwordService.hashPassword(password);

    const transactionArr = [];

    let result = '';

    let data: Prisma.UserCreateInput;

    if (personalInfo) {
      if (!personalInfo.gender) {
        transactionArr.push(
          this.prisma.personalInfo.update({
            where: { id: personalInfo.id },
            data: {
              gender: authInfo.gender === 'male' ? Gender.MALE : Gender.FEMALE,
            },
          }),
        );
      }

      data = {
        email,
        password: hashedPassword,
        impUid,
        uniqueKey: authInfo.uniqueKey,
        personalInfo: { connect: { id: personalInfo.id } },
      };
    } else {
      data = {
        email,
        password: hashedPassword,
        impUid,
        uniqueKey: authInfo.uniqueKey,
        personalInfo: {
          create: {
            name: authInfo.name,
            phone: authInfo.phone,
            birth: authInfo.birthday,
            gender: authInfo.gender === 'male' ? Gender.MALE : Gender.FEMALE,
          },
        },
      };
    }

    if (reserver) {
      if (reserver.user.personalInfo) {
        result = reserver.user.personalInfo.name;
      }
      if (reserver.platformAdmin) {
        result = '관리자';
      }
    }

    transactionArr.push(
      this.prisma.user.create({
        data,
      }),
    );

    await this.prisma.$transaction([...transactionArr]);

    return { email, parent: result, name: authInfo.name };
  }
}
