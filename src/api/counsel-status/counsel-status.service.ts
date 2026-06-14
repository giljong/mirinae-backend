import {
  BadRequestException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { PaymentStatus, Prisma, PrismaClient } from '@prisma/client';
import { CounselStatusType, PackagePaymentType, Role } from 'src/models';
import { PrismaService } from 'src/services';
import {
  CreateCounselStatusArgs,
  UpdateCounselStatusContentArgs,
} from './dto/args';
import * as moment from 'moment';
import { TransferHospitalBizmsgService } from '../bizmsg/services';
import { IamportService } from '../iamport/iamport.service';

@Injectable()
export class CounselStatusService {
  private readonly prisma: PrismaClient;
  constructor(
    private readonly prismaService: PrismaService,
    private readonly transferHospitalBizmsgService: TransferHospitalBizmsgService,
    private readonly iamportService: IamportService,
  ) {
    this.prisma = this.prismaService.getInstance();
  }

  // 상담 현황 생성
  async createCounselStatus(
    { counselId, type, content, fixedReservationDate }: CreateCounselStatusArgs,
    role: Role,
    writerId: string,
  ) {
    if (role === Role.HOSPITAL_ADMIN) {
      if (
        type !== CounselStatusType.FIX_RESERVATION &&
        type !== CounselStatusType.CANCEL_RESERVATION &&
        type !== CounselStatusType.CHECKUP_COMPLETE &&
        type !== CounselStatusType.HOSPITAL_ONGOING &&
        type !== CounselStatusType.HOSPITAL_STAY
      ) {
        throw new UnauthorizedException({
          message: '해당 상태로 변경할 권한이 없습니다.',
        });
      }
    }

    const now = new Date();

    const counsel = await this.prisma.counsel.findUnique({
      where: { id: counselId },
      include: {
        reserver: true,
        package: { include: { hospital: true } },
        user: {
          include: {
            counsels: true,
            enterpriseCodes: {
              where: {
                startedAt: { lte: now },
                endedAt: { gt: now },
              },
              include: { enterprise: true },
            },
            personalInfo: { include: { enterprise: true } },
          },
        },
      },
    });

    if (!counsel) {
      throw new NotFoundException({
        message: '존재하지 않는 상담 내역 입니다.',
      });
    }

    switch (counsel.latestCounselStatusType) {
      case CounselStatusType.CHECKUP_COMPLETE:
        if (counsel.enterpriseCodeId) {
          const enterpriseCodeCheck = counsel.user.enterpriseCodes
            .filter(
              (code) =>
                // 이 상담에 쓰인 기업 추천 코드 이외에
                code.id !== counsel.enterpriseCodeId &&
                counsel.user &&
                code.enterpriseId === counsel.user.personalInfo.enterpriseId,
            )
            .findIndex(
              (i) =>
                counsel.user.counsels.findIndex(
                  (v) =>
                    v.enterpriseCodeId === i.id &&
                    v.latestCounselStatusType !== CounselStatusType.CANCEL &&
                    v.latestCounselStatusType !==
                      CounselStatusType.CANCEL_RESERVATION,
                ) < 0,
            );

          if (enterpriseCodeCheck > -1) {
            throw new BadRequestException({
              message: '이미 다른 유효한 추천 코드가 발급된 회원입니다.',
            });
          }
        }

        break;
    }

    if (
      type !== CounselStatusType.STAY &&
      type !== CounselStatusType.CANCEL &&
      type !== CounselStatusType.CANCEL_RESERVATION &&
      type !== CounselStatusType.ONGOING
    ) {
      if (!counsel.packageId) {
        throw new BadRequestException({
          message: '먼저 패키지를 선택해야 합니다.',
        });
      }
    }

    const data: Prisma.CounselStatusCreateInput = {
      counsel: { connect: { id: counselId } },
      type,
      content,
    };

    const counselUpdateData: Prisma.CounselUpdateInput = {
      latestCounselStatusType: type,
    };

    if (type === CounselStatusType.FIX_RESERVATION) {
      if (!fixedReservationDate) {
        throw new BadRequestException({
          message: '예약 확정일을 입력해야 합니다.',
        });
      }

      counselUpdateData.fixedReservationDate = fixedReservationDate;
    }

    if (role === Role.PLATFORM_ADMIN) {
      data.platformAdmin = { connect: { id: writerId } };
    } else if (role === Role.HOSPITAL_ADMIN) {
      data.hospitalAdmin = { connect: { id: writerId } };
    } else {
      throw new UnauthorizedException({ message: '권한이 없습니다.' });
    }

    let name = '';
    let phone = '';

    if (counsel.user) {
      const { name: userName, phone: userPhone } = counsel.user.personalInfo;
      name = userName;
      phone = userPhone;
    }

    if (counsel.reserver) {
      name = counsel.reserver.name;
      phone = counsel.reserver.phone;
    }

    await this.prisma.$transaction(
      async (tx) => {
        await tx.counselStatus.create({
          data,
        });

        await tx.counsel.update({
          where: { id: counselId },
          data: counselUpdateData,
        });

        if (type === CounselStatusType.CHECKUP_COMPLETE) {
          const payment = await tx.payment.findFirst({
            where: { counselId },
          });

          if (payment) {
            await tx.payment.update({
              data: {
                paymentStatus: PaymentStatus.SUCCESS,
              },
              where: { counselId: counsel.id },
            });
          }
        }

        if (
          type === CounselStatusType.CANCEL ||
          type === CounselStatusType.CANCEL_RESERVATION
        ) {
          const payment = await tx.payment
            .findFirstOrThrow({
              where: { counselId: counsel.id },
              include: { gifticon: true },
            })
            .catch(() => {
              throw new NotFoundException({
                message: '존재하지 않는 결제 내역 입니다.',
              });
            });

          if (
            payment?.packagePaymentType === PackagePaymentType.ADVANCE &&
            payment?.paymentStatus === PaymentStatus.SUCCESS
          ) {
            await this.iamportService.cancelPaymentByImpUid(
              payment.impUid,
              +payment.amount,
              '관리자 상담 취소',
            );

            if (payment.gifticon) {
              await tx.gifticon.update({
                where: { id: payment.gifticon.id },
                data: { usedAt: null, paymentId: null },
              });
            }
          }

          await tx.payment.update({
            where: { counselId: counsel.id },
            data: {
              paymentStatus: PaymentStatus.CANCEL,
            },
          });
        }
      },
      { maxWait: 20000, timeout: 50000 }, // default (maxWait: 2000, timeout: 5000)
    );

    switch (type) {
      case CounselStatusType.TRANSFER_COMPLETE:
        await this.transferHospitalBizmsgService
          .run({
            phone,
            hospitalName: counsel.package?.hospital?.name ?? '',
            name,
          })
          .catch((e) =>
            console.log(
              `${moment().format(
                'YYYY-MM-DD HH:mm:ss',
              )} [ERROR] ${role} ${writerId} ${e.message ?? e}`,
            ),
          );
        break;

      default:
        break;
    }

    return counsel.package?.hospitalId ?? null;
  }

  // 상담 내용 수정
  async updateCounselStatus(
    { content, counselStatusId }: UpdateCounselStatusContentArgs,
    role: Role,
    writerId: string,
  ) {
    const counselStatus = await this.prisma.counselStatus.findUnique({
      where: {
        id: counselStatusId,
      },
      select: {
        type: true,
      },
    });
    if (!counselStatus) {
      throw new BadRequestException({
        message: '존재하지 않는 상담 내용입니다.',
      });
    }

    if (role === Role.HOSPITAL_ADMIN) {
      if (
        counselStatus.type !== CounselStatusType.FIX_RESERVATION &&
        counselStatus.type !== CounselStatusType.CANCEL_RESERVATION &&
        counselStatus.type !== CounselStatusType.CHECKUP_COMPLETE &&
        counselStatus.type !== CounselStatusType.HOSPITAL_ONGOING
      ) {
        throw new UnauthorizedException({
          message: '해당 상태의 상담 내용을 변경할 권한이 없습니다.',
        });
      }
    }
    const transactionArr = [];
    const data: Prisma.CounselStatusUpdateInput = {
      content,
    };
    transactionArr.push(
      this.prisma.counselStatus.update({
        where: { id: counselStatusId },
        data: {
          hospitalAdmin: { disconnect: true },
          platformAdmin: { disconnect: true },
        },
      }),
    );
    if (role === Role.PLATFORM_ADMIN) {
      data.platformAdmin = { connect: { id: writerId } };
    } else if (role === Role.HOSPITAL_ADMIN) {
      data.hospitalAdmin = { connect: { id: writerId } };
    } else {
      throw new UnauthorizedException({ message: '권한이 없습니다.' });
    }

    transactionArr.push(
      this.prisma.counselStatus.update({
        data,
        where: {
          id: counselStatusId,
        },
      }),
    );

    await this.prisma.$transaction([...transactionArr]);

    return true;
  }
}
