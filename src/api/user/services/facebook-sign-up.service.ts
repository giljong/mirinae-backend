import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { IamportService } from 'src/api/iamport/iamport.service';
import { Gender } from 'src/models';
import { PrismaService } from 'src/services';
import { CreateUserArgs } from '../dto/args';

@Injectable()
export class FacebookSignUpService {
  private readonly prisma: PrismaClient;
  constructor(
    private readonly prismaService: PrismaService,
    private readonly iamportService: IamportService,
  ) {
    this.prisma = this.prismaService.getInstance();
  }

  // 페이스북 회원가입
  async run({ kind, email, impUid, socialToken }: CreateUserArgs) {
    // if (!socialLoginId || socialLoginId.length < 1) {
    //   throw new BadRequestException({
    //     message:
    //       '페이스북 로그인 인증 정보가 올바르지 않습니다.\n다시 시도해주시기 바랍니다.',
    //   });
    // }

    // const authInfo = await this.iamportService.getAuthInfoByImpUid(impUid);
    // if (!authInfo.certified) {
    //   throw new BadRequestException({
    //     message: '인증되지 않는 정보입니다.\n다시 시도해주시기 바랍니다.',
    //   });
    // }

    // const [userCount, uniqueKeyCount] = await this.prisma.$transaction([
    //   this.prisma.user.count({
    //     where: {
    //       email,
    //     },
    //   }),
    //   this.prisma.user.count({
    //     where: {
    //       uniqueKey: authInfo.uniqueKey,
    //     },
    //   }),
    // ]);

    // if (userCount > 0) {
    //   throw new BadRequestException({
    //     message: '이미 존재하는 계정의 이메일 또는 닉네임입니다.',
    //   });
    // }

    // if (uniqueKeyCount > 0) {
    //   throw new BadRequestException({
    //     message:
    //       '이미 회원님의 계정이 존재합니다.\n아이디 찾기를 이용해주세요.',
    //   });
    // }

    // await this.prisma.user.create({
    //   data: {
    //     kind,
    //     email,
    //     // TODO: 페이스북 로그인 생기면 손봐야함
    //     personalInfo: {
    //       create: {
    //         name: authInfo.name,
    //         phone: authInfo.phone,
    //         birth: authInfo.birthday,
    //         gender: authInfo.gender === 'male' ? Gender.MALE : Gender.FEMALE,
    //       },
    //     },
    //     impUid,
    //     uniqueKey: authInfo.uniqueKey,
    //     socialLoginId,
    //   },
    // });

    return true;
  }
}
