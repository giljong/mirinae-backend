import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, PrismaClient } from '@prisma/client';
import { Gender, HospitalImageKind, RedisHospital, Role } from 'src/models';
import { PrismaService } from 'src/services';
import { isEmpty } from 'src/utils';
import { IoredisService } from '../ioredis/ioredis.service';
import {
  CreateHospitalByAdminArgs,
  SeeEnterpriseHospitalsArgs,
  SeeHospitalFeeChangeLogsByAdminArgs,
  SeeHospitalInfoArgs,
  SeeHospitalNamesArgs,
  SeeHospitalsByAdminArgs,
  SeeHospitalsOnMapArgs,
  UpdateHospitalInfoByAdminArgs,
} from './dto/args';
import {
  ClinicDeviceOnCreateHospitalByAdminInput,
  ClinicTypeOnCreateHospitalByAdminInput,
} from './dto/input';
@Injectable()
export class HospitalService {
  private readonly prisma: PrismaClient;
  constructor(
    private readonly prismaService: PrismaService,
    private readonly ioredisService: IoredisService,
  ) {
    this.prisma = this.prismaService.getInstance();
  }

  // 지도에서 병원 목록 조회
  async seeHospitalsOnMap({
    latitude,
    longitude,
    radius,
    isPartner,
  }: SeeHospitalsOnMapArgs) {
    const mainKey = 'hospital';

    const redisHospitals = await this.ioredisService.georadius(
      mainKey,
      latitude,
      longitude,
      radius,
    );

    const base = redisHospitals as string[][];

    const hospitals = await Promise.all(
      base.map(async (hospital) => {
        const value = await this.ioredisService.hgetall(hospital[0]);

        const isPartner =
          value.isPartner && value.isPartner === 'true' ? true : false;

        const hospitalValue = value as unknown as RedisHospital;

        const address =
          hospitalValue.addressDetail && hospitalValue.addressDetail.length > 0
            ? `${hospitalValue.address} ${hospitalValue.addressDetail}`
            : hospitalValue.address;
        return {
          ...hospitalValue,
          isPartner,
          address,
        };
      }),
    );
    const hospitalsPartner = hospitals.filter(
      (hospitals) => hospitals.isPartner,
    );
    return isPartner ? hospitalsPartner : hospitals;
  }

  // 병원 목록 조회 (관리자)
  async seeHospitalsByAdmin({
    take,
    skip,
    searchWord,
    isPartner,
    orderBy,
  }: SeeHospitalsByAdminArgs) {
    // 조건 정의
    const where: Prisma.HospitalWhereInput = {
      OR: [{ hospitalClassId: null }, { hospitalClassId: { not: 51 } }],
    };
    const sortBy: Prisma.HospitalOrderByWithRelationInput[] = [];
    if (searchWord) {
      where.name = { contains: searchWord };
    }

    if (isPartner !== null && isPartner) {
      where.isPartner = { equals: isPartner };
    }
    if (orderBy !== null && orderBy) {
      sortBy.push({ isPartner: 'desc' });
    }

    const [baseHospitals, totalCount] = await this.prisma.$transaction([
      this.prisma.hospital.findMany({
        where,
        take,
        skip,
        orderBy: [...sortBy, { createdAt: 'desc' }],
      }),
      this.prisma.hospital.count({ where }),
    ]);

    // 주소 가공
    const hospitals = baseHospitals.map((hospital) => {
      const address =
        hospital.addressDetail && hospital.addressDetail.length > 0
          ? `${hospital.address} ${hospital.addressDetail}`
          : hospital.address;

      return { ...hospital, address };
    });

    return { hospitals, totalCount };
  }

  // 병원별 상세 정보 조회
  async seeHospitalInfo({ code }: SeeHospitalInfoArgs, role: Role) {
    const baseHospital = await this.prisma.hospital.findUnique({
      where: { code },
      include: {
        packages: {
          where: { isDelete: false, isVisible: true },
          include: {
            event: true,
            packageBases: {
              where: {
                packageToCheckupSmallTypes: { some: { isDelete: false } },
              },
              include: {
                packageToCheckupSmallTypes: {
                  include: {
                    checkupSmallType: { include: { checkupMediumType: true } },
                  },
                  orderBy: [
                    {
                      checkupSmallType: { checkupMediumType: { index: 'asc' } },
                    },
                    { checkupSmallType: { name: 'asc' } },
                  ],
                },
              },
            },
            packageChoices: {
              where: {
                packageToCheckupSmallTypes: { some: { isDelete: false } },
              },
              include: {
                packageToCheckupSmallTypes: {
                  include: {
                    checkupSmallType: { include: { checkupMediumType: true } },
                  },
                  orderBy: [
                    {
                      checkupSmallType: { checkupMediumType: { index: 'asc' } },
                    },
                    { checkupSmallType: { name: 'asc' } },
                  ],
                },
              },
            },
            packageAdds: {
              where: {
                packageToCheckupSmallTypes: { some: { isDelete: false } },
              },
              include: {
                packageToCheckupSmallTypes: {
                  include: {
                    checkupSmallType: { include: { checkupMediumType: true } },
                  },
                  orderBy: [
                    {
                      checkupSmallType: { checkupMediumType: { index: 'asc' } },
                    },
                    { checkupSmallType: { name: 'asc' } },
                  ],
                },
              },
            },
          },
        },
        hospitalImages: true,
        hospitalOfficeHour: true,
        clinicTypes: { where: { isDelete: false } },
        clinicDevices: { where: { isDelete: false } },
      },
    });

    if (!baseHospital) {
      throw new NotFoundException({ message: '존재하지 않는 병원 입니다.' });
    }

    const reduceFunc = (arr: any[]) => {
      return arr
        ? arr.reduce((a, c) => {
            const condition = a.findIndex(
              ({ id }) => id === c.checkupSmallType.checkupMediumTypeId,
            );

            const value = { ...c.checkupSmallType };

            if (c.price) {
              value.price = c.price;
            }

            if (condition < 0) {
              a.push({
                ...c.checkupSmallType.checkupMediumType,
                checkupSmallTypes: [value],
              });
            } else {
              a[condition].checkupSmallTypes.push(value);
            }

            return a;
          }, [])
        : null;
    };

    const packages = await Promise.all(
      baseHospital.packages.map(async (selected) => {
        const [bases, choices, adds] = await Promise.all([
          selected.packageBases.map((base) => {
            return {
              id: base.id,
              name: base.name,
              lists: reduceFunc(base.packageToCheckupSmallTypes),
            };
          }),
          selected.packageChoices.map((choice) => {
            return {
              id: choice.id,
              name: choice.name,
              requiredChoiceCount: choice.requiredChoiceCount,
              lists: reduceFunc(choice.packageToCheckupSmallTypes),
            };
          }),
          selected.packageAdds.map((add) => {
            return {
              id: add.id,
              name: add.name,
              lists: reduceFunc(add.packageToCheckupSmallTypes),
            };
          }),
        ]);

        return { ...selected, bases, choices, adds };
      }),
    );

    const address =
      baseHospital.addressDetail.length > 0
        ? `${baseHospital.address} ${baseHospital.addressDetail}`
        : baseHospital.address;

    const [baseClinicTypes, baseClinicDevices] = await this.prisma.$transaction(
      [
        this.prisma.clinicType.findMany({
          where: { isDelete: false },
          orderBy: { index: 'asc' },
        }),
        this.prisma.clinicDevice.findMany({ where: { isDelete: false } }),
      ],
    );

    const clinicTypes = baseClinicTypes.map((clinicType) => {
      const isActive = baseHospital.clinicTypes.some(
        (v) => v.id === clinicType.id,
      );

      return {
        ...clinicType,
        isActive,
      };
    });

    const clinicDevices =
      role && role === Role.PLATFORM_ADMIN
        ? baseClinicDevices.map((clinicDevice) => {
            const isActive = baseHospital.clinicDevices.some(
              (v) => v.id === clinicDevice.id,
            );

            return {
              ...clinicDevice,
              isActive,
            };
          })
        : baseHospital.clinicDevices;

    const hospital = {
      ...baseHospital,
      address,
      clinicTypes,
      clinicDevices,
      packages,
    };

    return hospital;
  }

  // 병원 생성 (관리자)
  async createHospitalByAdmin(
    {
      name,
      zip,
      address,
      addressDetail,
      longitude,
      latitude,
      phone,
      managerName,
      managerPhone,
      isPartner,
      fee,
      hospitalOfficeHour,
      clinicTypes,
      clinicDevices,
      thumbnail,
      banners,
      isVat,
    }: CreateHospitalByAdminArgs,
    platformAdminId: string,
  ) {
    // 진료 항목 배열 중복 제거
    const clinicTypesSet = [
      ...new Set(clinicTypes.map((i) => JSON.stringify(i))),
    ].map((v) => JSON.parse(v)) as ClinicTypeOnCreateHospitalByAdminInput[];

    // 의료 장비 배열 중복 제거
    const clinicDevicesSet = [
      ...new Set(clinicDevices.map((i) => JSON.stringify(i))),
    ].map((v) => JSON.parse(v)) as ClinicDeviceOnCreateHospitalByAdminInput[];

    //  clinicTypes, clinicDevices 유효성 검사
    try {
      await this.prisma.$transaction([
        ...clinicTypesSet.map((item) => {
          return this.prisma.clinicType.findFirstOrThrow({
            where: { id: item.id, isDelete: false },
          });
        }),
        ...clinicDevicesSet.map((item) => {
          return this.prisma.clinicDevice.findFirstOrThrow({
            where: { id: item.id, isDelete: false },
          });
        }),
      ]);
    } catch (e) {
      if (e.message === 'No ClinicType found') {
        throw new NotFoundException({
          message: '존재하지 않는 진료 항목 입니다.',
        });
      } else if (e.message === 'No ClinicDevice found') {
        throw new NotFoundException({
          message: '존재하지 않는 의료 장비 입니다.',
        });
      } else {
        throw new BadRequestException({ message: e.message ?? `${e}` });
      }
    }

    if (banners.length > 10) {
      throw new BadRequestException({
        message: '배너 이미지는 최대 10장 까지 등록 가능합니다.',
      });
    }

    // code 자동 생성
    const hospitals = await this.prisma.hospital.findMany({
      take: 1,
      orderBy: { code: 'desc' },
    });

    let code = 0;

    if (hospitals[0].code < 100000000) {
      code = 100000000;
    } else {
      code = hospitals[0].code + 1;
    }

    // siDoCd 정의
    let siDos = await this.prisma.siDo.findMany();

    const siDoText = address.split(' ')[0];

    for (const item of siDoText) {
      siDos = siDos.filter((v) => v.siDoNm.indexOf(item) > -1);
    }

    if (siDos.length < 1) {
      throw new NotFoundException({ message: '존재하지 않는 시도 입니다.' });
    }

    const siDoCd = siDos[0].siDoCd;

    const data: Prisma.HospitalCreateInput = {
      code,
      name,
      zip,
      address,
      addressDetail,
      longitude,
      latitude,
      phone,
      managerName,
      managerPhone,
      isPartner,
      alliedAt: isPartner ? new Date() : null,
      siDo: { connect: { siDoCd } },
      clinicTypes: { connect: clinicTypesSet },
      clinicDevices: { connect: clinicDevicesSet },
    };

    if (fee) {
      data.fee = fee;
      if (isVat) {
        data.isVat = isVat;
      }
    }

    if (hospitalOfficeHour) {
      data.hospitalOfficeHour = { create: hospitalOfficeHour };
    }

    const bannerDatas = banners.map((name) => {
      if (name.length < 1) {
        throw new BadRequestException({
          message: '배너 이미지명은 최소 1자 입니다.',
        });
      }
      return { kind: HospitalImageKind.BANNER, name };
    });

    const hospitalImages: Prisma.HospitalImageCreateNestedManyWithoutHospitalInput =
      {
        createMany: {
          data: [
            { kind: HospitalImageKind.THUMBNAIL, name: thumbnail },
            ...bannerDatas,
          ],
        },
      };

    data.hospitalImages = hospitalImages;

    const obj = {
      code,
      name,
      zip,
      address,
      addressDetail,
      longitude,
      latitude,
      phone,
      siDoCd,
    };

    const dbClinicTypes = await this.prisma.clinicType.findMany();

    dbClinicTypes.map((item) => {
      obj[`clinicTypeId${item.id}`] = clinicTypesSet.find(
        (v) => v.id === item.id,
      )
        ? 1
        : 0;
    });

    await this.prisma.$transaction(async (tx) => {
      const { id } = await tx.hospital.create({ data });
      if (fee) {
        await tx.feeChangeLog.create({
          data: {
            newFee: fee,
            oldFee: 0,
            hospital: { connect: { id: id } },
            platformAdmin: { connect: { id: platformAdminId } },
          },
        });
      }
    });
    const pipeline = this.ioredisService.pipeline();
    // geoadd
    pipeline.geoadd('hospital', longitude, latitude, `${code}`);
    // hset
    pipeline.hset(`${code}`, obj);
    // SI_DO=
    pipeline.geoadd(`SI_DO=${siDoCd}`, longitude, latitude, `${code}`);
    // CLINIC_TYPE=
    clinicTypesSet.map((item) => {
      pipeline.rpush(`CLINIC_TYPE=${item.id}`, code);
    });
    pipeline.exec();

    return true;
  }

  // 병원 정보 수정 (관리자)
  async updateHospitalInfoByAdmin(
    {
      code,
      zip,
      address,
      addressDetail,
      latitude,
      longitude,
      phone,
      managerName,
      managerPhone,
      isPartner,
      fee,
      description,
      park,
      name,
      isVat,
    }: UpdateHospitalInfoByAdminArgs,
    platformAdminId: string,
  ) {
    const hospital = await this.prisma.hospital.findUnique({
      where: { code },
    });

    const transactionArr = [];
    if (!hospital) {
      throw new NotFoundException({ message: '존재하지 않는 병원 입니다.' });
    }

    if (hospital.fee !== fee) {
      transactionArr.push(
        this.prisma.feeChangeLog.create({
          data: {
            newFee: fee ?? 0,
            oldFee: hospital.fee ?? 0,
            hospital: { connect: { id: hospital.id } },
            platformAdmin: { connect: { id: platformAdminId } },
          },
        }),
      );
    }

    const data: Prisma.HospitalUpdateInput = { description, park, fee, isVat };

    const hsetData = {
      latitude: hospital.latitude,
      longitude: hospital.longitude,
      description,
      park,
      fee,
    };

    const pipeline = this.ioredisService.pipeline();
    // 해당 병원의 패키지 가격순 조회
    const packages = await this.prisma.$queryRaw<
      {
        id: number;
        gender: Gender | null;
        price: string;
      }[]
    >`SELECT id, gender, price FROM package WHERE hospitalId = ${hospital.id} ORDER BY ABS(price)`;
    if (zip && address && addressDetail && longitude && latitude) {
      data.zip = zip;
      data.address = address;
      data.addressDetail = addressDetail;
      data.longitude = longitude;
      data.latitude = latitude;

      hsetData['zip'] = zip;
      hsetData['address'] = address;
      hsetData['addressDetail'] = addressDetail;
      hsetData['longitude'] = longitude;
      hsetData['latitude'] = latitude;

      const geoaddData = { longitude, latitude, name: `${code}` };

      pipeline.geoadd(
        'hospital',
        geoaddData.longitude,
        geoaddData.latitude,
        geoaddData.name,
      );

      // 가격순으로 geo 재등록
      const geoValue = packages.map((v) => {
        return {
          latitude: hospital.latitude,
          longitude: hospital.longitude,
          name: this.createGeoRedisPackageName(v.price, v.id, v.gender),
        };
      });
      const geoValueArr = geoValue.reduce((prev, cur) => {
        prev.push(cur['longitude']);
        prev.push(cur['latitude']);
        prev.push(cur['name']);

        return prev;
      }, []);
      // siDoCd 정의
      let siDos = await this.prisma.siDo.findMany();

      const siDoText = address.split(' ')[0];

      for (const item of siDoText) {
        siDos = siDos.filter((v) => v.siDoNm.indexOf(item) > -1);
      }

      if (siDos.length < 1) {
        throw new NotFoundException({ message: '존재하지 않는 시도 입니다.' });
      }

      const siDoCd = siDos[0].siDoCd;

      data['siDoCd'] = siDoCd;

      if (hospital.siDoCd !== siDoCd) {
        const deletedPackagesFromGeo = packages.map((v) =>
          this.createGeoRedisPackageName(v.price, v.id, v.gender),
        );

        pipeline.zrem(`SI_DO=${hospital.siDoCd}`, code);

        const packageSiDoKey = `PACKAGE_SI_DO=${hospital.siDoCd}`;

        const checkPackageSiDo = await this.ioredisService.zcard(
          packageSiDoKey,
        );

        if (checkPackageSiDo > 0) {
          pipeline.zrem(
            `PACKAGE_SI_DO=${hospital.siDoCd}`,
            ...deletedPackagesFromGeo,
          );
        }
      }
      pipeline.geoadd(
        `SI_DO=${siDoCd}`,
        geoaddData.longitude,
        geoaddData.latitude,
        geoaddData.name,
      );

      if (packages && packages.length > 0) {
        pipeline.geoadd('package', ...geoValueArr);
        pipeline.geoadd(`PACKAGE_SI_DO=${siDoCd}`, ...geoValueArr);
        packages.map((v) => {
          pipeline.hset(`PACKAGE=${v.id}`, {
            zip,
            address,
            addressDetail,
          });
        });
      }

      hsetData['siDoCd'] = siDoCd;
    }

    if (name) {
      // 패키지 있으면 패키지 병원이름 변경
      if (packages && packages.length > 0) {
        packages.map((v) => {
          pipeline.hset(`PACKAGE=${v.id}`, {
            hospitalName: name,
          });
        });
      }
      data.name = name;
      hsetData['name'] = name;
    }

    if (phone) {
      data.phone = phone;
      hsetData['phone'] = phone;
    }

    if (!isEmpty(managerName)) {
      data.managerName = managerName;
      hsetData['managerName'] = managerName;
    }

    if (!isEmpty(managerPhone)) {
      data.managerPhone = managerPhone;
      hsetData['managerPhone'] = managerPhone;
    }

    if (!isEmpty(isPartner)) {
      data.isPartner = isPartner;
      hsetData['isPartner'] = isPartner;

      if (isPartner === true) {
        if (hospital.isPartner === false) {
          data.alliedAt = new Date();
        }
      } else {
        data.alliedAt = null;
      }
    }

    pipeline.hset(`${code}`, hsetData);

    transactionArr.push(
      this.prisma.hospital.update({
        where: { code },
        data,
      }),
    );

    await this.prisma.$transaction(transactionArr);

    pipeline.exec();

    return true;
  }

  // 특정 기업의 병원 목록 조회 (관리자)
  async seeEnterpriseHospitals(
    { take, skip, searchWord }: SeeEnterpriseHospitalsArgs,
    id: string,
  ) {
    const enterpriseAdmin = await this.prisma.enterpriseAdmin.findUnique({
      where: { id },
      select: { enterpriseId: true },
    });

    const where: Prisma.HospitalWhereInput = {
      packages: {
        some: {
          enterprises: { some: { id: enterpriseAdmin.enterpriseId } },
        },
      },
    };

    if (searchWord) {
      where.name = { contains: searchWord };
    }

    const [hospitals, totalCount] = await this.prisma.$transaction([
      this.prisma.hospital.findMany({
        where,
        take,
        skip,
      }),
      this.prisma.hospital.count({ where }),
    ]);

    return { hospitals, totalCount };
  }

  // 병원명 목록 검색
  async seeHospitalNames({
    take,
    skip,
    searchWord,
    isPartner,
  }: SeeHospitalNamesArgs) {
    if (searchWord.length < 1) {
      return { hospitals: [], totalCount: 0 };
    }

    const where: Prisma.HospitalWhereInput = {
      name: { contains: searchWord },
      latitude: { not: 0 },
      longitude: { not: 0 },
      hospitalClassId: { not: 51 },
    };

    if (isPartner) {
      where.isPartner = { equals: isPartner };
    }

    const rawWhere = Prisma.sql`like ${`%${searchWord}%`} and hospitalClassId <> 51 ${
      isPartner ? Prisma.sql`and isPartner=${true}` : Prisma.empty
    }`;
    const rawCase = Prisma.sql`, case when name like ${`${searchWord}%`} then 0 when name like ${`%${searchWord}%`} then 1 when name like ${`%${searchWord}`} then 2 end, name asc, name`;

    const hospitals = await this.prisma.$queryRaw<
      {
        name: string;
        code: number;
        zip: string;
        address: string;
        addressDetail: string;
        latitude: string;
        longitude: string;
      }[]
    >`select name,code,zip,address,addressDetail,latitude, longitude
       from hospital where name ${rawWhere} order by isPartner desc${rawCase} limit ${take} offset ${skip}`;

    const totalCount = await this.prisma.hospital.count({ where });

    return { hospitals, totalCount };
  }

  async seeHospitalFeeChangeLogsByAdmin({
    code,
    skip,
    take,
  }: SeeHospitalFeeChangeLogsByAdminArgs) {
    const hospital = await this.prisma.hospital.findUnique({
      where: {
        code,
      },
    });

    if (!hospital) {
      throw new NotFoundException({ message: '존재하지 않는 병원입니다.' });
    }

    const [hospitalFeeChangeLogs, totalCount] = await this.prisma.$transaction([
      this.prisma.feeChangeLog.findMany({
        where: {
          hospitalId: hospital.id,
        },
        include: {
          platformAdmin: true,
        },
        orderBy: { createdAt: 'desc' },
        take,
        skip,
      }),
      this.prisma.feeChangeLog.count({
        where: {
          hospitalId: hospital.id,
        },
      }),
    ]);

    return { hospitalFeeChangeLogs, totalCount };
  }

  // geo redis 패키지 name
  private createGeoRedisPackageName(
    price: string,
    id: number,
    gender?: string,
  ) {
    return (
      'PRICE=' +
      '0'.repeat(12 - `${price}`.length) +
      price +
      'GENDER=' +
      `${!gender ? 0 : gender === 'MALE' ? 1 : 2}` +
      'PACKAGE=' +
      `${id}`
    );
  }
}
