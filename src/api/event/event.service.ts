import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Prisma, PrismaClient } from '@prisma/client';
import { FileUpload } from 'graphql-upload';
import { RedisPackage } from 'src/models';
import { FileService, PrismaService } from 'src/services';
import { isEmpty } from 'src/utils';
import { IoredisService } from '../ioredis/ioredis.service';
import {
  CreateEventByPlatformAdminArgs,
  DeleteEventByPlatformAdmin,
  SeeEventDetailByPlatformAdminArgs,
  SeeEventDetailByUserArgs,
  SeeEventsByPlatformAdminArgs,
  SeeEventsByUserArgs,
  UpdateEventByPlatformAdminArgs,
  UpdateEventIndexByPlatformAdminArgs,
} from './dto/args';

@Injectable()
export class EventService {
  private readonly prisma: PrismaClient;
  constructor(
    private readonly prismaService: PrismaService,
    private readonly configService: ConfigService,
    private readonly fileService: FileService,
    private readonly ioredisService: IoredisService,
  ) {
    this.prisma = this.prismaService.getInstance();
  }
  //이벤트 목록 조회 (관리자)
  async seeEventsByPlatformAdmin({
    searchWord,
    skip,
    take,
  }: SeeEventsByPlatformAdminArgs) {
    const where: Prisma.EventWhereInput = { isDelete: false };

    if (searchWord) {
      where.OR = [
        { title: { contains: searchWord } },
        {
          packages: { some: { hospital: { name: { contains: searchWord } } } },
        },
        { packages: { some: { name: { contains: searchWord } } } },
      ];
    }

    const [events, totalCount] = await this.prisma.$transaction([
      this.prisma.event.findMany({
        skip,
        take,
        where,
        orderBy: [{ index: 'asc' }, { id: 'desc' }],
        include: { packages: { include: { hospital: true } } },
      }),
      this.prisma.event.count({ where }),
    ]);

    return { events, totalCount };
  }
  //이벤트 목록 조회 (사용자)
  async seeEventsByUser({ skip, take }: SeeEventsByUserArgs) {
    const where: Prisma.EventWhereInput = {
      isDelete: false,
    };
    const [bases, totalCount] = await this.prisma.$transaction([
      this.prisma.event.findMany({
        take,
        skip,
        where,
        include: { packages: { include: { hospital: true } } },
        orderBy: [{ index: 'asc' }, { id: 'desc' }],
      }),
      this.prisma.event.count({
        where,
      }),
    ]);

    const events = bases.map((v) => ({
      ...v,
      hospital: v.packages[0].hospital,
    }));

    return { events, totalCount };
  }
  //이벤트 상세 조회 (사용자)
  async seeEventDetailByUser({ id }: SeeEventDetailByUserArgs) {
    const event = await this.prisma.event.findFirst({
      where: { id, isDelete: false },
    });

    if (!event) {
      throw new NotFoundException({
        message: '삭제되었거나 존재하지 않는 이벤트입니다.',
      });
    }

    return event;
  }
  //이벤트 상세 조회 (관리자)
  async seeEventDetailByPlatformAdmin({
    id,
  }: SeeEventDetailByPlatformAdminArgs) {
    const event = await this.prisma.event.findFirst({
      where: { id, isDelete: false },
      include: { packages: { include: { hospital: true } } },
    });

    if (!event) {
      throw new NotFoundException({
        message: '삭제되었거나 존재하지 않는 이벤트입니다.',
      });
    }

    return event;
  }
  //이벤트 생성 (관리자)
  async createEventByPlatformAdmin({
    content,
    packageIds,
    thumbnail,
    title,
    bannerImage,
  }: CreateEventByPlatformAdminArgs) {
    const packageIdsSet = new Set(packageIds);

    const packages = await this.prisma.$transaction([
      ...[...packageIdsSet].map((v) =>
        this.prisma.package.findFirst({
          where: { id: v, isEvent: true },
          include: { event: true },
        }),
      ),
    ]);

    if (packages.includes(null)) {
      throw new NotFoundException({
        message: '존재하지 않거나 \n이벤트 패키지가 아닌 패키지입니다.',
      });
    }

    if (packages.length !== packageIds.length) {
      throw new BadRequestException({
        message: '이벤트는 이벤트 패키지만 등록 가능합니다.',
      });
    }
    const hospitalIdsSet = new Set(packages.map((v) => v.hospitalId));
    if ([...hospitalIdsSet].length > 1) {
      throw new BadRequestException({
        message: '패키지는 하나의 병원에서만 선택해야합니다.',
      });
    }

    if (packages.map((v) => v.eventId).filter((v) => !isEmpty(v)).length > 0) {
      throw new BadRequestException({
        message: '이미 이벤트가 등록된 패키지가 존재합니다.',
      });
    }
    await this.prisma.event.create({
      data: {
        content,
        thumbnail,
        bannerImage,
        title,
        packages: { connect: [...packageIdsSet].map((v) => ({ id: v })) },
      },
    });
    packages.map(async (v) => {
      const value = await this.ioredisService.hgetall(`PACKAGE=${v.id}`);
      const packageValue = value as unknown as RedisPackage;
      this.ioredisService.hset(`PACKAGE=${v.id}`, {
        ...packageValue,
        isEvent: true,
      });
    });

    return true;
  }
  //이벤트 수정 (관리자)
  async updateEventByPlatformAdmin({
    content,
    id,
    packageIds,
    thumbnail,
    title,
    bannerImage,
  }: UpdateEventByPlatformAdminArgs) {
    const event = await this.prisma.event.findFirst({
      where: { id, isDelete: false },
      include: { packages: true },
    });

    if (!event) {
      throw new NotFoundException({
        message: '삭제되었거나 존재하지 않는 이벤트입니다.',
      });
    }

    const data: Prisma.EventUpdateInput = {};

    const transactionArr = [];

    if (title) {
      data.title = title;
    }

    if (content) {
      data.content = content;
    }

    if (thumbnail) {
      data.thumbnail = thumbnail;
    }

    if (bannerImage) {
      data.bannerImage = bannerImage;
    }

    if (packageIds && packageIds.length) {
      const packageIdsSet = new Set(packageIds);

      const packages = await this.prisma.$transaction([
        ...[...packageIdsSet].map((v) =>
          this.prisma.package.findFirst({ where: { id: v, isEvent: true } }),
        ),
      ]);

      if (packages.length !== packageIds.length) {
        throw new BadRequestException({
          message: '이벤트는 이벤트 패키지만 등록 가능합니다.',
        });
      }

      const hospitalIdsSet = new Set(packages.map((v) => v.hospitalId));

      if ([...hospitalIdsSet].length > 1) {
        throw new BadRequestException({
          message: '패키지는 하나의 병원에서만 선택해야합니다.',
        });
      }

      if (
        packages.map((v) => v.eventId).filter((v) => !isEmpty(v) && v !== id)
          .length > 0
      ) {
        throw new BadRequestException({
          message: '이미 이벤트가 등록된 패키지가 존재합니다.',
        });
      }

      if (event.packages.length) {
        const originPackageIds = event.packages.map((v) => v.id); // isEvent false로 바꾸는 애들
        const newPackageIds = [...packageIdsSet]; // isEvent true로 바꾸는 애들
        transactionArr.push(
          this.prisma.event.update({
            data: {
              packages: {
                disconnect: event.packages.map((v) => ({ id: v.id })),
              },
            },
            where: { id },
          }),
        );
        Promise.all([
          originPackageIds.map(async (v) => {
            const value = await this.ioredisService.hgetall(`PACKAGE=${v}`);
            const packageValue = value as unknown as RedisPackage;
            this.ioredisService.hset(`PACKAGE=${v}`, {
              ...packageValue,
              isEvent: false,
            });
            newPackageIds.map(async (v) => {
              const value = await this.ioredisService.hgetall(`PACKAGE=${v}`);
              const packageValue = value as unknown as RedisPackage;
              this.ioredisService.hset(`PACKAGE=${v}`, {
                ...packageValue,
                isEvent: true,
              });
            });
          }),
        ]);
      }

      data.packages = { connect: [...packageIdsSet].map((v) => ({ id: v })) };
    }
    await this.prisma.$transaction([
      ...transactionArr,
      this.prisma.event.update({
        data,
        where: { id },
      }),
    ]);

    return true;
  }
  //이벤트 삭제 (관리자)
  async deleteEventByPlatformAdmin({ id }: DeleteEventByPlatformAdmin) {
    const event = await this.prisma.event.findFirst({
      where: { id, isDelete: false },
      include: { packages: true },
    });

    if (!event) {
      throw new NotFoundException({
        message: '이미 삭제되었거나 존재하지 않는 이벤트입니다.',
      });
    }

    await this.prisma.$transaction([
      this.prisma.event.update({
        data: {
          isDelete: true,
        },
        where: { id },
      }),
      this.prisma.package.updateMany({
        data: { isEvent: false, eventId: null, discountPrice: null },
        where: { eventId: id },
      }),
    ]);
    if (event.packages.length) {
      const originPackageIds = event.packages.map((v) => v.id);
      originPackageIds.map(async (v) => {
        const value = await this.ioredisService.hgetall(`PACKAGE=${v}`);
        const packageValue = value as unknown as RedisPackage;
        this.ioredisService.hset(`PACKAGE=${v}`, {
          ...packageValue,
          isEvent: false,
        });
      });
    }

    return true;
  }
  //이벤트 순서 변경 (관리자)
  async updateEventIndexByPlatformAdmin({
    ids,
  }: UpdateEventIndexByPlatformAdminArgs) {
    const idsSet = new Set(ids);
    const eventIds = [...idsSet];
    try {
      await this.prisma.$transaction(
        eventIds.map((v) => {
          return this.prisma.event.findUniqueOrThrow({
            where: { id: v },
          });
        }),
      );

      await this.prisma.$transaction(
        eventIds.map((v, index) => {
          return this.prisma.event.update({
            where: { id: v },
            data: { index },
          });
        }),
      );
    } catch (e) {
      if (e.message && e.message === 'No Event found') {
        throw new NotFoundException({
          message: '존재하지 않는 이벤트 입니다.',
        });
      } else {
        console.log(e);

        throw new BadRequestException({ message: e });
      }
    }

    return true;
  }
  //이벤트 이미지 업로드 (관리자)
  async uploadEventImage(file: FileUpload) {
    const fileBody = file.createReadStream();

    const bucket = this.configService.get('EVENT_IMAGES_BUCKET');

    const fileResult = await this.fileService.uploadFile(
      fileBody,
      file.filename,
      bucket,
    );

    return fileResult.Key;
  }
}
