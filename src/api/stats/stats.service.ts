import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/services';
import * as moment from 'moment';
import { CounselStatusType, Role } from 'src/models';
import { Prisma, PrismaClient } from '@prisma/client';
import { UserService } from '../user/user.service';

@Injectable()
export class StatsService {
  private readonly prisma: PrismaClient;
  constructor(
    private readonly prismaService: PrismaService,
    private readonly userService: UserService,
  ) {
    this.prisma = this.prismaService.getInstance();
  }

  // 대시보드 데이터 조회
  async seeDashboard() {
    // 오늘 ~ 7일 전
    const [
      tomorrow,
      today,
      yesterday,
      twoDaysAgo,
      threeDaysAgo,
      fourDaysAgo,
      fiveDaysAgo,
      sixDaysAgo,
    ] = [
      new Date(moment().add(1, 'days').format('YYYY-MM-DD 00:00:00')),
      new Date(moment().format('YYYY-MM-DD 00:00:00')),
      new Date(moment().subtract(1, 'days').format('YYYY-MM-DD 00:00:00')),
      new Date(moment().subtract(2, 'days').format('YYYY-MM-DD 00:00:00')),
      new Date(moment().subtract(3, 'days').format('YYYY-MM-DD 00:00:00')),
      new Date(moment().subtract(4, 'days').format('YYYY-MM-DD 00:00:00')),
      new Date(moment().subtract(5, 'days').format('YYYY-MM-DD 00:00:00')),
      new Date(moment().subtract(6, 'days').format('YYYY-MM-DD 00:00:00')),
    ];

    // 날짜 배열
    const dayArr = [
      sixDaysAgo,
      fiveDaysAgo,
      fourDaysAgo,
      threeDaysAgo,
      twoDaysAgo,
      yesterday,
      today,
    ];

    const userCountResult = [
      await this.userService.seeUsersStatsByPlatformAdmin({
        referDate: fiveDaysAgo,
      }),
      await this.userService.seeUsersStatsByPlatformAdmin({
        referDate: fourDaysAgo,
      }),
      await this.userService.seeUsersStatsByPlatformAdmin({
        referDate: threeDaysAgo,
      }),
      await this.userService.seeUsersStatsByPlatformAdmin({
        referDate: twoDaysAgo,
      }),
      await this.userService.seeUsersStatsByPlatformAdmin({
        referDate: yesterday,
      }),
      await this.userService.seeUsersStatsByPlatformAdmin({ referDate: today }),
      await this.userService.seeUsersStatsByPlatformAdmin({
        referDate: tomorrow,
      }),
    ];

    const [
      todayPartnerHospitalWhere,
      yesterdayPartnerHospitalWhere,
      twoDaysAgoPartnerHospitalWhere,
      threeDaysAgoPartnerHospitalWhere,
      fourDaysAgoPartnerHospitalWhere,
      fiveDaysAgoPartnerHospitalWhere,
      sixDaysAgoPartnerHospitalWhere,
    ] = [
      {
        isPartner: true,
        alliedAt: {
          lt: tomorrow,
        },
      },
      {
        isPartner: true,
        alliedAt: {
          lt: today,
        },
      },
      {
        isPartner: true,
        alliedAt: {
          lt: yesterday,
        },
      },
      {
        isPartner: true,
        alliedAt: {
          lt: twoDaysAgo,
        },
      },
      {
        isPartner: true,
        alliedAt: {
          lt: threeDaysAgo,
        },
      },
      {
        isPartner: true,
        alliedAt: {
          lt: fourDaysAgo,
        },
      },
      {
        isPartner: true,
        alliedAt: {
          lt: fiveDaysAgo,
        },
      },
    ];

    // 회원 수

    const userCount = [];

    for (let i = 0, len = 7; i < len; i++) {
      const data = { day: dayArr[i], result: userCountResult[i] };

      userCount.push(data);
    }

    // 병원 수
    const partnerHospitalCountResult = await this.prisma.$transaction([
      this.prisma.hospital.count({ where: sixDaysAgoPartnerHospitalWhere }),
      this.prisma.hospital.count({ where: fiveDaysAgoPartnerHospitalWhere }),
      this.prisma.hospital.count({ where: fourDaysAgoPartnerHospitalWhere }),
      this.prisma.hospital.count({ where: threeDaysAgoPartnerHospitalWhere }),
      this.prisma.hospital.count({ where: twoDaysAgoPartnerHospitalWhere }),
      this.prisma.hospital.count({ where: yesterdayPartnerHospitalWhere }),
      this.prisma.hospital.count({ where: todayPartnerHospitalWhere }),
    ]);

    const partnerHospitalCount = [];

    for (let i = 0, len = 7; i < len; i++) {
      const data = { day: dayArr[i], result: partnerHospitalCountResult[i] };

      partnerHospitalCount.push(data);
    }

    return {
      userCount,
      partnerHospitalCount,
    };
  }

  // 병원 대시보드 조회
  async seeHospitalDashboard(id: string, role: Role) {
    // 내일 ~ 7일 전
    const [
      tomorrow,
      today,
      yesterday,
      twoDaysAgo,
      threeDaysAgo,
      fourDaysAgo,
      fiveDaysAgo,
      sixDaysAgo,
    ] = [
      new Date(moment().add(1, 'days').format('YYYY-MM-DD 00:00:00')),
      new Date(moment().format('YYYY-MM-DD 00:00:00')),
      new Date(moment().subtract(1, 'days').format('YYYY-MM-DD 00:00:00')),
      new Date(moment().subtract(2, 'days').format('YYYY-MM-DD 00:00:00')),
      new Date(moment().subtract(3, 'days').format('YYYY-MM-DD 00:00:00')),
      new Date(moment().subtract(4, 'days').format('YYYY-MM-DD 00:00:00')),
      new Date(moment().subtract(5, 'days').format('YYYY-MM-DD 00:00:00')),
      new Date(moment().subtract(6, 'days').format('YYYY-MM-DD 00:00:00')),
    ];

    // 이번 달 ~ 7달 전
    const [
      nextMonth,
      thisMonth,
      lastMonth,
      twoMonthsAgo,
      threeMonthsAgo,
      fourMonthsAgo,
      fiveMonthsAgo,
      sixMonthsAgo,
    ] = [
      new Date(moment().add(1, 'months').format('YYYY-MM-01 00:00:00')),
      new Date(moment().format('YYYY-MM-01 00:00:00')),
      new Date(moment().subtract(1, 'months').format('YYYY-MM-01 00:00:00')),
      new Date(moment().subtract(2, 'months').format('YYYY-MM-01 00:00:00')),
      new Date(moment().subtract(3, 'months').format('YYYY-MM-01 00:00:00')),
      new Date(moment().subtract(4, 'months').format('YYYY-MM-01 00:00:00')),
      new Date(moment().subtract(5, 'months').format('YYYY-MM-01 00:00:00')),
      new Date(moment().subtract(6, 'months').format('YYYY-MM-01 00:00:00')),
    ];

    // 일 배열
    const dayArr = [
      sixDaysAgo,
      fiveDaysAgo,
      fourDaysAgo,
      threeDaysAgo,
      twoDaysAgo,
      yesterday,
      today,
    ];

    // 월 배열
    const monthArr = [
      sixMonthsAgo,
      fiveMonthsAgo,
      fourMonthsAgo,
      threeMonthsAgo,
      twoMonthsAgo,
      lastMonth,
      thisMonth,
    ];

    const [
      todayWhere,
      yesterdayWhere,
      twoDaysAgoWhere,
      threeDaysAgoWhere,
      fourDaysAgoWhere,
      fiveDaysAgoWhere,
      sixDaysAgoWhere,
    ] = [
      {
        gte: today,
        lt: tomorrow,
      },
      {
        gte: yesterday,
        lt: today,
      },
      {
        gte: twoDaysAgo,
        lt: yesterday,
      },
      {
        gte: threeDaysAgo,
        lt: twoDaysAgo,
      },
      {
        gte: fourDaysAgo,
        lt: threeDaysAgo,
      },
      {
        gte: fiveDaysAgo,
        lt: fourDaysAgo,
      },
      {
        gte: sixDaysAgo,
        lt: fiveDaysAgo,
      },
    ];

    const [
      thisMonthWhere,
      lastMonthWhere,
      twoMonthsAgoWhere,
      threeMonthsAgoWhere,
      fourMonthsAgoWhere,
      fiveMonthsAgoWhere,
      sixMonthsAgoWhere,
    ] = [
      {
        gte: thisMonth,
        lt: nextMonth,
      },
      {
        gte: lastMonth,
        lt: thisMonth,
      },
      {
        gte: twoMonthsAgo,
        lt: lastMonth,
      },
      {
        gte: threeMonthsAgo,
        lt: twoMonthsAgo,
      },
      {
        gte: fourMonthsAgo,
        lt: threeMonthsAgo,
      },
      {
        gte: fiveMonthsAgo,
        lt: fourMonthsAgo,
      },
      {
        gte: sixMonthsAgo,
        lt: fiveMonthsAgo,
      },
    ];

    const where: Prisma.CounselWhereInput = { package: {} };

    if (role === Role.HOSPITAL_ADMIN) {
      const hospitalAdmin = await this.prisma.hospitalAdmin.findUnique({
        where: { id },
        select: { hospitalId: true },
      });

      where.package.hospitalId = hospitalAdmin.hospitalId;
    } else if (role === Role.ENTERPRISE_ADMIN) {
      const enterpriseAdmin = await this.prisma.enterpriseAdmin.findUnique({
        where: { id },
        select: { enterpriseId: true },
      });

      where.user = {
        personalInfo: { enterpriseId: enterpriseAdmin.enterpriseId },
      };

      where.package.enterprises = {
        some: { id: enterpriseAdmin.enterpriseId },
      };
    }

    // 월 상담 목록 중
    const [dayCounsels, monthCounsels] = await this.prisma.$transaction([
      this.prisma.counsel.findMany({
        where: {
          ...where,
          createdAt: { gte: sixDaysAgo },
        },
        include: { counselStatus: { orderBy: { id: 'desc' } } },
      }),
      this.prisma.counsel.findMany({
        where: {
          ...where,
          createdAt: { gte: sixMonthsAgo },
        },
        include: { counselStatus: { orderBy: { id: 'desc' } } },
      }),
    ]);

    // 예약 확정 또는 검진 완료인 상담
    const [filteredDayCounsels, filteredMonthCounsels] = await Promise.all([
      dayCounsels.filter(
        (counsel) =>
          counsel.latestCounselStatusType ===
            CounselStatusType.FIX_RESERVATION ||
          counsel.latestCounselStatusType ===
            CounselStatusType.CHECKUP_COMPLETE,
      ),
      monthCounsels.filter(
        (counsel) =>
          counsel.latestCounselStatusType ===
            CounselStatusType.FIX_RESERVATION ||
          counsel.latestCounselStatusType ===
            CounselStatusType.CHECKUP_COMPLETE,
      ),
    ]);

    // 예약 확정한 날짜 조건
    const condition = (
      counselStatus: any[],
      { gte, lt }: { gte: Date; lt: Date },
    ) => {
      const fixDate = counselStatus.find(
        (v) => v.type === CounselStatusType.FIX_RESERVATION,
      ).createdAt;

      return gte < fixDate && fixDate < lt;
    };

    // 일 완료 예약 건수
    const dayFixReservationCountResult = await Promise.all([
      filteredDayCounsels.filter((v) =>
        condition(v.counselStatus, sixDaysAgoWhere),
      ).length,
      filteredDayCounsels.filter((v) =>
        condition(v.counselStatus, fiveDaysAgoWhere),
      ).length,
      filteredDayCounsels.filter((v) =>
        condition(v.counselStatus, fourDaysAgoWhere),
      ).length,
      filteredDayCounsels.filter((v) =>
        condition(v.counselStatus, threeDaysAgoWhere),
      ).length,
      filteredDayCounsels.filter((v) =>
        condition(v.counselStatus, twoDaysAgoWhere),
      ).length,
      filteredDayCounsels.filter((v) =>
        condition(v.counselStatus, yesterdayWhere),
      ).length,
      filteredDayCounsels.filter((v) => condition(v.counselStatus, todayWhere))
        .length,
    ]);

    const dayFixReservationCount = [];

    for (let i = 0, len = 7; i < len; i++) {
      const data = { day: dayArr[i], result: dayFixReservationCountResult[i] };

      dayFixReservationCount.push(data);
    }

    // 월 완료 예약 건수
    const monthFixReservationCountResult = await Promise.all([
      filteredMonthCounsels.filter((v) =>
        condition(v.counselStatus, sixMonthsAgoWhere),
      ).length,
      filteredMonthCounsels.filter((v) =>
        condition(v.counselStatus, fiveMonthsAgoWhere),
      ).length,
      filteredMonthCounsels.filter((v) =>
        condition(v.counselStatus, fourMonthsAgoWhere),
      ).length,
      filteredMonthCounsels.filter((v) =>
        condition(v.counselStatus, threeMonthsAgoWhere),
      ).length,
      filteredMonthCounsels.filter((v) =>
        condition(v.counselStatus, twoMonthsAgoWhere),
      ).length,
      filteredMonthCounsels.filter((v) =>
        condition(v.counselStatus, lastMonthWhere),
      ).length,
      filteredMonthCounsels.filter((v) =>
        condition(v.counselStatus, thisMonthWhere),
      ).length,
    ]);

    const monthFixReservationCount = [];

    for (let i = 0, len = 7; i < len; i++) {
      const data = {
        day: monthArr[i],
        result: monthFixReservationCountResult[i],
      };

      monthFixReservationCount.push(data);
    }

    return {
      dayFixReservationCount,
      monthFixReservationCount,
    };
  }
}
