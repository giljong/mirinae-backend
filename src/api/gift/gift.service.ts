import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, PrismaClient } from '@prisma/client';
import { PrismaService } from 'src/services';
import {
  CreateGiftArgs,
  DeleteGiftArgs,
  SeeGiftArgs,
  SeeGiftsArgs,
  UpdateGiftArgs,
} from './dto/args';

@Injectable()
export class GiftService {
  private readonly prisma: PrismaClient;

  constructor(private readonly prismaService: PrismaService) {
    this.prisma = this.prismaService.getInstance();
  }

  // 상품 목록 조회
  async seeGifts({ take, skip, searchWord }: SeeGiftsArgs, isAdmin: boolean) {
    const where: Prisma.GiftWhereInput = {
      name: searchWord ? { contains: searchWord } : undefined,
      isVisible: isAdmin ? undefined : true,
      isDelete: false,
    };

    const [gifts, totalCount] = await this.prisma.$transaction([
      this.prisma.gift.findMany({
        where,
        take,
        skip,
        include: { giftFiles: { where: { isDelete: false } } },
        orderBy: { index: 'asc' },
      }),
      this.prisma.gift.count({ where }),
    ]);

    return {
      gifts,
      totalCount,
    };
  }

  // 상품 상세 조회
  async seeGift({ id }: SeeGiftArgs) {
    return await this.prisma.gift
      .findFirstOrThrow({
        where: { id, isDelete: false },
        include: {
          giftFiles: { where: { isDelete: false } },
          giftNotifications: { where: { isDelete: false } },
        },
      })
      .catch(() => {
        throw new NotFoundException({ message: '존재하지 않는 상품 입니다.' });
      });
  }

  // 상품 생성 (관리자)
  async createGift({
    name,
    price,
    minQuantity,
    maxQuantity,
    info,
    isVisible,
    giftFiles,
    giftNotifications,
  }: CreateGiftArgs) {
    await this.prisma.gift.create({
      data: {
        name,
        price,
        minQuantity,
        maxQuantity,
        info,
        isVisible,
        giftFiles: { create: giftFiles },
        giftNotifications: {
          create: giftNotifications,
        },
      },
    });

    return true;
  }

  // 상품 수정 (관리자)
  async updateGift({
    id,
    name,
    price,
    minQuantity,
    maxQuantity,
    info,
    isVisible,
  }: UpdateGiftArgs) {
    await this.prisma.gift
      .findFirstOrThrow({
        where: {
          id,
          isDelete: false,
        },
      })
      .catch(() => {
        throw new BadRequestException({
          message: '존재하지 않는 상품 입니다.',
        });
      });

    await this.prisma.gift.update({
      where: {
        id,
      },
      data: { name, price, minQuantity, maxQuantity, info, isVisible },
    });

    return true;
  }

  // 상품 삭제 (관리자)
  async deleteGift({ id }: DeleteGiftArgs) {
    await this.prisma.gift
      .findFirstOrThrow({ where: { id, isDelete: false } })
      .catch(() => {
        throw new BadRequestException({ message: '존재하지 않는 FAQ 입니다.' });
      });

    await this.prisma.gift.update({
      where: {
        id,
      },
      data: { isDelete: true },
    });

    return true;
  }
}
