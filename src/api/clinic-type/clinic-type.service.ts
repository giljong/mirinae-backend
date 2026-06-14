import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Prisma, PrismaClient } from '@prisma/client';
import { FileUpload } from 'graphql-upload';
import { FileService, PrismaService } from 'src/services';
import { IoredisService } from '../ioredis/ioredis.service';
import {
  CreateClinicTypeArgs,
  DeleteClinicTypeArgs,
  SeeHospitalClinicTypesArgs,
  UpdateClinicTypeArgs,
  UpdateClinicTypeIndexArgs,
  UpdateHospitalClinicTypesArgs,
} from './dto/args';
import { UpdateHospitalClinicTypesInput } from './dto/input';

@Injectable()
export class ClinicTypeService {
  private readonly prisma: PrismaClient;
  constructor(
    private readonly prismaService: PrismaService,
    private readonly fileService: FileService,
    private readonly configService: ConfigService,
    private readonly ioredisService: IoredisService,
  ) {
    this.prisma = this.prismaService.getInstance();
  }

  // 진료 항목 목록 조회
  async seeClinicTypes() {
    return await this.prisma.clinicType.findMany({
      where: { isDelete: false },
      orderBy: { index: 'asc' },
    });
  }

  // 병원별 진료 항목 조회
  async seeHospitalClinicTypes({ code }: SeeHospitalClinicTypesArgs) {
    const where: Prisma.ClinicTypeWhereInput = { isDelete: false };

    const hospital = await this.prisma.hospital.findUnique({
      where: { code },
      select: { clinicTypes: { where } },
    });

    if (!hospital) {
      throw new NotFoundException({ message: '존재하지 않는 병원 입니다.' });
    }

    const clinicTypes = await this.prisma.clinicType.findMany({
      where,
      orderBy: { index: 'asc' },
    });

    return clinicTypes.map((item) => {
      const isActive = hospital.clinicTypes.some((v) => v.id === item.id);

      return { ...item, isActive };
    });
  }

  // 병원별 진료 항목 수정 (관리자)
  async updateHospitalClinicTypes({
    code,
    clinicTypes,
  }: UpdateHospitalClinicTypesArgs) {
    const count = await this.prisma.hospital.count({ where: { code } });

    if (count < 1) {
      throw new BadRequestException({ message: '존재하지 않는 병원 입니다.' });
    }

    const flatteneds = clinicTypes.reduce((a, c) => {
      if (
        a.findIndex(
          ({ id, isActive }) => id === c.id && isActive === c.isActive,
        ) === -1
      ) {
        a.push(c);
      }

      return a;
    }, []) as UpdateHospitalClinicTypesInput[];

    try {
      await this.prisma.$transaction(
        flatteneds.map((clinicType) => {
          return this.prisma.clinicType.findFirstOrThrow({
            where: { id: clinicType.id, isDelete: false },
          });
        }),
      );
    } catch (e) {
      if (e.message === 'No ClinicType found') {
        throw new NotFoundException({
          message: '존재하지 않는 진료 항목 입니다.',
        });
      } else {
        throw new BadRequestException({ message: e.message ?? `${e}` });
      }
    }

    // db update data 정의
    const [connect, disconnect] = [
      flatteneds
        .filter((clinicType) => clinicType.isActive)
        .map((item) => ({ id: item.id })),
      flatteneds
        .filter((clinicType) => !clinicType.isActive)
        .map((item) => ({ id: item.id })),
    ];

    const data: Prisma.HospitalUpdateInput = {
      clinicTypes: {
        connect,
        disconnect,
      },
    };

    // redis update 목록 조회
    const redisClinicTypes = await Promise.all(
      flatteneds.map((clinicType) => {
        return this.ioredisService.lrange(
          `CLINIC_TYPE=${clinicType.id}`,
          0,
          -1,
        );
      }),
    );

    // db 업데이트
    await this.prisma.hospital.update({ where: { code }, data });

    // redis data 업데이트
    await Promise.all([
      // hash data 업데이트
      ...flatteneds.map((clinicType) => {
        const obj = {};

        const [key, value] = [
          `clinicTypeId${clinicType.id}`,
          clinicType.isActive ? 1 : 0,
        ];

        obj[key] = value;

        return this.ioredisService.hset(`${code}`, obj);
      }),
      // list data 업데이트
      ...flatteneds.map((clinicType, index) => {
        const foundIndex = redisClinicTypes[index].indexOf(`${code}`);

        const key = `CLINIC_TYPE=${clinicType.id}`;

        if (clinicType.isActive) {
          if (foundIndex < 0) {
            return this.ioredisService.rpush(key, [code]);
          }
        } else {
          if (foundIndex > -1) {
            return this.ioredisService.lrem(key, 1, code);
          }
        }
      }),
    ]);

    return true;
  }

  // 진료 항목 생성 (관리자)
  async createClinicType(
    { name }: CreateClinicTypeArgs,
    imageFile: FileUpload,
  ) {
    const count = await this.prisma.clinicType.count({
      where: { name, isDelete: false },
    });

    if (count > 0) {
      throw new BadRequestException({
        message: '이미 존재하는 진료 항목 입니다.',
      });
    }

    const image = await this.uploadClinicTypeImage(imageFile);

    await this.prisma.clinicType.create({ data: { name, image } });

    return true;
  }

  // 진료 항목 수정 (관리자)
  async updateClinicType(
    { id, name }: UpdateClinicTypeArgs,
    imageFile: FileUpload,
  ) {
    const count = await this.prisma.clinicType.count({ where: { id } });

    if (count < 1) {
      throw new NotFoundException({
        message: '존재하지 않는 진료 항목 입니다.',
      });
    }

    const data: Prisma.ClinicTypeUpdateInput = {};

    if (name) {
      data.name = name;
    }

    if (imageFile) {
      const image = await this.uploadClinicTypeImage(imageFile);

      data.image = image;
    }

    await this.prisma.clinicType.update({ where: { id }, data });

    return true;
  }

  // 진료 항목 삭제 (관리자)
  async deleteClinicType({ id }: DeleteClinicTypeArgs) {
    const clinicType = await this.prisma.clinicType.findUnique({
      where: { id },
      include: { hospitals: true },
    });

    if (!clinicType) {
      throw new NotFoundException({
        message: '존재하지 않는 진료 항목 입니다.',
      });
    }

    if (clinicType.isDelete) {
      throw new BadRequestException({
        message: '이미 삭제된 진료 항목 입니다.',
      });
    }

    if (clinicType.hospitals.length > 0) {
      await this.prisma.clinicType.update({
        where: { id },
        data: { isDelete: true },
      });
    } else {
      await this.prisma.clinicType.delete({ where: { id } });
    }

    return true;
  }
  //진료항목 순서 수정 (관리자)
  async updateClinicTypeIndex({ clinicTypes }: UpdateClinicTypeIndexArgs) {
    try {
      await this.prisma.$transaction(
        clinicTypes.map((v) => {
          return this.prisma.clinicType.findUniqueOrThrow({
            where: { id: v.id },
          });
        }),
      );

      await this.prisma.$transaction(
        clinicTypes.map((v, index) => {
          return this.prisma.clinicType.update({
            where: { id: v.id },
            data: { index },
          });
        }),
      );
    } catch (e) {
      if (e.message && e.message === 'No ClinicType found') {
        throw new NotFoundException({
          message: '존재하지 않는 진료항목 입니다.',
        });
      } else {
        console.log(e);

        throw new BadRequestException({ message: e });
      }
    }

    return true;
  }

  // 진료 항목 이미지 업로드 (관리자)
  private async uploadClinicTypeImage(file: FileUpload) {
    const fileBody = file.createReadStream();

    const bucket = this.configService.get('CLINIC_TYPE_IMAGES_BUCKET');

    const fileResult = await this.fileService.uploadFile(
      fileBody,
      file.filename,
      bucket,
    );

    return fileResult.Key;
  }
}
