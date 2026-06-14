import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaClient } from '@prisma/client';
import { PrismaService } from 'src/services';
import { CreateAccessTokenByUserArgs } from '../dto/args';
import { KakaoSignUpService } from './kakao-sign-up.service';

@Injectable()
export class KakaoSignInService {
  private readonly prisma: PrismaClient;
  constructor(
    private readonly prismaService: PrismaService,
    private readonly jwtService: JwtService,
    private readonly kakaoSignUpService: KakaoSignUpService,
  ) {
    this.prisma = this.prismaService.getInstance();
  }

  // 카카오 로그인
  async run({ kind, socialToken }: CreateAccessTokenByUserArgs) {
    const { email, socialLoginId } =
      await this.kakaoSignUpService.kakaoAuthorization(socialToken);

    const user = await this.prisma.user.findFirst({
      where: {
        kind,
        email,
        isDelete: false,
      },
      select: {
        id: true,
        role: true,
        isDelete: true,
        socialLoginId: true,
      },
    });

    if (!user) {
      throw new BadRequestException({ message: 'NOT_EXIST_USER' });
    }

    if (user.socialLoginId !== socialLoginId) {
      throw new BadRequestException({
        message:
          '카카오를 이용해 가입한 계정이 아닙니다.\n아이디 찾기를 이용해주시기 바랍니다.',
      });
    }

    const accessToken = this.jwtService.sign({
      id: user.id,
      role: user.role,
    });

    return accessToken;
  }
}
