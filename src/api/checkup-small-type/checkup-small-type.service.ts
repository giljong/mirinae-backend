import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, PrismaClient } from '@prisma/client';
import { PrismaService } from 'src/services';
import { IoredisService } from '../ioredis/ioredis.service';
import {
  CreateCheckupSmallTypeArgs,
  DeleteCheckupSmallTypeArgs,
  SeeCheckupSmallTypesArgs,
  UpdateCheckupSmallTypeArgs,
} from './dto/args';

@Injectable()
export class CheckupSmallTypeService {
  private readonly prisma: PrismaClient;
  constructor(
    private readonly prismaService: PrismaService,
    private readonly ioredisService: IoredisService,
  ) {
    this.prisma = this.prismaService.getInstance();
  }

  // 검진 소분류 조회
  async seeCheckupSmallTypes({
    checkupMediumTypeId,
  }: SeeCheckupSmallTypesArgs) {
    return await this.prisma.checkupSmallType.findMany({
      where: { checkupMediumTypeId, isDelete: false },
      orderBy: { name: 'asc' },
    });
  }

  // 검진 소분류 등록
  async createCheckupSmallType({
    checkupMediumTypeId,
    name,
    description,
  }: CreateCheckupSmallTypeArgs) {
    const count = await this.prisma.checkupMediumType.count({
      where: { id: checkupMediumTypeId, isDelete: false },
    });

    if (count < 1) {
      throw new NotFoundException({ message: '존재하지 않는 중분류 입니다.' });
    }

    await this.prisma.checkupSmallType.create({
      data: { checkupMediumTypeId, name, description },
    });

    return true;
  }

  // 검진 소분류 수정
  async updateCheckupSmallType({
    id,
    name,
    description,
  }: UpdateCheckupSmallTypeArgs) {
    const data: Prisma.CheckupSmallTypeUpdateInput = {};
    const checkupSmallTypeCount = await this.prisma.checkupSmallType.count({
      where: { id },
    });
    if (checkupSmallTypeCount < 1) {
      throw new BadRequestException({
        message: '존재 하지 않는 소분류 입니다.',
      });
    }
    if (name) {
      data.name = name;
    }

    if (description) {
      data.description = description;
    }

    await this.prisma.checkupSmallType.update({
      where: { id },
      data,
    });

    return true;
  }

  // 검진 소분류 삭제
  async deleteCheckupSmallType({ ids }: DeleteCheckupSmallTypeArgs) {
    try {
      const checkupSmallTypes = await this.prisma.$transaction(
        ids.map((id) => {
          return this.prisma.checkupSmallType.findUniqueOrThrow({
            where: { id },
            include: { packageToCheckupSmallTypes: true },
          });
        }),
      );

      const data = { isDelete: true };

      const deletedSTypes = checkupSmallTypes
        .filter(
          (v) =>
            !v.packageToCheckupSmallTypes ||
            v.packageToCheckupSmallTypes.length === 0,
        )
        .map((sType) => {
          return this.prisma.checkupSmallType.delete({
            where: { id: sType.id },
          });
        });

      const updatedSTypes = checkupSmallTypes
        .filter((v) => v.packageToCheckupSmallTypes.length > 0)
        .map((sType) => {
          return this.prisma.checkupSmallType.update({
            where: { id: sType.id },
            data,
          });
        });

      await this.prisma.$transaction([...deletedSTypes, ...updatedSTypes]);
    } catch (e) {
      if (e.message === 'No CheckupSmallType found') {
        throw new NotFoundException({
          message: '존재하지 않는 소분류 입니다.',
        });
      } else {
        throw new BadRequestException({ message: e.message ?? `${e}` });
      }
    }

    return true;
  }
}
