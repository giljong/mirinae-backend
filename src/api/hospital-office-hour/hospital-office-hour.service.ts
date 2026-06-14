import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { PrismaService } from 'src/services';
import { UpdateHospitalOfficeHourArgs } from './dto/args';

@Injectable()
export class HospitalOfficeHourService {
  private readonly prisma: PrismaClient;
  constructor(private readonly prismaService: PrismaService) {
    this.prisma = this.prismaService.getInstance();
  }

  // 병원 진료 시간 수정 (관리자)
  async updateHospitalOfficeHour({
    code,
    weekday,
    saturday,
    sunday,
    holiday,
    lunchTime,
    dayOff,
    nightClinic,
  }: UpdateHospitalOfficeHourArgs) {
    const hospital = await this.prisma.hospital.findUnique({
      where: { code },
      include: { hospitalOfficeHour: true },
    });

    if (!hospital) {
      throw new NotFoundException({ message: '존재하지 않는 병원 입니다.' });
    }

    const data: {
      weekday: string;
      saturday: string;
      sunday: string;
      holiday: string;
      lunchTime: string;
      dayOff: string;
      nightClinic: string;
    } = {
      weekday,
      saturday,
      sunday,
      holiday,
      lunchTime,
      dayOff,
      nightClinic,
    };

    if (!hospital.hospitalOfficeHour) {
      await this.prisma.hospitalOfficeHour.create({
        data: {
          hospitalId: hospital.id,
          ...data,
        },
      });
    } else {
      await this.prisma.hospitalOfficeHour.update({
        where: { hospitalId: hospital.id },
        data,
      });
    }

    return true;
  }
}
