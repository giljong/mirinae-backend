import { HttpService } from '@nestjs/axios';
import { BadRequestException, Injectable } from '@nestjs/common';
import { Prisma, PrismaClient } from '@prisma/client';
import { IamportService } from 'src/api/iamport/iamport.service';
import { Gender } from 'src/models';
import { PrismaService } from 'src/services';
import { CreateUserArgs } from '../dto/args';
import { firstValueFrom } from 'rxjs';
import * as moment from 'moment';

@Injectable()
export class KakaoSignUpService {
  private readonly prisma: PrismaClient;
  constructor(
    private readonly prismaService: PrismaService,
    private readonly iamportService: IamportService,
    private readonly httpService: HttpService,
  ) {
    this.prisma = this.prismaService.getInstance();
  }

  // 카카오 회원가입
  async run({ kind, impUid, socialToken }: CreateUserArgs) {
    const { email, socialLoginId } = await this.kakaoAuthorization(socialToken);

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
            uniqueKey: authInfo.uniqueKey,
            isDelete: false,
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
      await firstValueFrom(
        this.httpService.post(
          'https://kapi.kakao.com/v1/user/unlink',
          {},
          {
            headers: {
              Authorization: `Bearer ${socialToken}`,
              'content-type': 'application/x-www-form-urlencoded',
            },
          },
        ),
      );
      throw new BadRequestException({
        message:
          '이미 존재하는 이메일입니다. 다른 이메일의 계정으로 시도해 주세요.',
      });
    }

    if (userCount > 0) {
      await firstValueFrom(
        this.httpService.post(
          'https://kapi.kakao.com/v1/user/unlink',
          {},
          {
            headers: {
              Authorization: `Bearer ${socialToken}`,
              'content-type': 'application/x-www-form-urlencoded',
            },
          },
        ),
      );
      throw new BadRequestException({
        message:
          '이미 회원님의 계정이 존재합니다.\n아이디 찾기를 이용해주세요.',
      });
    }

    const transactionArr = [];
    let result = '';
    let data: Prisma.UserCreateInput;

    if (reserver) {
      if (reserver.user.personalInfo) {
        result = reserver.user.personalInfo.name;
      }
      if (reserver.platformAdmin) {
        result = '관리자';
      }
    }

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
        kind,
        email,
        impUid,
        uniqueKey: authInfo.uniqueKey,
        socialLoginId,
        personalInfo: { connect: { id: personalInfo.id } },
      };
    } else {
      data = {
        kind,
        email,
        impUid,
        uniqueKey: authInfo.uniqueKey,
        socialLoginId,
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

    transactionArr.push(
      this.prisma.user.create({
        data,
      }),
    );

    await this.prisma.$transaction([...transactionArr]);

    return { email, parent: result, name: authInfo.name };
  }

  async kakaoAuthorization(socialToken: string) {
    const property_keys = ['kakao_account.email'];

    const { data } = await firstValueFrom(
      this.httpService.post(
        'https://kapi.kakao.com/v2/user/me',
        { property_keys },
        {
          headers: {
            Authorization: `Bearer ${socialToken}`,
            'content-type': 'application/x-www-form-urlencoded',
          },
        },
      ),
    );

    // {
    //   id: 2408917704,
    //   connected_at: '2022-08-30T01:33:58Z',
    //   properties: { nickname: '박현아' },
    //   kakao_account: {
    //     profile_nickname_needs_agreement: false,
    //     profile: { nickname: '박현아' },
    //     has_email: true,
    //     email_needs_agreement: false,
    //     is_email_valid: true,
    //     is_email_verified: true,
    //     email: 'dbtksrbsv@gmail.com',
    //     has_birthday: true,
    //     birthday_needs_agreement: false,
    //     birthday: '0322',
    //     birthday_type: 'SOLAR',
    //     has_gender: true,
    //     gender_needs_agreement: false,
    //     gender: 'male'
    //   }
    // }

    let email = '';
    let socialLoginId = '';

    if (data && data.id && data.kakao_account) {
      if (data.kakao_account.email) {
        socialLoginId = `${data.id}`;
        email = data.kakao_account.email;

        return { email, socialLoginId };
      } else {
        const { data } = await firstValueFrom(
          this.httpService.post(
            'https://kapi.kakao.com/v1/user/unlink',
            {},
            {
              headers: {
                Authorization: `Bearer ${socialToken}`,
                'content-type': 'application/x-www-form-urlencoded',
              },
            },
          ),
        );

        throw new BadRequestException({
          message:
            '카카오 로그인 정보 중 이메일 정보가 존재하지 않습니다.\n이메일 허용 후 다시 시도해주시기 바랍니다.',
        });
      }
    } else {
      throw new BadRequestException({
        message:
          '카카오 로그인 인증 정보가 올바르지 않습니다.\n다시 시도해주시기 바랍니다.',
      });
    }
  }
}
