import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Gifticon, Prisma, PrismaClient } from '@prisma/client';
import { PrismaService } from 'src/services';
import {
  RequestRefundGifticonByUserArgs,
  SeeGifticonByUserArgs,
  SeeGifticonsByUserArgs,
  SeeRequestRefundGifticonsByAdminArgs,
  TreatRequestRefundGifticonByAdminArgs,
} from './dto/args';

@Injectable()
export class GifticonService {
  private readonly prisma: PrismaClient;

  constructor(private readonly prismaService: PrismaService) {
    this.prisma = this.prismaService.getInstance();
  }

  // 기프티콘 목록 조회 (회원)
  async seeGifticonsByUser(
    { take, skip, isUsed }: SeeGifticonsByUserArgs,
    userId: string,
  ) {
    const where: Prisma.GifticonWhereInput = {
      userId,
    };

    const [gifticons, usedCount, unusedCount] = await Promise.all([
      this.prisma.gifticon
        .findMany({
          where: { ...where, usedAt: isUsed ? { not: null } : null },
          take,
          skip,

          include: {
            giftOrder: {
              include: {
                gift: { select: { name: true, price: true } },
                giver: { select: { personalInfo: { select: { name: true } } } },
              },
            },
          },
          orderBy: { createdAt: 'desc' },
        })
        .then((res) =>
          res.map((v) => ({
            ...v,
            gift: v.giftOrder.gift,
            giverName: v.giftOrder.giver.personalInfo.name,
          })),
        ),
      this.prisma.gifticon.count({
        where: { ...where, usedAt: { not: null } },
      }),
      this.prisma.gifticon.count({ where: { ...where, usedAt: null } }),
    ]);

    return {
      gifticons,
      usedCount,
      unusedCount,
    };
  }

  // 기프티콘 상세 조회 (회원)
  async seeGifticonByUser({ code }: SeeGifticonByUserArgs, userId: string) {
    const result = await this.prisma.gifticon
      .findFirstOrThrow({
        where: { code, userId },
        include: {
          giftOrder: {
            include: {
              gift: {
                select: {
                  name: true,
                  price: true,
                  giftNotifications: { where: { isDelete: false } },
                },
              },
              giver: { select: { personalInfo: { select: { name: true } } } },
            },
          },
        },
      })
      .catch(() => {
        throw new NotFoundException({
          message: '존재하지 않는 기프티콘 입니다.',
        });
      });

    return {
      ...result,
      gift: result.giftOrder.gift,
      giverName: result.giftOrder.giver.personalInfo.name,
    };
  }

  // 기프티콘 환불 요청 (회원)
  async requestRefundGifticonByUser(
    { code }: RequestRefundGifticonByUserArgs,
    userId: string,
  ): Promise<boolean> {
    await this.prisma.$transaction(async (tx) => {
      const [gifticon] = await tx.$queryRaw<
        Gifticon[]
      >`SELECT * FROM gifticon WHERE code = ${code} AND userId = ${userId} FOR UPDATE`;

      if (!gifticon) {
        throw new NotFoundException({
          message: '존재하지 않는 기프티콘 입니다.',
        });
      }

      switch (gifticon.refundStatus) {
        case 'NONE':
          break;

        case 'REFUND_WAIT':
          throw new BadRequestException({
            message: '이미 환불 요청이 진행 중인 기프티콘 입니다.',
          });

        case 'REFUND_SUCCESS':
          throw new BadRequestException({
            message: '이미 환불이 완료된 기프티콘 입니다.',
          });

        case 'CANCEL_WAIT':
        case 'CANCEL_SUCCESS':
          throw new BadRequestException({
            message: '구매자가 취소한 기프티콘 입니다.',
          });
      }

      if (gifticon.expiredAt < new Date()) {
        throw new BadRequestException({
          message: '이미 유효기간이 지난 기프티콘 입니다.',
        });
      }

      const giftOrder = await tx.giftOrder
        .findFirstOrThrow({ where: { id: gifticon.giftOrderId } })
        .catch(() => {
          throw new NotFoundException({
            message: '존재하지 않는 선물하기 내역 입니다.',
          });
        });

      if (giftOrder.cancellableDate > new Date()) {
        throw new BadRequestException({
          message: '구매자 취소 가능 기간 이후에 환불이 가능합니다.',
        });
      }

      if (giftOrder.refundStatus !== 'NONE') {
        throw new BadRequestException({
          message: '환불이 불가능한 상태 입니다.',
        });
      }

      // 환불 예정 금액
      // CHECK: 90% 환불
      const refundedAmount = Math.round(
        (+giftOrder.cost / giftOrder.quantity) * 0.9,
      );

      await tx.gifticon.update({
        where: { code },
        data: {
          refundStatus: 'REFUND_WAIT',
          refundedAmount: `${refundedAmount}`,
          refundRequestedAt: new Date(),
        },
      });
    });

    return true;
  }

  // 기프티콘 환불 요청 목록 조회 (관리자)
  async seeRequestRefundGifticonsByAdmin({
    take,
    skip,
  }: SeeRequestRefundGifticonsByAdminArgs) {
    const now = new Date();

    const where: Prisma.GifticonWhereInput = {
      refundStatus: 'REFUND_WAIT',
      expiredAt: { gt: now },
      giftOrder: { cancellableDate: { lt: now } },
    };

    const [results, totalCount] = await Promise.all([
      this.prisma.gifticon.findMany({
        where,
        take,
        skip,
        include: {
          giftOrder: {
            select: { gift: { select: { name: true, price: true } } },
          },
          user: {
            select: { accounts: { where: { isDelete: false }, take: -1 } },
          },
        },
        orderBy: { refundRequestedAt: 'desc' },
      }),
      this.prisma.gifticon.count({ where }),
    ]);

    const requestRefundGifticons = results.map((v) => ({
      ...v,
      gift: v.giftOrder.gift,
      account: v.user.accounts?.[0] ?? null,
    }));

    return { requestRefundGifticons, totalCount };
  }

  // 기프티콘 환불 요청 처리 (관리자)
  async treatRequestRefundGifticonByAdmin({
    code,
    isApproved,
  }: TreatRequestRefundGifticonByAdminArgs): Promise<boolean> {
    await this.prisma.gifticon
      .findFirstOrThrow({ where: { code, refundStatus: 'REFUND_WAIT' } })
      .catch(() => {
        throw new NotFoundException({
          message: '존재하지 않는 기프티콘 환불 요청 입니다.',
        });
      });

    await this.prisma.gifticon.update({
      where: { code },
      data: {
        refundStatus: isApproved ? 'REFUND_SUCCESS' : 'NONE',
        refundedAmount: isApproved ? undefined : null,
        refundRequestedAt: isApproved ? undefined : null,
        usedAt: isApproved ? new Date() : null,
      },
    });

    return true;
  }

  // 환불 대기 개수 조회 (관리자)
  async seeRefundWaitCount() {
    const now = new Date();

    return await this.prisma.gifticon.count({
      where: {
        refundStatus: 'REFUND_WAIT',
        expiredAt: { gt: now },
        giftOrder: { cancellableDate: { lt: now } },
      },
    });
  }
}
