import {
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import {
  PackagePaymentType,
  PaymentStatus,
  Prisma,
  PrismaClient,
} from '@prisma/client';
import { Role } from 'src/models';
import { PrismaService } from 'src/services';
import { ceilNumber100, createMerchantUid } from 'src/utils';
import { IamportService } from '../iamport/iamport.service';
import { CreateWaitPaymentByUserArgs, SeePaymentByAdminArgs } from './dto/args';

@Injectable()
export class PaymentService {
  private readonly prisma: PrismaClient;
  constructor(
    private readonly prismaService: PrismaService,
    private readonly iamportService: IamportService,
  ) {
    this.prisma = this.prismaService.getInstance();
  }

  async createWaitPaymentByUser(
    { amount, code }: CreateWaitPaymentByUserArgs,
    userId: string,
  ) {
    const merchantUid = createMerchantUid(userId);

    const data: Prisma.PaymentCreateInput = {
      amount,
      merchantUid,
      paymentStatus: PaymentStatus.WAIT,
      packagePaymentType: PackagePaymentType.ADVANCE,
      ownUser: { connect: { id: userId } },
    };

    if (code) {
      const gifticon = await this.prisma.gifticon
        .findFirstOrThrow({
          where: { userId, code, refundStatus: 'NONE', usedAt: null },
          include: { giftOrder: { include: { gift: true } } },
        })
        .catch(() => {
          throw new NotFoundException({
            message: '존재하지 않는 기프티콘 입니다.',
          });
        });

      data.gifticon = { connect: { id: gifticon.id } };

      data.amount = `${+amount - +gifticon.giftOrder.gift.price}`;
    }

    await this.prisma.payment.create({
      data,
    });

    return merchantUid;
  }

  //
  async seePaymentForPackage(imp_uid: string) {
    const { amount, status, merchantUid } =
      await this.iamportService.getPaymentInfoByImpUid(imp_uid);

    const payment = await this.prisma.payment.findFirst({
      where: { merchantUid },
    });

    const amountToBePaid = payment.amount;

    if (amount === +amountToBePaid) {
      switch (status) {
        case 'ready':
          /*  TODO:가상 계좌  발급 정보 저장 및 안내 알림톡 발송*/
          // const { vbank_num, vbank_date, vbank_name } = paymentData;

          return { status: 'vbankIssued', message: '가상 계좌 발급 완료' };
        case 'paid':
          // TODO: 성공 시 해야할 로직
          return { status: 'success', message: '일반 결제 성공' };
      }
    } else {
      return { status: 'forgery', message: '위조된 결제 시도' };
    }
  }

  async seePaymentsByAdmin(
    { take, skip, searchWord, email }: SeePaymentByAdminArgs,
    id: string,
    role: Role,
  ) {
    const where: Prisma.CounselWhereInput = { package: {}, isDelete: false };
    if (role === Role.HOSPITAL_ADMIN) {
      const hospitalAdmin = await this.prisma.hospitalAdmin.findUnique({
        where: { id },
      });

      where.package.hospitalId = hospitalAdmin.hospitalId;

      if (searchWord) {
        where.OR = [
          { package: { name: { contains: searchWord } } },
          { user: { personalInfo: { name: { contains: searchWord } } } },
          { reserver: { name: { contains: searchWord } } },
        ];
      }
    } else if (role === Role.ENTERPRISE_ADMIN) {
      const enterpiseAdmin = await this.prisma.enterpriseAdmin.findUnique({
        where: { id },
        select: { enterpriseId: true },
      });

      where.user = {
        personalInfo: { enterpriseId: enterpiseAdmin.enterpriseId },
      };

      where.package.enterprises = { some: { id: enterpiseAdmin.enterpriseId } };

      if (searchWord) {
        where.OR = [
          { package: { name: { contains: searchWord } } },
          { user: { personalInfo: { name: { contains: searchWord } } } },
          { package: { hospital: { name: { contains: searchWord } } } },
        ];
      }
    } else if (role === Role.PLATFORM_ADMIN) {
      if (email) {
        where.user = { email };
      }
      if (searchWord) {
        where.OR = [
          { package: { name: { contains: searchWord } } },
          { user: { personalInfo: { name: { contains: searchWord } } } },
          { package: { hospital: { name: { contains: searchWord } } } },
        ];
      }
    } else {
      throw new UnauthorizedException({ message: '권한이 없습니다.' });
    }

    const bridgeBase = await this.prisma.counselToPayment.findMany({
      orderBy: { id: 'desc' },
    });

    const base = await this.prisma.$transaction([
      ...bridgeBase.map((v) =>
        this.prisma.payment.findFirst({ where: { counselId: v.counselId } }),
      ),
    ]);

    const filteredBases = base.filter((v) => v);

    const counsels = await this.prisma.$transaction([
      ...filteredBases.map((v) =>
        this.prisma.counsel.findFirst({
          where: { id: v.counselId, ...where },
          include: {
            package: { include: { hospital: true, enterprises: true } },
            user: { include: { personalInfo: true } },
            reserver: true,
          },
        }),
      ),
    ]);

    const payments = counsels
      .filter((v) => v)
      .slice(skip, skip + take)
      .map((counsel, idx) => {
        const fee = counsel.fee
          ? ceilNumber100((+counsel.totalPrice * +counsel.fee) / 100)
          : 0;

        const calculated = `${+counsel.totalPrice - fee}`;

        return {
          ...counsel,
          calculated,
          paymentStatus: filteredBases[idx].paymentStatus,
        };
      });

    return {
      payments,
      totalCount: counsels.filter((v) => v).length,
    };
  }
}
