import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  CheckupMediumType,
  CheckupSmallType,
  Prisma,
  PrismaClient,
} from '@prisma/client';
import { PrismaService } from 'src/services';
import {
  CreateCheckupMediumTypeArgs,
  DeleteCheckupMediumTypeArgs,
  UpdateCheckupMediumTypeArgs,
  UpdateCheckupMediumTypeIndexArgs,
  UpdateCheckupMediumTypeParentArgs,
} from './dto/args';
import { customFlat } from 'src/utils';
import { IoredisService } from '../ioredis/ioredis.service';

@Injectable()
export class CheckupMediumTypeService {
  private readonly prisma: PrismaClient;
  constructor(
    private readonly prismaService: PrismaService,
    private readonly ioredisService: IoredisService,
  ) {
    this.prisma = this.prismaService.getInstance();
  }

  // 검진 중분류 조회
  async seeCheckupMediumTypes() {
    return await this.prisma.checkupMediumType.findMany({
      where: { isDelete: false },
      include: {
        checkupSmallTypes: {
          where: { isDelete: false },
          orderBy: { name: 'asc' },
        },
        checkupLargeType: true,
      },
      orderBy: [{ index: 'asc' }, { name: 'asc' }],
    });
  }

  // 검진 중분류 등록
  async createCheckupMediumType({
    name,
    checkupLargeTypeId,
  }: CreateCheckupMediumTypeArgs) {
    await this.prisma.checkupMediumType.create({
      data: { name, checkupLargeType: { connect: { id: checkupLargeTypeId } } },
    });

    return true;
  }

  // 검진 중분류 수정
  async updateCheckupMediumType({ id, name }: UpdateCheckupMediumTypeArgs) {
    const checkupMediumTypeCount = await this.prisma.checkupMediumType.count({
      where: { id },
    });

    if (checkupMediumTypeCount < 1) {
      throw new BadRequestException({
        message: '존재하지 않는 중분류입니다.',
      });
    }

    await this.prisma.checkupMediumType.update({
      where: { id },
      data: { name },
    });

    return true;
  }

  // 검진 중분류 삭제 (관리자)
  async deleteCheckupMediumType({ ids }: DeleteCheckupMediumTypeArgs) {
    try {
      const checkupMediumTypes = await this.prisma.$transaction(
        ids.map((id) => {
          return this.prisma.checkupMediumType.findUniqueOrThrow({
            where: { id },
            include: {
              checkupSmallTypes: {
                include: { packageToCheckupSmallTypes: true },
              },
            },
          });
        }),
      );

      const deletedMTypes = checkupMediumTypes
        .filter((v) => !v.checkupSmallTypes || v.checkupSmallTypes.length === 0)
        .map((mType) => {
          return this.prisma.checkupMediumType.delete({
            where: { id: mType.id },
          });
        });

      const data = { isDelete: true };

      const updatedMTypes = checkupMediumTypes
        .filter((v) => v.checkupSmallTypes.length > 0)
        .map((mType) => {
          const deletedSTypes = mType.checkupSmallTypes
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

          const updatedSTypes = mType.checkupSmallTypes
            .filter((v) => v.packageToCheckupSmallTypes.length > 0)
            .map((sType) => {
              return this.prisma.checkupSmallType.update({
                where: { id: sType.id },
                data,
              });
            });

          const result: (
            | Prisma.Prisma__CheckupMediumTypeClient<CheckupMediumType>
            | Prisma.Prisma__CheckupSmallTypeClient<CheckupSmallType>
          )[] = [...deletedSTypes, ...updatedSTypes];

          if (updatedSTypes.length === 0) {
            result.push(
              this.prisma.checkupMediumType.delete({ where: { id: mType.id } }),
            );
          } else {
            result.push(
              this.prisma.checkupMediumType.update({
                where: { id: mType.id },
                data,
              }),
            );
          }

          return result;
        });

      await this.prisma.$transaction([
        ...deletedMTypes,
        ...customFlat(updatedMTypes),
      ]);
    } catch (e) {
      if (e.message === 'No CheckupMediumType found') {
        throw new NotFoundException({
          message: '존재하지 않는 중분류 입니다.',
        });
      } else {
        throw new BadRequestException({ message: e.message ?? `${e}` });
      }
    }

    return true;
  }

  // 중분류 정렬 순서 수정 (관리자)
  async updateCheckupMediumTypeIndex({
    checkupMediumTypes,
  }: UpdateCheckupMediumTypeIndexArgs) {
    try {
      await this.prisma.$transaction(
        checkupMediumTypes.map((v) => {
          return this.prisma.checkupMediumType.findUniqueOrThrow({
            where: { id: v.id },
          });
        }),
      );

      await this.prisma.$transaction(
        checkupMediumTypes.map((v, index) => {
          return this.prisma.checkupMediumType.update({
            where: { id: v.id },
            data: { index },
          });
        }),
      );
    } catch (e) {
      if (e.message && e.message === 'No CheckupMediumType found') {
        throw new NotFoundException({
          message: '존재하지 않는 중분류 입니다.',
        });
      } else {
        console.log(e);

        throw new BadRequestException({ message: e });
      }
    }

    return true;
  }
  //검진 중분류 대분류 변경 (관리자)
  async updateCheckupMediumTypeParent({
    checkupLargeTypeId,
    checkupMediumTypeIds,
  }: UpdateCheckupMediumTypeParentArgs) {
    const mediumTypes = await this.prisma.$transaction(
      checkupMediumTypeIds.map((v) =>
        this.prisma.checkupMediumType.findFirst({
          where: { id: v, isDelete: false },
        }),
      ),
    );

    if (mediumTypes.length !== checkupMediumTypeIds.length) {
      throw new NotFoundException({ message: '존재하지 않는 중분류입니다.' });
    }

    await this.prisma.checkupMediumType.updateMany({
      data: { checkupLargeTypeId },
      where: { id: { in: checkupMediumTypeIds } },
    });

    return true;
  }
}
