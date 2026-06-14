import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, PrismaClient } from '@prisma/client';
import { Gifticon, GiftOrder, PaymentStatus } from 'src/models';
import { PrismaService } from 'src/services';
import { createCode, createMerchantUid } from 'src/utils';
import { IamportService } from '../iamport/iamport.service';
import { IoredisService } from '../ioredis/ioredis.service';
import {
  CancelGiftOrderByUserArgs,
  CheckGiftTakerArgs,
  CreateGiftOrderArgs,
  RequestGiftOrderMerchantUidByCorporationArgs,
  RequestGiftOrderMerchantUidByUserArgs,
  SeeGiftOrderArgs,
  SeeGiftOrdersByAdminArgs,
  SeeGiftOrdersByUserArgs,
  SeeGiftSalesByAdminArgs,
} from './dto/args';
import * as moment from 'moment';

@Injectable()
export class GiftOrderService {
  private readonly prisma: PrismaClient;

  constructor(
    private readonly prismaService: PrismaService,
    private readonly ioredisService: IoredisService,
    private readonly iamportService: IamportService,
  ) {
    this.prisma = this.prismaService.getInstance();
  }

  // 선물하기 목록 조회 (관리자)
  async seeGiftOrdersByAdmin({
    take,
    skip,
    searchWord,
    startedAt,
    endedAt,
  }: SeeGiftOrdersByAdminArgs) {
    // TODO: 환불 상태값 어떻게 보여줌?
    const where: Prisma.GiftOrderWhereInput = {
      gift: searchWord ? { name: { contains: searchWord } } : undefined,
      createdAt: { gte: startedAt ?? undefined, lt: endedAt ?? undefined },
    };

    const [results, totalCount] = await Promise.all([
      this.prisma.giftOrder.findMany({
        where,
        take,
        skip,
        include: {
          gift: { select: { name: true } },
          giver: {
            select: { email: true, personalInfo: { select: { name: true } } },
          },
          taker: { select: { email: true } },
          corporation: { select: { name: true, loginId: true } },
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.giftOrder.count({ where }),
    ]);

    const giftOrders = results.map((v) => {
      const giver = v.giver
        ? { name: v.giver.personalInfo.name, email: v.giver.email }
        : null;

      const taker = v.takerName
        ? { name: v.takerName, email: v.taker?.email ?? null }
        : null;

      const corporation = v.corporation
        ? { name: v.corporation.name, loginId: v.corporation.loginId }
        : null;

      return {
        ...v,
        giftName: v.gift.name,
        giver,
        taker,
        corporation,
      };
    });

    return { giftOrders, totalCount };
  }

  // 선물하기 상세 조회 (관리자)
  async seeGiftOrderByAdmin({ code }: SeeGiftOrderArgs) {
    const result = await this.prisma.giftOrder
      .findFirstOrThrow({
        where: { code },
        include: {
          gift: { select: { name: true } },
          giver: {
            select: { email: true, personalInfo: { select: { name: true } } },
          },
          taker: { select: { email: true } },
          corporation: { select: { loginId: true, name: true } },
        },
      })
      .catch(() => {
        throw new NotFoundException({
          message: '존재하지 않는 선물 주문 입니다.',
        });
      });

    const giver = result.giver
      ? { name: result.giver.personalInfo.name, email: result.giver.email }
      : null;

    const taker = result.takerName
      ? { name: result.takerName, email: result.taker?.email ?? null }
      : null;

    const corporation = result.corporation
      ? { name: result.corporation.name, loginId: result.corporation.loginId }
      : null;

    return {
      ...result,
      giftName: result.gift.name,
      giver,
      taker,
      corporation,
    };
  }

  // 선물 대상 회원 여부 조회
  async checkGiftTaker(
    { name, phone }: CheckGiftTakerArgs,
    userId: string,
  ): Promise<boolean> {
    const taker = await this.prisma.user.findFirst({
      where: {
        personalInfo: { name, phone },
        isDelete: false,
      },
    });

    if (taker && taker.id === userId) {
      throw new BadRequestException({
        message: '회원 본인의 정보를 입력 할 수 없습니다.',
      });
    }

    return !taker ? false : true;
  }

  // 선물하기 merchantUid 요청 (회원)
  async requestGiftOrderMerchantUidByUser(
    {
      takerName,
      takerPhone,
      quantity,
      giftId,
    }: RequestGiftOrderMerchantUidByUserArgs,
    userId: string,
  ) {
    const gift = await this.prisma.gift
      .findFirstOrThrow({
        where: {
          id: giftId,
          isDelete: false,
          isVisible: true,
        },
      })
      .catch(() => {
        throw new NotFoundException({ message: '존재하지 않는 상품 입니다.' });
      });

    if (quantity < gift.minQuantity) {
      throw new BadRequestException({
        message: `해당 상품의 최소 주문 수량은 ${gift.minQuantity}개 입니다.`,
      });
    }

    if (gift.maxQuantity && quantity > gift.maxQuantity) {
      throw new BadRequestException({
        message: `해당 상품의 최대 주문 수량은 ${gift.maxQuantity}개 입니다.`,
      });
    }

    const key = `GIFT_ORDER_USER_ID=${userId}`;

    const cost = `${quantity * +gift.price}`;

    const merchantUid = createMerchantUid(userId);

    const value = {
      takerName,
      takerPhone,
      quantity,
      cost,
      userId,
      merchantUid,
      giftId,
    };

    await this.ioredisService.hset(key, value);

    return merchantUid;
  }

  // 선물하기 (회원)
  async createGiftOrderByUser({ impUid }: CreateGiftOrderArgs, userId: string) {
    const key = `GIFT_ORDER_USER_ID=${userId}`;

    const redisValue = await this.ioredisService.hgetall(key);

    if (!redisValue) {
      throw new BadRequestException({
        message: '결제 정보가 존재하지 않습니다.',
      });
    }

    const value = redisValue as unknown as {
      takerName: string;
      takerPhone: string;
      quantity: string;
      cost: string;
      userId: string;
      merchantUid: string;
      giftId: string;
    };

    const { takerName, takerPhone, quantity, cost, giftId } = value;

    const { amount, status, customerUid, merchantUid, cardNumber, failReason } =
      await this.iamportService.getPaymentInfoByImpUid(impUid);
    // const amount = 2000000;
    // const status = 'paid';
    // const customerUid = '';
    // const merchantUid = 'cl8wtuezp02528ag6mzppx9o9_1687311268616';
    // const cardNumber = '';
    // const failReason = '';

    console.log({
      amount,
      status,
      customerUid,
      merchantUid,
      cardNumber,
      failReason,
    });

    if (status !== 'paid') {
      throw new BadRequestException({
        message: '승인되지 않은 결제 정보 입니다.',
      });
    }

    // CHECK: 선물하기 가격
    if (value.merchantUid !== merchantUid || amount !== +cost) {
      throw new BadRequestException({
        message: '요청하신 주문과 일치하지 않는 결제 정보 입니다.',
      });
    }

    const taker = await this.prisma.user.findFirst({
      where: {
        isDelete: false,
        personalInfo: { name: takerName, phone: takerPhone },
      },
      select: { id: true },
    });

    const code = createCode(16);

    const gifticonCodes = [];

    for (let i = 0, len = +quantity; i < len; i++) {
      const code = createCode(16);

      const count = await this.prisma.gifticon.count({ where: { code } });

      if (count > 0) {
        i--;
      }
      {
        gifticonCodes.push(code);
      }
    }

    await this.prisma.$transaction(async (tx) => {
      const now = new Date();

      const giftOrder = await tx.giftOrder.create({
        data: {
          code,
          // TODO: 무통장입금 고려
          paymentStatus: PaymentStatus.SUCCESS,
          isReceived: true,
          takerName,
          takerPhone,
          impUid,
          merchantUid,
          quantity: +quantity,
          cost,
          cancellableDate: new Date(
            moment(now).add(90, 'days').format('YYYY-MM-DD HH:mm:ss'),
          ),
          createdAt: now,
          paidAt: now,
          giverId: userId,
          takerId: taker?.id ?? null,
          giftId: +giftId,
        },
      });

      const expiredAt = new Date(
        moment(giftOrder.createdAt).add(1, 'y').format('YYYY-MM-DD HH:mm:ss'),
      );

      await tx.gifticon.createMany({
        data: gifticonCodes.map((code) => ({
          code,
          expiredAt,
          giftOrderId: giftOrder.id,
          userId: taker?.id ?? null,
        })),
      });
    });

    await this.ioredisService.del([key]);

    return true;
  }

  // 선물하기 merchantUid 요청 (법인)
  async requestGiftOrderMerchantUidByCorporation(
    { quantity, giftId }: RequestGiftOrderMerchantUidByCorporationArgs,
    corporationId: string,
  ) {
    const gift = await this.prisma.gift
      .findFirstOrThrow({
        where: {
          id: giftId,
          isDelete: false,
          isVisible: true,
        },
      })
      .catch(() => {
        throw new NotFoundException({ message: '존재하지 않는 상품 입니다.' });
      });

    if (quantity < gift.minQuantity) {
      throw new BadRequestException({
        message: `해당 상품의 최소 주문 수량은 ${gift.minQuantity}개 입니다.`,
      });
    }

    if (gift.maxQuantity && quantity > gift.maxQuantity) {
      throw new BadRequestException({
        message: `해당 상품의 최대 주문 수량은 ${gift.maxQuantity}개 입니다.`,
      });
    }

    const key = `GIFT_ORDER_CORPORATION_ID=${corporationId}`;

    const cost = `${quantity * +gift.price}`;

    const merchantUid = createMerchantUid(corporationId);

    const value = {
      quantity,
      cost,
      corporationId,
      merchantUid,
      giftId,
    };

    await this.ioredisService.hset(key, value);

    return merchantUid;
  }

  // 선물하기 (법인)
  async createGiftOrderByCorporation(
    { impUid }: CreateGiftOrderArgs,
    corporationId: string,
  ) {
    const key = `GIFT_ORDER_CORPORATION_ID=${corporationId}`;

    const redisValue = await this.ioredisService.hgetall(key);

    if (!redisValue) {
      throw new BadRequestException({
        message: '결제 정보가 존재하지 않습니다.',
      });
    }

    const value = redisValue as unknown as {
      quantity: string;
      cost: string;
      corporationId: string;
      merchantUid: string;
      giftId: string;
    };

    const { quantity, cost, giftId } = value;

    const { amount, status, customerUid, merchantUid, cardNumber, failReason } =
      await this.iamportService.getPaymentInfoByImpUid(impUid);
    // const amount = 3000000;
    // const status = 'paid';
    // const customerUid = '';
    // const merchantUid = 'cl8wtuezp02528ag6mzppx9o9_1687159826581';
    // const cardNumber = '';
    // const failReason = '';

    console.log({
      amount,
      status,
      customerUid,
      merchantUid,
      cardNumber,
      failReason,
    });

    if (status !== 'paid') {
      throw new BadRequestException({
        message: '승인되지 않은 결제 정보 입니다.',
      });
    }

    // CHECK: 선물하기 가격
    if (value.merchantUid !== merchantUid || amount !== +cost) {
      throw new BadRequestException({
        message: '요청하신 주문과 일치하지 않는 결제 정보 입니다.',
      });
    }

    const code = createCode(16);

    const gifticonCodes = [];

    for (let i = 0, len = +quantity; i < len; i++) {
      const code = createCode(16);

      const count = await this.prisma.gifticon.count({ where: { code } });

      if (count > 0) {
        i--;
      }
      {
        gifticonCodes.push(code);
      }
    }

    await this.prisma.$transaction(async (tx) => {
      const now = new Date();

      const giftOrder = await tx.giftOrder.create({
        data: {
          code,
          // TODO: 무통장입금 고려
          paymentStatus: PaymentStatus.SUCCESS,
          isReceived: true,
          impUid,
          merchantUid,
          quantity: +quantity,
          cost,
          cancellableDate: new Date(
            moment(now).add(90, 'days').format('YYYY-MM-DD HH:mm:ss'),
          ),
          createdAt: now,
          paidAt: now,
          giftId: +giftId,
          corporationId,
        },
      });

      const expiredAt = new Date(
        moment(giftOrder.createdAt).add(1, 'y').format('YYYY-MM-DD HH:mm:ss'),
      );

      // CHECK: 법인은 미리 만들지 말고 수령하면 생성?
      await tx.gifticon.createMany({
        data: gifticonCodes.map((code) => ({
          code,
          expiredAt,
          giftOrderId: giftOrder.id,
        })),
      });
    });

    await this.ioredisService.del([key]);

    return true;
  }

  // 선물하기 내역 조회 (회원)
  async seeGiftOrdersByUser(
    { take, skip, startedAt, endedAt }: SeeGiftOrdersByUserArgs,
    userId: string,
  ) {
    const where: Prisma.GiftOrderWhereInput = {
      giver: { id: userId },
      createdAt: { gte: startedAt, lt: endedAt },
    };

    const [giftOrders, totalCount] = await Promise.all([
      this.prisma.giftOrder.findMany({
        where,
        take,
        skip,
        include: {
          gift: { include: { giftFiles: { where: { isDelete: false } } } },
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.giftOrder.count({ where }),
    ]);

    return { giftOrders, totalCount };
  }

  // 선물하기 상세 조회 (회원)
  async seeGiftOrderByUser({ code }: SeeGiftOrderArgs, giverId: string) {
    return await this.prisma.giftOrder
      .findFirstOrThrow({
        where: { code, giverId },
        include: {
          gift: { include: { giftFiles: { where: { isDelete: false } } } },
        },
      })
      .catch(() => {
        throw new NotFoundException({
          message: '존재하지 않는 선물 주문 입니다.',
        });
      });
  }

  // 선물하기 취소 (회원)
  async cancelGiftOrderByUser(
    { code }: CancelGiftOrderByUserArgs,
    giverId: string,
  ): Promise<boolean> {
    await this.prisma.$transaction(async (tx) => {
      const [giftOrder] = await tx.$queryRaw<
        GiftOrder[]
      >`SELECT * FROM giftOrder WHERE code = ${code} AND giverId = ${giverId} AND paymentStatus = "SUCCESS" FOR UPDATE`;

      if (!giftOrder) {
        throw new NotFoundException({
          message: '존재하지 않는 선물하기 내역 입니다.',
        });
      }

      // 취소 가능 날짜 내인지
      if (giftOrder.cancellableDate <= new Date()) {
        throw new BadRequestException({
          message: '구매자 취소 가능 날짜가 지났습니다.',
        });
      }

      if (giftOrder.refundStatus === 'CANCEL_WAIT') {
        throw new BadRequestException({
          message:
            '이미 구매자 취소가 진행 중입니다. 지속적으로 같은 상태일 시 관리자에게 문의바랍니다.',
        });
      } else if (giftOrder.refundStatus === 'CANCEL_SUCCESS') {
        throw new BadRequestException({
          message: '이미 구매자 취소가 완료된 내역입니다.',
        });
      }

      const gifticons = await tx.$queryRaw<
        Gifticon[]
      >`SELECT * FROM gifticon WHERE refundStatus = "NONE" AND usedAt IS NULL AND giftOrderId = ${giftOrder.id} FOR UPDATE`;

      // 사용 안한 기프티콘 개수 체크
      const remainedCount = gifticons.length;

      if (remainedCount === 0) {
        throw new BadRequestException({
          message: '이미 수신인이 선물을 사용했습니다.',
        });
      }

      // CHECK: refundStatus 보다 확실한 방법으로 인증할 때
      // const { status } = await this.iamportService.getPaymentInfoByImpUid(
      //   giftOrder.impUid,
      // );

      // if (status === 'cancelled') {
      //   throw new BadRequestException({
      //     message: '이미 취소 완료된 내역 입니다.',
      //   });
      // }

      // 취소 예정 금액
      const cancelledAmount =
        (+giftOrder.cost / giftOrder.quantity) * remainedCount;

      await this.iamportService.cancelPaymentByImpUid(
        giftOrder.impUid,
        cancelledAmount,
        '구매자 취소',
      );

      const cancelledAt = new Date();

      await tx.giftOrder.update({
        where: { id: giftOrder.id },
        data: {
          refundStatus: 'CANCEL_SUCCESS',
          cancelledAt,
          cancelledAmount: `${cancelledAmount}`,
          gifticons: {
            update: gifticons.map((v) => ({
              where: { id: v.id },
              data: { refundStatus: 'CANCEL_SUCCESS', usedAt: cancelledAt },
            })),
          },
        },
      });
    });

    return true;
  }

  // 매출 목록 조회 (관리자)
  async seeGiftSalesByAdmin({
    take,
    skip,
    searchWord,
    startedAt,
    endedAt,
  }: SeeGiftSalesByAdminArgs) {
    const where: Prisma.GiftOrderWhereInput = {
      createdAt: { gte: startedAt ?? undefined, lt: endedAt ?? undefined },
      OR: searchWord
        ? [
            { giver: { personalInfo: { name: { contains: searchWord } } } },
            { corporation: { name: { contains: searchWord } } },
          ]
        : undefined,
    };

    const [results, totalCount] = await Promise.all([
      this.prisma.giftOrder.findMany({
        where,
        take,
        skip,
        include: {
          gift: { select: { name: true } },
          giver: {
            select: { email: true, personalInfo: { select: { name: true } } },
          },
          corporation: { select: { name: true, loginId: true } },
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.giftOrder.count({ where }),
    ]);

    const giftOrders = results.map((v) => {
      const giver = v.giver
        ? { name: v.giver.personalInfo.name, email: v.giver.email }
        : null;

      const corporation = v.corporation
        ? { name: v.corporation.name, loginId: v.corporation.loginId }
        : null;

      const calcAmount = v.cancelledAmount
        ? `${+v.cost - +v.cancelledAmount}`
        : `${+v.cost}`;

      return {
        ...v,
        giftName: v.gift.name,
        giver,
        corporation,
        calcAmount,
      };
    });

    return { giftOrders, totalCount };
  }
}
