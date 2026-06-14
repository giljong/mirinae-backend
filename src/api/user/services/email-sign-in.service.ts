import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaClient } from '@prisma/client';
import * as moment from 'moment';
import { PasswordService, PrismaService, RsaService } from 'src/services';
import { CreateAccessTokenByUserArgs } from '../dto/args';

@Injectable()
export class EmailSignInService {
  private readonly prisma: PrismaClient;
  constructor(
    private readonly prismaService: PrismaService,
    private readonly passwordService: PasswordService,
    private readonly jwtService: JwtService,
    private readonly rsaService: RsaService,
  ) {
    this.prisma = this.prismaService.getInstance();
  }

  // 이메일 로그인
  async run({ email, password }: CreateAccessTokenByUserArgs) {
    // TODO: 데이터 암호화 시 활성화
    // const decryptEmail = this.rsaService.rsaDecryption(email);
    // const decryptPassword = this.rsaService.rsaDecryption(password);

    const user = await this.prisma.user.findFirst({
      where: {
        email,
        isDelete: false,
        // email: decryptEmail,
      },
      select: {
        id: true,
        password: true,
        role: true,
        isDelete: true,
        kind: true,
        // deletedAt: true,
      },
    });

    if (!user) {
      throw new BadRequestException({
        message: '존재하지 않거나 탈퇴한 회원 입니다.',
      });
    }

    if (user.kind !== 'EMAIL') {
      throw new BadRequestException({
        message: '이메일로 가입한 회원이 아닙니다.',
      });
    }

    const isValidatePassword = await this.passwordService.validatePassword(
      password,
      // decryptPassword,
      user.password,
    );

    if (!isValidatePassword) {
      throw new BadRequestException({
        message: '올바르지 않은 비밀번호입니다.',
      });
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

    const accessToken = this.jwtService.sign({
      id: user.id,
      role: user.role,
    });

    return accessToken;
  }
}
