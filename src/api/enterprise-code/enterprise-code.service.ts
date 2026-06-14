import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { CounselStatusType } from 'src/models';
import { PrismaService } from 'src/services';
import {
  CreateEnterpriseCodeByAdminArgs,
  CreateEnterpriseCodeOfEnterpriseByPlatformAdminArgs,
  DeleteEnterpriseCodeOfEnterpriseByPlatformAdminArgs,
} from './dto/args';
import { CreateEnterpriseCodeByAdminInput } from './dto/input';

@Injectable()
export class EnterpriseCodeService {
  private readonly prisma: PrismaClient;
  constructor(private readonly prismaService: PrismaService) {
    this.prisma = this.prismaService.getInstance();
  }

  // 기업 추천 코드 발급 (관리자)
  async createEnterpriseCodeByAdmin({
    userEmails,
    startedAt,
    endedAt,
  }: CreateEnterpriseCodeByAdminArgs) {
    // 회원 이메일 배열 중복 제거
    const userEmailsSet = [
      ...new Set(userEmails.map((i) => JSON.stringify(i))),
    ].map((v) => JSON.parse(v)) as CreateEnterpriseCodeByAdminInput[];

    const now = new Date();

    const users = await this.prisma.$transaction(
      userEmailsSet.map((item) => {
        return this.prisma.user.findFirst({
          where: { email: item.email, isDelete: false },
          include: {
            personalInfo: true,
            enterpriseCodes: {
              where: {
                startedAt: { lte: now },
                endedAt: { gt: now },
              },
            },
            counsels: {
              include: { counselStatus: { orderBy: { id: 'desc' } } },
            },
          },
        });
      }),
    );

    await Promise.all(
      users.map((user) => {
        if (!user) {
          throw new NotFoundException({
            message: '존재하지 않는 회원 입니다.',
          });
        }

        if (!user.personalInfo.enterpriseId) {
          throw new BadRequestException({
            message: '추천 코드는 기업 회원에게만 발급할 수 있습니다.',
          });
        }

        const enterpriseCodeCheck = user.enterpriseCodes.findIndex(
          (i) =>
            // 상담이 없거나
            !user.counsels ||
            user.counsels.length < 1 ||
            // 상담이 있는데
            // 검진 완료가 아닐 경우
            user.counsels.findIndex(
              (v) =>
                v.enterpriseCodeId === i.id &&
                v.latestCounselStatusType !== CounselStatusType.CANCEL &&
                v.latestCounselStatusType !==
                  CounselStatusType.CANCEL_RESERVATION,
            ) < 0,
        );

        if (enterpriseCodeCheck > -1) {
          throw new BadRequestException({
            message: '아직 유효한 추천 코드가 존재합니다.',
          });
        }
      }),
    );

    const enterpriseIds = users.reduce((a: string[], c) => {
      if (a.findIndex((i) => i === c.personalInfo.enterpriseId) === -1) {
        a.push(c.personalInfo.enterpriseId);
      }

      return a;
    }, []);

    const totalCount = await this.prisma.enterpriseCode.count();

    const enterpriseCodes = await this.prisma.$transaction(
      enterpriseIds.map((enterpriseId, index) => {
        const code = this.createEnterpriseRecommendCode(totalCount + 1 + index);

        return this.prisma.enterpriseCode.create({
          data: { enterpriseId, startedAt, endedAt, code },
        });
      }),
    );

    try {
      await this.prisma.$transaction(
        users.map((user) => {
          const { id } = enterpriseCodes.find(
            (i) => i.enterpriseId === user.personalInfo.enterpriseId,
          );

          return this.prisma.user.update({
            where: { id: user.id },
            data: {
              enterpriseCodes: {
                connect: { id },
              },
            },
          });
        }),
      );
    } catch (e) {
      await this.prisma.$transaction(
        enterpriseCodes.map((item) => {
          return this.prisma.enterpriseCode.delete({ where: { id: item.id } });
        }),
      );

      console.log(e.message ?? `${e}`);

      throw new BadRequestException({
        message: '기업 추천 코드 발급에 실패했습니다.\n다시 시도해주세요.',
      });
    }

    return true;
  }
  //기업 추천 코드 일괄 발급 (관리자)
  async createEnterpriseCodeOfEnterpriseByPlatformAdmin({
    endedAt,
    enterpriseIds,
    startedAt,
  }: CreateEnterpriseCodeOfEnterpriseByPlatformAdminArgs) {
    const enterprisesUsers = await this.prisma.$transaction(
      enterpriseIds.map((v) => {
        return this.prisma.user.findMany({
          where: { personalInfo: { enterpriseId: v.id } },
        });
      }),
    );

    const enterpriseUserFlat = enterprisesUsers.flat();

    if (enterpriseUserFlat.length < 1) {
      throw new BadRequestException({
        message: '존재하지 않는 기업이거나\n가입한 회원이 없는 기업입니다.',
      });
    }

    const userEmails = enterpriseUserFlat.map((v) => {
      return {
        email: v.email,
      };
    });

    await this.createEnterpriseCodeByAdmin({
      endedAt,
      startedAt,
      userEmails,
    });

    return true;
  }
  //기업 추천 코드 삭제 (관리자)
  async deleteEnterpriseCodeOfEnterpriseByPlatformAdmin({
    ids,
  }: DeleteEnterpriseCodeOfEnterpriseByPlatformAdminArgs) {
    const enterpriseIdsSet = [...new Set(ids.map((i) => i))].map(
      (v) => v,
    ) as string[];

    const now = new Date();

    const enterpriseUsers = await this.prisma.$transaction(
      enterpriseIdsSet.map((v) => {
        return this.prisma.user.findMany({
          where: {
            personalInfo: { enterpriseId: v },
            isDelete: false,
          },
          include: {
            personalInfo: true,
            counsels: true,

            enterpriseCodes: true,
          },
        });
      }),
    );

    const enterpriseUsersAddCode = enterpriseUsers.flat().map((v) => {
      const usableCode = v.enterpriseCodes.find(
        (code) =>
          // 내 현재 기업이랑 같고

          v.personalInfo.enterpriseId === code.enterpriseId &&
          // 유효 기간 내 면서
          code.startedAt <= now &&
          now < code.endedAt &&
          (!v.counsels ||
            v.counsels.length < 1 ||
            // 상담에 안쓰인
            !v.counsels.some(
              (counsel) =>
                counsel.enterpriseCodeId === code.id &&
                counsel.latestCounselStatusType !== CounselStatusType.CANCEL &&
                counsel.latestCounselStatusType !==
                  CounselStatusType.CANCEL_RESERVATION,
            )),
      );

      return {
        ...v,
        usableCode,
      };
    });

    await this.prisma.$transaction(
      enterpriseUsersAddCode
        .filter((v) => v.usableCode)
        .map((v) => {
          return this.prisma.user.update({
            data: {
              enterpriseCodes: {
                disconnect: { code: v.usableCode.code },
              },
            },
            where: { id: v.id },
          });
        }),
    );
    return true;
  }

  // 기업 추천 코드 생성
  private createEnterpriseRecommendCode(id: number) {
    return (
      'EC' +
      `${new Date().getFullYear()}` +
      '0'.repeat(4 - `${id}`.length) +
      `${id}`
    );
  }
}
