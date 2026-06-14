import { BadRequestException, Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaClient } from '@prisma/client';
import * as moment from 'moment';
import { PasswordService, PrismaService, RsaService } from 'src/services';
import { CreateAccessTokenByUserArgs } from '../dto/args';

@Injectable()
export class NaverSignInService {
  private readonly prisma: PrismaClient;
  constructor(
    private readonly prismaService: PrismaService,
    private readonly passwordService: PasswordService,
    private readonly jwtService: JwtService,
    private readonly rsaService: RsaService,
  ) {
    this.prisma = this.prismaService.getInstance();
  }

  // 네이버 로그인
  async run({ kind, email, socialToken }: CreateAccessTokenByUserArgs) {
    const decryptEmail = this.rsaService.rsaDecryption(email);

    const user = await this.prisma.user.findFirst({
      where: {
        kind,
        email: decryptEmail,
      },
      select: {
        id: true,
        role: true,
        isDelete: true,
        // deletedAt: true,
        socialLoginId: true,
      },
    });
    if (!user) {
      throw new BadRequestException({ message: 'NOT_EXIST_USER' });
    }

    // if (user.isDelete && user.deletedAt) {
    //   const now = moment().tz('Asia/Seoul').toDate();

    //   const diff = moment(user.deletedAt).tz('Asia/Seoul').diff(now, 'days');
    //   if (diff <= 7) {
    //     await this.prisma.user.update({
    //       where: {
    //         email: decryptEmail,
    //       },
    //       data: {
    //         isDelete: false,
    //         deletedAt: null,
    //       },
    //     });
    //   } else {
    //     throw new BadRequestException({ message: '존재하지 않는 회원입니다.' });
    //   }
    // }

    if (user.socialLoginId !== 'socialLoginId') {
      throw new BadRequestException({
        message:
          '네이버를 이용해 가입한 계정이 아닙니다.\n아이디 찾기를 이용해주시기 바랍니다.',
      });
    }

    const accessToken = this.jwtService.sign({
      id: user.id,
      role: user.role,
    });

    return accessToken;
  }
}
