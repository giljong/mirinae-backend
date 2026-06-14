import {
  BadRequestException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { Prisma, PrismaClient } from '@prisma/client';
import { Role } from 'src/models';
import { PrismaService } from 'src/services';
import {
  CreateHolidayWorkHospitalArgs,
  CreateHospitalScheduleArgs,
  DeleteHospitalScheduleArgs,
  SeeHospitalScheduleArgs,
  SeeHospitalScheduleByHospitalAdminArgs,
  UpdateHospitalScheduleArgs,
} from './dto/args';
import * as moment from 'moment';

@Injectable()
export class HospitalScheduleService {
  private readonly prisma: PrismaClient;
  constructor(private readonly prismaService: PrismaService) {
    this.prisma = this.prismaService.getInstance();
  }

  // 병원 스케쥴 조회
  async seeHospitalSchedule({ code, gte, lt }: SeeHospitalScheduleArgs) {
    const [base, baseHoliday] = await this.prisma.$transaction([
      this.prisma.hospital.findUnique({
        where: { code },
        select: {
          hospitalOfficeHour: true,
          hospitalSchedules: {
            where: { date: { gte, lt } },
          },
          id: true,
        },
      }),
      this.prisma.holiday.findMany({
        where: {
          date: { gte, lt },
        },
      }),
    ]);

    if (!base) {
      throw new NotFoundException({ message: '존재하지 않는 병원 입니다.' });
    }

    const holidayWorkHospital = await this.prisma.holidayWorkHospital.findMany({
      where: {
        nonStopHolidayDate: { gte, lt },
        hospitalId: base.id,
      },
    });

    const [holiday, addIsHolidayHospitalSchedules] = await Promise.all([
      baseHoliday
        .filter(
          (v) =>
            !holidayWorkHospital
              .map((v2) => moment(v2.nonStopHolidayDate).format('YYYY-MM-DD'))
              .includes(moment(v.date).format('YYYY-MM-DD')),
        )
        .map((v) => ({ ...v, isHoliday: true })),
      base.hospitalSchedules.map((v) => ({ ...v, isHoliday: false })),
    ]);

    const hospitalSchedules = [...holiday, ...addIsHolidayHospitalSchedules];

    return {
      hospitalSchedules,
      saturday: base.hospitalOfficeHour?.saturday ?? null,
      sunday: base.hospitalOfficeHour?.sunday ?? null,
      holiday: base.hospitalOfficeHour?.holiday ?? null,
    };
  }

  // 병원 스케쥴 조회
  async seeHospitalScheduleByHospitalAdmin(
    { gte, lt }: SeeHospitalScheduleByHospitalAdminArgs,
    id: string,
  ) {
    const [hospitalAdmin, baseHoliday] = await this.prisma.$transaction([
      this.prisma.hospitalAdmin.findUnique({
        where: { id },
        include: {
          hospital: {
            select: {
              hospitalOfficeHour: true,
              hospitalSchedules: {
                where: { date: { gte, lt } },
              },
              id: true,
            },
          },
        },
      }),
      this.prisma.holiday.findMany({
        where: {
          date: { gte, lt },
        },
      }),
    ]);

    if (!hospitalAdmin.hospital) {
      throw new NotFoundException({ message: '존재하지 않는 병원 입니다.' });
    }

    const holidayWorkHospital = await this.prisma.holidayWorkHospital.findMany({
      where: {
        nonStopHolidayDate: { gte, lt },
        hospitalId: hospitalAdmin.hospital.id,
      },
    });

    const [holiday, addIsHospitalHospitalSchedules] = await Promise.all([
      baseHoliday
        .filter(
          (v) =>
            !holidayWorkHospital
              .map((v2) => moment(v2.nonStopHolidayDate).format('YYYY-MM-DD'))
              .includes(moment(v.date).format('YYYY-MM-DD')),
        )
        .map((v) => ({ ...v, isHoliday: true })),
      hospitalAdmin.hospital.hospitalSchedules.map((v) => ({
        ...v,
        isHoliday: false,
      })),
    ]);

    const hospitalSchedules = [...holiday, ...addIsHospitalHospitalSchedules];

    return {
      hospitalSchedules,
      saturday: hospitalAdmin.hospital.hospitalOfficeHour?.saturday ?? null,
      sunday: hospitalAdmin.hospital.hospitalOfficeHour?.sunday ?? null,
      holiday: hospitalAdmin.hospital.hospitalOfficeHour?.holiday ?? null,
    };
  }

  // 병원 스케쥴 추가
  async createHospitalSchedule(
    { code, kind, dates, content }: CreateHospitalScheduleArgs,
    id: string,
    role: Role,
  ) {
    const where: Prisma.HospitalWhereUniqueInput = {};

    if (role === Role.HOSPITAL_ADMIN) {
      const hospitalAdmin = await this.prisma.hospitalAdmin.findUnique({
        where: { id },
        select: { hospitalId: true },
      });

      where.id = hospitalAdmin.hospitalId;
    } else if (role === Role.PLATFORM_ADMIN) {
      if (!code) {
        throw new BadRequestException({
          message: '병원 코드를 입력해주세요',
        });
      }

      where.code = code;
    } else {
      throw new UnauthorizedException({ message: '권한이 없습니다.' });
    }

    const hospital = await this.prisma.hospital.findUnique({
      where,
      select: {
        id: true,
        hospitalSchedules: {
          where: { date: { in: dates.map((v) => v.date) } },
        },
      },
    });

    if (!hospital) {
      throw new NotFoundException({ message: '존재하지 않는 병원 입니다.' });
    }

    if (hospital.hospitalSchedules && hospital.hospitalSchedules.length > 0) {
      throw new BadRequestException({
        message: '이미 예약이 불가한 날짜 입니다.',
      });
    }

    await this.prisma.$transaction(
      dates.map((date) =>
        this.prisma.hospitalSchedule.create({
          data: {
            hospitalId: hospital.id,
            kind,
            date: date.date,
            content,
          },
        }),
      ),
    );

    return true;
  }

  // 병원 스케쥴 삭제
  async deleteHospitalSchedule({ ids }: DeleteHospitalScheduleArgs) {
    const idsSet = new Set(ids);

    const schedules = await this.prisma.$transaction([
      ...[...idsSet].map((id) =>
        this.prisma.hospitalSchedule.findUnique({ where: { id } }),
      ),
    ]);

    const scheduleLen = schedules.filter((v) => v).length;

    if (scheduleLen !== ids.length) {
      throw new NotFoundException({ message: '존재하지 않는 스케쥴 입니다.' });
    }

    await this.prisma.$transaction([
      ...[...idsSet].map((id) =>
        this.prisma.hospitalSchedule.delete({ where: { id } }),
      ),
    ]);

    return true;
  }

  async updateHospitalSchedule(
    { id, kind, content }: UpdateHospitalScheduleArgs,
    adminId: string,
    role: Role,
  ) {
    const hospitalSchedule = await this.prisma.hospitalSchedule.findUnique({
      where: { id },
    });

    if (!hospitalSchedule) {
      throw new NotFoundException({ message: '존재하지 않는 일정입니다.' });
    }

    if (role === Role.HOSPITAL_ADMIN) {
      const hospitalAdmin = await this.prisma.hospitalAdmin.findUnique({
        where: { id: adminId },
        select: { hospitalId: true },
      });
      if (hospitalAdmin.hospitalId !== hospitalSchedule.hospitalId) {
        throw new BadRequestException({
          message: '다른 병원의 일정은 수정할 수 없습니다.',
        });
      }
    }

    await this.prisma.hospitalSchedule.update({
      data: {
        kind,
        content,
      },
      where: { id },
    });

    return true;
  }

  // 병원 공휴일 근무 일자 생성
  async createHolidayWorkHospital(
    { code, date }: CreateHolidayWorkHospitalArgs,
    id: string,
    role: Role,
  ) {
    const where: Prisma.HospitalWhereUniqueInput = {};

    if (role === Role.HOSPITAL_ADMIN) {
      const hospitalAdmin = await this.prisma.hospitalAdmin.findUnique({
        where: { id },
        select: { hospitalId: true },
      });

      where.id = hospitalAdmin.hospitalId;
    } else if (role === Role.PLATFORM_ADMIN) {
      if (!code) {
        throw new BadRequestException({
          message: '병원 코드를 입력해주세요',
        });
      }

      where.code = code;
    } else {
      throw new UnauthorizedException({ message: '권한이 없습니다.' });
    }

    const hospital = await this.prisma.hospital.findUnique({
      where,
      select: {
        id: true,
      },
    });

    if (!hospital) {
      throw new NotFoundException({ message: '존재하지 않는 병원 입니다.' });
    }

    await this.prisma.holidayWorkHospital.create({
      data: {
        hospitalId: hospital.id,
        nonStopHolidayDate: date,
      },
    });

    return true;
  }
}
