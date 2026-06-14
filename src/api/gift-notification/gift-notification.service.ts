import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { PrismaService } from 'src/services';
import {
  CreateGiftNotificationArgs,
  DeleteGiftNotificationArgs,
  UpdateGiftNotificationArgs,
} from './dto/args';

@Injectable()
export class GiftNotificationService {
  private readonly prisma: PrismaClient;

  constructor(private readonly prismaService: PrismaService) {
    this.prisma = this.prismaService.getInstance();
  }

  // 상품 고시 생성 (관리자)
  async createGiftNotification(data: CreateGiftNotificationArgs) {
    await this.prisma.giftNotification.create({
      data,
    });

    return true;
  }

  // 상품 고시 수정 (관리자)
  async updateGiftNotification({ giftId, inputs }: UpdateGiftNotificationArgs) {
    await Promise.all([
      ...inputs
        .filter((v) => v.id)
        .map(({ id }) =>
          this.prisma.giftNotification
            .findFirstOrThrow({ where: { id, isDelete: false, giftId } })
            .catch(() => {
              throw new NotFoundException({
                message: '존재하지 않는 상품 고시 입니다.',
              });
            }),
        ),
    ]);

    await Promise.all([
      ...inputs
        .filter((v) => v.id)
        .map(({ id, title, content }) =>
          this.prisma.giftNotification.update({
            where: { id },
            data: { title, content },
          }),
        ),
      ...inputs
        .filter((v) => !v.id)
        .map(({ title, content }) =>
          this.prisma.giftNotification.create({
            data: { giftId, title, content },
          }),
        ),
    ]).catch((e) => {
      console.log(e);
      throw new BadRequestException({
        message: '상품 고시 수정에 실패했습니다.',
      });
    });

    return true;
  }

  // 상품 고시 삭제 (관리자)
  async deleteGiftNotification({ giftId, inputs }: DeleteGiftNotificationArgs) {
    await Promise.all(
      inputs.map(({ id }) =>
        this.prisma.giftNotification
          .findFirstOrThrow({ where: { id, isDelete: false, giftId } })
          .catch(() => {
            throw new NotFoundException({
              message: '존재하지 않는 상품 고시 입니다.',
            });
          }),
      ),
    );

    await Promise.all(
      inputs.map(({ id }) =>
        this.prisma.giftNotification.update({
          where: {
            id,
          },
          data: { isDelete: true },
        }),
      ),
    );

    return true;
  }
}
