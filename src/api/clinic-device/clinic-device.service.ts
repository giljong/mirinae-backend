import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, PrismaClient } from '@prisma/client';
import { PrismaService } from 'src/services';
import {
  CreateClinicDeviceArgs,
  DeleteClinicDeviceArgs,
  UpdateClinicDeviceArgs,
  UpdateHospitalClinicDevicesArgs,
} from './dto/args';
import { UpdateHospitalClinicDevicesInput } from './dto/input';

@Injectable()
export class ClinicDeviceService {
  private readonly prisma: PrismaClient;
  constructor(private readonly prismaService: PrismaService) {
    this.prisma = this.prismaService.getInstance();
  }

  // 의료 장비 목록 조회
  async seeClinicDevices() {
    return await this.prisma.clinicDevice.findMany({
      where: { isDelete: false },
    });
  }

  // 병원별 의료 장비 목록 조회
  async seeHospitalClinicDevices({ code }) {
    const where: Prisma.ClinicDeviceWhereInput = { isDelete: false };

    const hospital = await this.prisma.hospital.findUnique({
      where: { code },
      select: { code: true, clinicDevices: { where } },
    });

    if (!hospital) {
      throw new NotFoundException({ message: '존재하지 않는 병원 입니다.' });
    }

    const clinicDevices = await this.prisma.clinicDevice.findMany({
      where,
    });

    return clinicDevices.map((item) => {
      const isActive = hospital.clinicDevices.some((v) => v.id === item.id);

      return { ...item, isActive };
    });
  }

  // 의료 장비 생성 (관리자)
  async createClinicDevice({ name }: CreateClinicDeviceArgs) {
    const code = `M${new Date().getTime()}`;

    const [nameCount, codeCount] = await this.prisma.$transaction([
      this.prisma.clinicDevice.count({ where: { name } }),
      this.prisma.clinicDevice.count({ where: { code } }),
    ]);

    if (nameCount > 0) {
      throw new BadRequestException({
        message: '이미 존재하는 의료 장비명 입니다.',
      });
    }

    const data: Prisma.ClinicDeviceCreateInput = { name, code };

    if (codeCount > 0) {
      data.code = `M${new Date().getTime()}`;
    }

    await this.prisma.clinicDevice.create({
      data,
    });

    return true;
  }

  // 의료 장비 수정 (관리자)
  async updateClinicDevice({ id, name }: UpdateClinicDeviceArgs) {
    const count = await this.prisma.clinicDevice.count({ where: { id } });

    if (count < 1) {
      throw new NotFoundException({
        message: '존재하지 않는 의료 장비 입니다.',
      });
    }

    await this.prisma.clinicDevice.update({ where: { id }, data: { name } });

    return true;
  }

  // 의료 장비 삭제 (관리자)
  async deleteClinicDevice({ id }: DeleteClinicDeviceArgs) {
    const clinicDevice = await this.prisma.clinicDevice.findUnique({
      where: { id },
      include: { hospitals: true },
    });

    if (!clinicDevice) {
      throw new NotFoundException({
        message: '존재하지 않는 의료 장비 입니다.',
      });
    }

    if (clinicDevice.isDelete) {
      throw new BadRequestException({
        message: '이미 삭제된 의료 장비 입니다.',
      });
    }

    if (clinicDevice.hospitals.length > 0) {
      await this.prisma.clinicDevice.update({
        where: { id },
        data: { isDelete: true },
      });
    } else {
      await this.prisma.clinicDevice.delete({ where: { id } });
    }

    return true;
  }

  // 병원별 의료 장비 수정 (관리자)
  async updateHospitalClinicDevices({
    code,
    clinicDevices,
  }: UpdateHospitalClinicDevicesArgs) {
    const count = await this.prisma.hospital.count({ where: { code } });

    if (count < 1) {
      throw new BadRequestException({ message: '존재하지 않는 병원 입니다.' });
    }

    const flatteneds = clinicDevices.reduce((a, c) => {
      if (
        a.findIndex(
          ({ id, isActive }) => id === c.id && isActive === c.isActive,
        ) === -1
      ) {
        a.push(c);
      }

      return a;
    }, []) as UpdateHospitalClinicDevicesInput[];

    try {
      await this.prisma.$transaction(
        flatteneds.map((clinicDevice) => {
          return this.prisma.clinicDevice.findUniqueOrThrow({
            where: { id: clinicDevice.id },
          });
        }),
      );
    } catch (e) {
      if (e.message === 'No ClinicDevice found') {
        throw new NotFoundException({
          message: '존재하지 않는 의료 장비 입니다.',
        });
      } else {
        throw new BadRequestException({ message: e.message ?? `${e}` });
      }
    }

    // db update data 정의
    const [connect, disconnect] = [
      flatteneds
        .filter((clinicDevice) => clinicDevice.isActive)
        .map((item) => ({ id: item.id })),
      flatteneds
        .filter((clinicDevice) => !clinicDevice.isActive)
        .map((item) => ({ id: item.id })),
    ];

    const data: Prisma.HospitalUpdateInput = {
      clinicDevices: {
        connect,
        disconnect,
      },
    };

    // db 업데이트
    await this.prisma.hospital.update({ where: { code }, data });

    return true;
  }
}
