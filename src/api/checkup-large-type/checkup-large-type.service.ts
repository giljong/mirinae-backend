import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { PrismaService } from 'src/services';
import { IoredisService } from '../ioredis/ioredis.service';
import {
  CreateCheckupLargeTypeArgs,
  DeleteCheckupLargeTypeArgs,
  UpdateCheckupLargeTypeArgs,
} from './dto/args';

@Injectable()
export class CheckupLargeTypeService {
  private readonly prisma: PrismaClient;
  constructor(
    private readonly prismaService: PrismaService,
    private readonly ioredisService: IoredisService,
  ) {
    this.prisma = this.prismaService.getInstance();
  }

  // 검진 대분류 조회
  async seeCheckupLargeTypes() {
    return await this.prisma.checkupLargeType.findMany({
      include: {
        checkupMediumTypes: {
          where: { isDelete: false },
          include: { checkupSmallTypes: true },
          orderBy: [{ index: 'asc' }, { name: 'asc' }],
        },
      },
    });
  }

  // 검진 대분류 등록
  async createCheckupLargeType({ name }: CreateCheckupLargeTypeArgs) {
    const count = await this.prisma.checkupLargeType.count({ where: { name } });

    if (count > 0) {
      throw new BadRequestException({
        message: '이미 존재하는 대분류명 입니다.',
      });
    }

    await this.prisma.checkupLargeType.create({ data: { name } });
    return true;
  }

  // 검진 대분류 수정
  async updateCheckupLargeType({ id, name }: UpdateCheckupLargeTypeArgs) {
    const count = await this.prisma.checkupLargeType.count({ where: { name } });
    const checkupLargeTypeCount = await this.prisma.checkupLargeType.count({
      where: { id },
    });

    if (count > 0) {
      throw new BadRequestException({
        message: '이미 존재하는 대분류명 입니다.',
      });
    }
    if (checkupLargeTypeCount < 1) {
      throw new BadRequestException({
        message: '존재 하지 않는 대분류입니다.',
      });
    }

    await this.prisma.checkupLargeType.update({
      where: { id },
      data: { name },
    });

    return true;
  }

  async deleteCheckupLargeType({ id }: DeleteCheckupLargeTypeArgs) {
    const count = await this.prisma.checkupLargeType.count({
      where: { id },
    });

    if (count < 1) {
      throw new NotFoundException({
        message: '존재하지 않는 대분류 입니다.',
      });
    }

    const data = { isDelete: true };

    await this.prisma.$transaction([
      this.prisma.checkupLargeType.update({
        where: { id },
        data,
      }),
      this.prisma.checkupMediumType.updateMany({
        where: { checkupLargeTypeId: id },
        data: { checkupLargeTypeId: null },
      }),
    ]);

    return true;
  }
}
