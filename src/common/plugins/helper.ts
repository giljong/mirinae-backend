import { PrismaClient } from '.prisma/client';
import { OnModuleDestroy, OnModuleInit } from '@nestjs/common';

export class Helper
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  private ctx: any;

  constructor(ctx: any) {
    super();

    this.ctx = ctx;
  }

  async onModuleInit() {
    await this.$connect();
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
  maskingName = (strName: string) => {
    if (strName.length > 2) {
      const originName = strName.split('');
      originName.forEach(function (name, i) {
        if (i === 0 || i === originName.length - 1) return;
        originName[i] = '*';
      });
      const joinName = originName.join();

      return joinName.replace(/,/g, '');
    } else {
      const pattern = /.$/; // 정규식

      return strName.replace(pattern, '*');
    }
  };
  maskingPhoneNumber = (phoneNumber: string) => {
    const masked =
      phoneNumber.substring(0, 3) + '-****-' + phoneNumber.substring(7);
    return masked;
  };

  maskEmail(email) {
    const [user, domain] = email.split('@');
    if (user.length < 2) {
      return email;
    }
    const maskedUser = user.slice(0, 2) + '*'.repeat(user.length - 2);
    return maskedUser + '@' + domain;
  }

  // 검진 대분류 등록
  createCheckupLargeTypeLog() {
    const name = this.ctx.request.variables?.name;
    return `checkupLargeTypeName : ${name}`;
  }
  // 검진 대분류 수정
  updateCheckupLargeTypeLog() {
    const { name, id } = this.ctx.request.variables;
    return `checkupLargeTypeId : ${id}, checkupLargeTypeName : ${name}`;
  }
  // 검진 중분류 등록
  createCheckupMediumTypeLog() {
    const { name, checkupLargeTypeId } = this.ctx.request.variables;
    return `checkupMediumTypeName : ${name}, checkupLargeTypeId : ${checkupLargeTypeId}`;
  }
  // 검진 중분류 수정
  updateCheckupMediumTypeLog() {
    const { name, id } = this.ctx.request.variables;
    return `checkupMediumTypeid : ${id}, checkupMediumTypeName : ${name}`;
  }
  // 검진 중분류 삭제
  deleteCheckupMediumTypeLog() {
    const id = this.ctx.request.variables?.ids;
    return `checkupMediumTypeid : ${id.join(',')}`;
  }
  //검진 중분류-대분류 변경
  updateCheckupMediumTypeParentLog() {
    const { checkupLargeTypeId, checkupMediumTypeIds } =
      this.ctx.request.variables;
    return `checkupLargeTypeId : ${
      checkupLargeTypeId ? checkupLargeTypeId : ''
    }, checkupMediumTypeIds : ${checkupMediumTypeIds.join(',')}`;
  }
  //검진 소분류 등록
  createCheckupSmallTypeLog() {
    const { checkupMediumTypeId, name, description } =
      this.ctx.request.variables;
    return `checkupMediumTypeId : ${checkupMediumTypeId}, checkupSmallTypeName : ${name}, description : ${description} `;
  }
  //검진 소분류 수정
  updateCheckupSmallTypeLog() {
    const { id, name, description } = this.ctx.request.variables;
    return `checkupSmallypeid : ${id}, checkupSmallTypeName : ${
      name ? name : ''
    }, description : ${description ? description : ''} `;
  }
  //검진 소분류 삭제
  deleteCheckupSmallTypeLog() {
    const id = this.ctx.request.variables?.ids;
    return `checkupSmallypeids : ${id.join(',')}`;
  }
  //의료 장비 생성
  createClinicDeviceLog() {
    const name = this.ctx.request.variables?.name;
    return `clinicDeviceName : ${name}`;
  }
  //의료 장비 수정
  updateClinicDeviceLog() {
    const { id, name } = this.ctx.request.variables;
    return `clinicDeviceId : ${id} , clinicDeviceName : ${name ? name : ''}`;
  }
  //의료 장비 삭제
  deleteClinicDeviceLog() {
    const id = this.ctx.request.variables?.id;
    return `clinicDeviceId : ${id}`;
  }
  //병원별 의료장비 수정
  updateHospitalClinicDevicesLog() {
    const { code, clinicDevices } = this.ctx.request.variables;
    const clinicDevicesOutput = [];
    clinicDevices.forEach((clinicDevice) => {
      clinicDevicesOutput.push(
        `clinicDeviceId : ${clinicDevice.id} , IsActive : ${clinicDevice.isActive}`,
      );
    });
    return `hospitalCode: ${code}, clincDevices : ${clinicDevicesOutput.join(
      ',',
    )}`;
  }
  //진료 항목 생성 - file
  createClinicTypeLog() {
    const name = this.ctx.request.variables?.name;
    const { filename, mimetype, encoding } =
      this.ctx.request.variables.imageFile.file;
    return (
      `clinicName : ${name}` +
      `fileName : ${filename}, mimetype: ${mimetype}, encoding : ${encoding}`
    );
  }
  //진료 항목 수정 - file
  updateClinicTypeLog() {
    const { id, name } = this.ctx.request.variables;
    const { filename, mimetype, encoding } =
      this.ctx.request.variables.imageFile.file;
    return `clinicId : ${id}, clinicName : ${name || ''} file : [filename : ${
      filename || ''
    }, mimetype : ${mimetype || ''}, encoding : ${encoding || ''}]`;
  }
  //진료 항목 삭제
  deleteClinicTypeLog() {
    const id = this.ctx.request.variables?.id;
    return `clinicId : ${id}`;
  }
  //병원별 진료 항목 수정
  updateHospitalClinicTypesLog() {
    const { code, clinicTypes } = this.ctx.request.variables;
    const clinicTypesOutput = [];
    clinicTypes.forEach((clinicType) => {
      clinicTypesOutput.push(
        ` ,clinicTypeId : ${clinicType.id}, clinicTypeIsActive : ${clinicType.isActive}`,
      );
    });
    return `hospitalCode : ${code}, clinicType : [ ${clinicTypesOutput.join(
      ' ',
    )}]`;
  }
  //진료 항목 순서 수정
  updateClinicTypeIndexLog() {
    const clinicTypes = this.ctx.request.variables?.clinicTypes;
    const clinicTypesOutput = [];
    clinicTypes.forEach((clinicType) => {
      clinicTypesOutput.push(`clinicTypeId : ${clinicType.id}`);
    });
    return `clinicTypeIds : [${clinicTypesOutput.join(',')}]`;
  }
  //선택 상담 신청 - 관리자
  createCounselByPlatformAdminLog() {
    const {
      packageId,
      desiredDate1,
      desiredDate2,
      zip,
      address,
      addressDetail,
      packageChoices,
      packageAdds,
      inquiry,
      isNational,
      reserverId,
      merchantUid,
      impUid,
    } = this.ctx.request.variables;
    const packageChoicesOutput = [];
    if (packageChoices) {
      packageChoices.forEach((packageChoice) => {
        packageChoicesOutput.push(`clinicId : ${packageChoice.id}`);
      });
    }
    const packageAddsOutput = [];
    if (packageAdds) {
      packageAdds.forEach((packageAdd) => {
        packageAddsOutput.push(`clinicId : ${packageAdd.id}`);
      });
    }

    return `packageId : ${packageId}, desireDate1 : ${desiredDate1}, desireDate2 : ${desiredDate2}, zip : ${
      zip || ''
    } , address : ${address || ''} ${
      addressDetail || ''
    } , packageChoices : [${packageChoicesOutput.join(
      ',',
    )}], packageAdds : [${packageAddsOutput.join(',')}], inquiry : ${
      inquiry || ''
    }, 
    isNational : ${isNational}, reserverId : $${
      reserverId || ''
    }, merchantUid : ${merchantUid || ''}, impUid : ${impUid || ''}`;
  }
  // 선택 상담 신청
  createSimpleCounselLog() {
    const { counselTime, desiredDate1, desiredDate2, inquiry } =
      this.ctx.request.variables;
    return `counselTime : ${counselTime}, desiredDate1 :${desiredDate1}, desireDate2 : ${desiredDate2}, inquiry : ${inquiry}`;
  }
  //상담 주소 수정
  updateCounselAddressByAdminLog() {
    const { id, zip, address, addressDetail } = this.ctx.request.variables;
    return `counselId : ${id}, zip : ${zip}, address : ${address} ${addressDetail}`;
  }
  //상담 패키지 수정
  updateCounselPackageByAdminLog() {
    const { id, packageId, packageChoices, packageAdds } =
      this.ctx.request.variables;
    const packageChoicesOutput = [];
    if (packageChoices) {
      packageChoices.forEach((packageChoice) => {
        packageChoicesOutput.push(`clinicId : ${packageChoice.id}`);
      });
    }
    const packageAddsOutput = [];
    if (packageAdds) {
      packageAdds.forEach((packageAdd) => {
        packageAddsOutput.push(`clinicId : ${packageAdd.id}`);
      });
    }
    return `counselId : ${id}, wantedPackageId : ${packageId} , packageChoices : [${packageChoicesOutput.join(
      ',',
    )}] , packageAdds : [${packageAddsOutput.join(',')}]`;
  }
  //상담 예약 확정일 수정 - 관리자
  updateCounselFixedReservationDateByAdminLog() {
    const { id, fixedReservationDate } = this.ctx.request.variables;
    return `counselId : ${id}, fixedReservationDate :${fixedReservationDate}`;
  }
  //상담 예약 확정일 수정 - 병원 관리자
  updateCounselFixedReservationDateByHospitalAdminLog() {
    const { id, fixedReservationDate } = this.ctx.request.variables;
    return `counselId : ${id}, fixedReservationDate :${fixedReservationDate}`;
  }
  //알림톡 재발송 - 관리자
  resendAlarmTalkLog() {
    const id = this.ctx.request.variables.id;
    return `counselId : ${id}`;
  }
  //상담 국가검진 여부 토글
  toggleCounselIsNationalLog() {
    const id = this.ctx.request.variables.id;
    return `counselId : ${id}`;
  }
  //상담 전 예약내역 취소 - 회원
  cancelCounselByUserLog() {
    const id = this.ctx.request.variables.id;
    return `counselId : ${id}`;
  }
  //상담 현황 생성 - 관리자
  createCounselStatusByAdminLog() {
    const { counselId, type, content, fixedReservationDate } =
      this.ctx.request.variables;
    return `counselId : ${counselId}, counselStatusType : ${type}, counselContent : ${
      content || ''
    }, fixReservationDate : ${fixedReservationDate || ''}`;
  }
  //상담 현황 생성 - 병원 관리자
  createCounselStatusByHospitalAdminLog() {
    const { counselId, type, content, fixedReservationDate } =
      this.ctx.request.variables;
    return `counselId : ${counselId}, counselStatusType : ${type}, counselContent : ${
      content || ''
    }, fixReservationDate : ${fixedReservationDate || ''}`;
  }
  //상담 현황 상담 내용 수정 - 관리자
  updateCounselStatusByPlatformAdminLog() {
    const { counselStatusId, content } = this.ctx.request.variables;
    return `counselStatusId : ${counselStatusId}, counselContent : ${content}`;
  }
  //상담 현황 상담 내용 수정 - 관리자
  updateCounselStatusByHospitalAdminLog() {
    const { counselStatusId, content } = this.ctx.request.variables;
    return `counselStatusId : ${counselStatusId}, counselContent : ${content}`;
  }

  //상담들 검진완료 처리 - 관리자
  updateCounselCheckupCompleteLog() {
    const ids = this.ctx.request.variables;
    return `ids : [${ids.join(',')}]`;
  }
  //기업 생성 - 관리자
  createEnterpriseByAdminLog() {
    const {
      name,
      zip,
      address,
      addressDetail,
      corporateNumber,
      phone,
      representative,
      managerName,
      managerPhone,
    } = this.ctx.request.variables;

    return `enterpriseName : ${name}, enterpriseZip : ${
      zip || ''
    }, enterpriseAddress : ${address || ''} ${
      addressDetail || ''
    }, corporateNumber : ${corporateNumber}, enterprisePhone : ${
      phone || ''
    } , representative : ${representative}, mangerName : ${
      managerName || ''
    }, managerPhone : ${managerPhone || ''}`;
  }
  //기업 수정 - 관리자
  updateEnterpriseByAdminLog() {
    const {
      name,
      zip,
      address,
      addressDetail,
      corporateNumber,
      phone,
      representative,
      managerName,
      managerPhone,
    } = this.ctx.request.variables;

    return `enterpriseName : ${name}, enterpriseZip : ${
      zip || ''
    }, enterpriseAddress : ${address || ''} ${
      addressDetail || ''
    }, corporateNumber : ${corporateNumber || ''}, enterprisePhone : ${
      phone || ''
    } , representative : ${representative || ''}, mangerName : ${
      managerName || ''
    }, managerPhone : ${managerPhone || ''}`;
  }
  //기업 사용자 정보 생성 - 관리자
  createEnterprisePersonalInfosByAdminLog() {
    const personalInfos = this.ctx.request.variables.personalInfos;
    const personalInfosOutput = [];
    personalInfos.forEach((personalInfo) => {
      personalInfosOutput.push(
        `name : ${this.maskingName(
          personalInfo.name,
        )}, phone : ${this.maskingPhoneNumber(personalInfo.phone)}, birth : ${
          personalInfo.birth
        }, enterpriseName : ${personalInfo.enterprise}, enterpriseCode : ${
          personalInfo.enterpriseCode
        }, basicMoney : ${personalInfo.basicMoney}`,
      );
    });
    return `personalInfos : [${personalInfosOutput.join(',')}]`;
  }
  //오 기입 된 기업 사용자 제거 - 관리자
  deleteEnterprisePersonalInfoByAdminLog() {
    const idArr = this.ctx.request.variables.idArr;
    return `deleteId : ${idArr.join(',')}`;
  }
  //기업 관리자 토큰 생성
  createAccessTokenByEnterpriseAdminLog() {
    const email = this.ctx.request.variables.email;
    return `email : ${this.maskEmail(email)}`;
  }
  //기업 관리자 생성 - 관리자
  createEnterpriseAdminLog() {
    const { email, code, name, phone } = this.ctx.request.variables;

    return `enterpriseCode : ${code}, email : ${this.maskEmail(
      email,
    )}, name : ${this.maskingName(name)}, phone : ${this.maskingPhoneNumber(
      phone,
    )}`;
  }

  updateEnterpriseAdminLog() {
    const { email, name, phone } = this.ctx.request.variables;

    return `email : ${this.maskEmail(email)}, name : ${this.maskingName(
      name,
    )}, phone : ${this.maskingPhoneNumber(phone)}`;
  }
  //기업 관리자 삭제 = 관리자
  deleteEnterpriseAdminLog() {
    const email = this.ctx.request.variables.email;
    return `deleteEmail : ${this.maskEmail(email)}`;
  }
  //기업 추천 코드 발급 - 관리자
  createEnterpriseCodeByAdminLog() {
    const { userEmails, startedAt, endedAt } = this.ctx.request.variables;
    const userEmailsOutput = [];
    userEmails.forEach((userEmail) => {
      userEmailsOutput.push(`email : ${this.maskEmail(userEmail.email)}`);
    });
    return `userEmails : [${userEmailsOutput.join(
      ',',
    )}], startedAt : ${startedAt}, endedAt : ${endedAt}`;
  }
  //기업 추천 코드 일괄 발급 - 관리자
  createEnterpriseCodeOfEnterpriseByPlatformAdminLog() {
    const { enterpriseIds, startedAt, endedAt } = this.ctx.request.variables;
    const enterpriseIdsOutput = [];
    enterpriseIds.forEach((enterpriseId) => {
      enterpriseIdsOutput.push(`email : ${this.maskEmail(enterpriseId.email)}`);
    });
    return `enterpriseIds : [${enterpriseIdsOutput.join(
      ',',
    )}], startedAt : ${startedAt}, endedAt : ${endedAt}`;
  }
  //기업 추천 코드 삭제 - 관리자
  deleteEnterpriseCodeOfEnterpriseByPlatformAdminLog() {
    const ids = this.ctx.request.variables.ids;
    return `deleteIds : [${ids.join(',')}]`;
  }
  //기업/단체 검진 문의 생성 - 사용자
  createEnterpriseCounselByUserLog() {
    const {
      name,
      managerName,
      managerPhone,
      email,
      memberCount,
      region,
      content,
    } = this.ctx.request.variables;

    return `enterpriseName : ${name}, managerName : ${this.maskingName(
      managerName,
    )}, managerPhone : ${this.maskingPhoneNumber(
      managerPhone,
    )}, managerEmail : ${this.maskEmail(
      email,
    )}, memberCount : ${memberCount}, region : ${region}, content :${content}`;
  }
  //기업/단체 검진 문의 확인 - 관리자
  confirmEnterpriseCounselByAdminLog() {
    const id = this.ctx.request.variables.id;
    return `enterpriseCounselId : ${id}`;
  }
  //기업/단체 검진 문의 문의 진행사항 수정 - 관리자
  updateEnterpriseCounselMemoByAdminLog() {
    const { id, memo } = this.ctx.request.variables;
    return `enterpriseCounselId : ${id}, memo : ${memo}`;
  }
  //이벤트 생성 - 관리자
  createEventByPlatformAdminLog() {
    const { thumbnail, title, content, packageIds } =
      this.ctx.request.variables;
    return `eventThumbnailName : ${thumbnail}, title : ${title}, content : ${content}, packageIds : [${packageIds.join(
      ',',
    )}] `;
  }
  //이벤트 수정 - 관리자
  updateEventByPlatformAdminLog() {
    const { id, thumbnail, title, content, packageIds } =
      this.ctx.request.variables;
    return `eventId : ${id}, eventThumbnailName : ${thumbnail || ''}, title : ${
      title || ''
    }, content : ${content || ''}, packageIds : [${
      packageIds.join(',') || ''
    }] `;
  }
  //이벤트 삭제 - 관리자
  deleteEventByPlatformAdminLog() {
    const id = this.ctx.request.variables.id;
    return `eventId : ${id}`;
  }
  //이벤트 순서 변경 - 관리자
  updateEventIndexByPlatformAdminLog() {
    const ids = this.ctx.request.variables.ids;
    return `ids : [${ids.join(',')}]`;
  }
  //이벤트 이미지 업로드 - 관리자 - file
  uploadEventImageLog() {
    const { filename, mimetype, encoding } =
      this.ctx.request.variables.file.file;
    return `fileName : ${filename}, mimetype: ${mimetype}, encoding : ${encoding}`;
  }
  //패키지 찜 토글 - 회원
  togglePackageFavoriteByUserLog() {
    const id = this.ctx.request.variables.id;
    return `packageId : ${id}`;
  }
  //건강 정보 목록 조회 - 사용자
  seeHealthInfosByUserLog() {
    const { take, skip } = this.ctx.request.variables;
    return `take : ${take}, skip : ${skip}`;
  }

  //건강 정보 상세 조회
  seeHealthInfoDetailLog() {
    const id = this.ctx.request.variables.id;
    return `healthInfoId : ${id}`;
  }
  //건강정보 생성 - 관리자
  createHealthInfoLog() {
    const { title, content, isFix } = this.ctx.request.variables;
    return `healthInfotitle : ${title}, healthInfoContent : ${content}, isFix : ${isFix}`;
  }
  //건강정보 수정 - 관리자
  updateHealthInfoLog() {
    const { id, title, content, isFix } = this.ctx.request.variables;
    return `healthInfoId : ${id}, healthInfotitle : ${
      title || ''
    }, healthInfoContent : ${content || ''}, isFix : ${isFix || ''}`;
  }
  //건강정보 이미지 업로드 - 관리자 - File
  uploadHealthInfoImageLog() {
    const { filename, mimetype, encoding } =
      this.ctx.request.variables.thumbnailImage.file;
    return `fileName : ${filename || ''}, mimetype: ${
      mimetype || ''
    }, encoding : ${encoding || ''}`;
  }
  //병원 생성 - 관리자
  createHospitalByAdminLog() {
    const { name, zip, managerName, managerPhone, isPartner } =
      this.ctx.request.variables;
    return `hospitalName : ${name}, zip : ${zip}, managerName : ${this.maskingName(
      managerName,
    )}, managerPhone : ${this.maskingPhoneNumber(
      managerPhone,
    )}, isPartner : ${isPartner}`;
  }
  //지도에서 병원 검색
  seeHospitalsOnMapLog() {
    const { latitude, longitude, isPartner } = this.ctx.request.variables;
    return `latitude : ${latitude}, longitude : ${longitude}, isPartner : ${isPartner}`;
  }
  //병원 정보 수정 - 관리자
  updateHospitalInfoByAdminLog() {
    const { code, name, zip, managerName, managerPhone, isPartner } =
      this.ctx.request.variables;
    return `hospitalCode : ${code}, hospitalName : ${name || ''}, zip : ${
      zip || ''
    }, managerName : ${this.maskingName(managerName) || ''}, managerPhone : ${
      this.maskingPhoneNumber(managerPhone) || ''
    }, isPartner : ${isPartner || ''}`;
  }
  // 병원 목록 검색
  seeHospitalNamesLog() {
    const { searchWord, isPartner } = this.ctx.request.variables;
    return `searchWord : ${searchWord}, isPartner : ${isPartner || ''}`;
  }
  //병원 관리자 토큰 생성
  createAccessTokenByHospitalAdminLog() {
    const email = this.ctx.request.variables.email;
    return `email : ${this.maskEmail(email)}`;
  }
  //병원 관리자 생성 - 관리자
  createHospitalAdminLog() {
    const { code, email, name, phone } = this.ctx.request.variables;
    return `hospitalCode : ${code}, email : ${this.maskEmail(
      email,
    )}, name : ${this.maskingName(
      name ?? '',
    )}, phone : ${this.maskingPhoneNumber(phone ?? '')}`;
  }
  //병원 관리자 수정 - 관리자
  updateHospitalAdminLog() {
    const { email, name, phone } = this.ctx.request.variables;
    return `email : ${this.maskEmail(email)}, name : ${this.maskingName(
      name ?? '',
    )}, phone : ${this.maskingPhoneNumber(phone ?? '')}`;
  }
  //병원 관리자 삭제 - 관리자
  deleteHospitalAdminLog() {
    const email = this.ctx.request.variables.email;
    return `deleteEmail : ${this.maskEmail(email)}`;
  }
  //병원 이미지 파일 업로드 - 관리자
  uploadHospitalImageLog() {
    const { filename, mimetype, encoding } =
      this.ctx.request.variables.file.file;
    return `file : [fileName : ${filename || ''}, mimetype : ${
      mimetype || ''
    } , encoding : ${encoding || ''} ]`;
  }
  //병원 이미지 파일 수정 - 관리자
  updateHospitalImagesLog() {
    const { code, thumbnail, banner } = this.ctx.request.variables;
    return `hospitalCode : ${code}, thumnailName : ${thumbnail}, banners : [${banner.join(
      ',',
    )}]`;
  }
  //병원 스케줄 예약 불가일 생성 - 관리자
  createHospitalScheduleByAdminLog() {
    const { code, kind, date, content } = this.ctx.request.variables;
    return `hospitalCode : ${code}, hospitalScheduleKind : ${kind}, unableDate : ${date} , content : ${content}`;
  }

  //병원 스케줄 예약 불가일 생성 - 병원 관리자
  createHospitalScheduleByHospitalAdminLog() {
    const { code, kind, date, content } = this.ctx.request.variables;
    return `hospitalCode : ${code}, hospitalScheduleKind : ${kind}, unableDate : ${date} , content : ${content}`;
  }
  // 병원 스케줄 예약 불가일 삭제 - 관리자
  deleteHospitalScheduleByAdminLog() {
    const id = this.ctx.request.variables.id;
    return `hospitalScheduleId : ${id}`;
  }
  //병원 스케줄 예약 불가일 삭제 - 병원 관리자
  deleteHospitalScheduleByHospitalAdminLog() {
    const id = this.ctx.request.variables.id;
    return `hospitalScheduleId : ${id}`;
  }
  //공지 사항 생성 - 관리자
  createNoticeLog() {
    const { title, content, isFix } = this.ctx.request.variables;
    return `noticeTitle : ${title}, noticeContent : ${content.substring(
      0,
      9,
    )}, isFix : ${isFix}`;
  }
  //공지 사항 수정 - 관리자
  updateNoticeLog() {
    const { id, title, content, isFix } = this.ctx.request.variables;
    return `noticeId : ${id}, noticeTitle : ${title || ''}, noticeContent : ${
      content.substring(0, 9) || ''
    }, isFix : ${isFix || ''}`;
  }
  //공지 사항 이미지 업로드 - 관리자
  uploadNoticeImageLog() {
    const { filename, mimetype, encoding } =
      this.ctx.request.variables.file.file;
    return `noticeImage : ${filename}, mimetype : ${mimetype}, encoding : ${encoding}`;
  }
  //패키지 목록 조회 - 사용자
  seePackagesByUserLog() {
    const { latitude, longitude, siDoCd, searchWord, gender, checkupType } =
      this.ctx.request.variables;

    return `latitude : ${latitude}, longitude : ${longitude}, siDocd : [${
      siDoCd ? siDoCd.join(', ') : ''
    }], searchWord : ${searchWord || ''}, gender : [${
      gender ? gender.join(', ') : ''
    }], checkupType : [${checkupType ? checkupType.join(',') : ''}] `;
  }
  //패키지 상세 조회 - 사용자
  seePackageDetailByUserLog() {
    const id = this.ctx.request.variables.id;
    return `packageId : ${id}`;
  }
  //패키지 등록 - 관리자
  createPackageByAdminLog() {
    const { code, type, name, price, isEvent } = this.ctx.request.variables;
    return `packageCode : ${code}, packageType : ${type}, packageName : ${name} , packagePrice : ${price}, isEvent : ${isEvent}`;
  }
  //패키지 수정 - 관리자
  updatePackageByAdminLog() {
    const { id, name, price, isEvent } = this.ctx.request.variables;
    return `packageId : ${id} , packageName : ${name}, packagePrice: ${price}, isEvent : ${isEvent}`;
  }
  //패키지 삭제 - 관리자
  deletePackageByAdminLog() {
    const id = this.ctx.request.variables.id;
    return `deletePackageId : ${id}`;
  }
  //패키지 예약 가능 여부 수정 - 관리자
  updatePackageVisibleByAdminLog() {
    const { id, isVisible } = this.ctx.request.variables;
    return `updatePackageId : ${id}, isVisible : ${isVisible}`;
  }

  //패키지 예약 가능 여부 토글  - 관리자
  togglePackageVisibleByAdminLog() {
    const { ids } = this.ctx.request.variables;
    return `ids : [${ids.join(', ')}]`;
  }
  //패키지 검사 등록 - 관리자
  createPackageClassLog() {
    const { id, type, name } = this.ctx.request.variables;
    return `packageId : ${id}, packageType : ${type}, checkupName : ${name} `;
  }
  //패키지 검사 수정 - 관리자
  updatePackageClassLog() {
    const { id, type, name } = this.ctx.request.variables;
    return `updatePackageId : ${id}, packageType : ${type}, checkupName : ${name} `;
  }
  //패키지 검사 삭제 - 관리자
  deletePackageClassLog() {
    const { id, type } = this.ctx.request.variables;
    return `deleteId : ${id}, packageType : ${type}`;
  }
  //제휴 문의 생성 - 사용자
  createPartnershipInquiryLog() {
    const {
      partnershipInquiryCategoryId,
      groupName,
      empNum,
      groupAddress,
      managerName,
      email,
      phone,
      content,
    } = this.ctx.request.variables;

    return `partnershipId : ${partnershipInquiryCategoryId}, groupName : ${groupName}, empNum : ${
      empNum || ''
    }, groupAddress : ${groupAddress || ''}, managerName : ${this.maskingName(
      managerName,
    )}, email : ${this.maskEmail(email)}, phone : ${this.maskingPhoneNumber(
      phone,
    )}, content : ${content.substring(0, 10)}`;
  }
  //제휴문의 문의 진행사항 수정 - 관리자
  updatePartnershipInquiryMemoByAdminLog() {
    const { id, memo } = this.ctx.request.variables;
    return `inquiryId : ${id}, memo : ${memo.substring(0, 10)}`;
  }
  //제휴문의 카테고리 생성
  createPartnershipInquiryCategoryLog() {
    const name = this.ctx.request.variables.name;
    return `partnershipCategoryName : ${name}`;
  }
  //제휴문의 카테고리 수정
  updatePartnershipInquiryCategoryLog() {
    const { id, name } = this.ctx.request.variables;
    return `partnershipCategoryId : ${id}, partnershipCategoryName : ${name}`;
  }
  //제휴문의 카테고리 제거
  deletePartnershipInquiryCategoryLog() {
    const id = this.ctx.request.variables.id;
    return `deletePartnershipCategoryId : ${id}`;
  }
  //제휴문의 순서 수정
  updatePartnershipInquiryIndexLog() {
    const categoryTypes = this.ctx.request.variables.categoryTypes;
    const categoryTypesOutput = [];
    categoryTypes.forEach((categoryType) => {
      categoryTypesOutput.push(`categoryTypeId : ${categoryType.id} `);
    });
    return `categoryTypes : [${categoryTypesOutput.join(',')}]`;
  }
  //주문 번호 만들기
  createWaitPaymentByUserLog() {
    const amount = this.ctx.request.variables.amount;
    return `amount : ${amount}`;
  }
  //관리자 토큰 생성
  createAccessTokenByPlatformAdminLog() {
    const email = this.ctx.request.variables.email;
    return `email : ${this.maskEmail(email)}`;
  }
  //관리자 생성
  createPlatformAdminLog() {
    const { email, name, phone } = this.ctx.request.variables;
    return `email : ${this.maskEmail(email)}, name : ${this.maskingName(
      name,
    )}, phone : ${this.maskingPhoneNumber(phone)}`;
  }
  //관리자 수정
  updatePlatformAdminLog() {
    const { email, name, phone } = this.ctx.request.variables;
    return `email : ${this.maskEmail(email)}, name : ${
      this.maskingName(name) || ''
    }, phone : ${this.maskingPhoneNumber(phone) || ''}`;
  }
  //관리자 삭제
  deletePlatformAdminLog() {
    const email = this.ctx.request.variables.email;
    return `deleteEmail : ${email}`;
  }
  //약관 생성 - 관리자
  createPolicyLog() {
    const { policyCategoryId, content } = this.ctx.request.variables;
    return `policyCategoryId : ${policyCategoryId}, content : ${content.substring(
      0,
      9,
    )}`;
  }
  //약관 수정 - 관리자
  updatePolicyLog() {
    const { id, policyCategoryId, content } = this.ctx.request.variables;
    return `id : ${id}, policyCategoryId : ${policyCategoryId}, content : ${content.substring(
      0,
      9,
    )}`;
  }
  //약관 삭제 - 관리자
  deletePolicyLog() {
    const id = this.ctx.request.variables.id;
    return `deleteId : ${id}`;
  }
  //약관 종류 생성 - 관리자
  createPolicyCategoryByPlatformAdminLog() {
    const { name, kinds } = this.ctx.request.variables;
    return `policyCategoryName : ${name}, policyCategoryKinds : [${kinds.join(
      ',',
    )}]`;
  }
  //약관 종류 수정 - 관리자
  updatePolicyCategoryByPlatformAdminLog() {
    const { id, name, kinds } = this.ctx.request.variables;
    return `policyCategoryId : ${id}, policyCategoryName : ${name}, policyCategoryKinds : [${
      kinds.join(',') || ''
    }]`;
  }
  //약관 종류 삭제 - 관리자
  deletePolicyCategoryByPlatformAdminLog() {
    const id = this.ctx.request.variables.id;
    return `policyCategoryId : ${id}`;
  }
  //추가 예약자 생성 - 사용자
  createReserverByUserLog() {
    const { name, birth, gender, isForeigner, relation, phone, email } =
      this.ctx.request.variables;

    return `reserverName : ${this.maskingName(
      name,
    )}, reserverBirth : ${birth}, reserverGender : ${gender}, isForeigner : ${isForeigner}, relation : ${relation}, phone : ${
      phone || ''
    }, email : ${this.maskEmail(email)}`;
  }
  //추가 예약자 목록 생성 - 관리자
  createReserverByPlatformAdminLog() {
    const { name, birth, gender, isForeigner, relation, phone, email } =
      this.ctx.request.variables;

    return `reserverName : ${this.maskingName(
      name,
    )}, reserverBirth : ${birth}, reserverGender : ${gender}, isForeigner : ${isForeigner}, relation : ${relation}, phone : ${
      phone || ''
    }, email : ${this.maskEmail(email)}`;
  }
  //추가 예약자 삭제 - 관리자
  deleteReserverByPlatformAdminLog() {
    const id = this.ctx.request.variables.id;
    return `deleteId : ${id}`;
  }
  //추가 예약자 삭제 - 회원
  deleteReserverByUserLog() {
    const id = this.ctx.request.variables.id;
    return `deleteId : ${id}`;
  }
  //추가 예약자 수정 - 회원
  updateReserverByUserLog() {
    const { id, name, birth, gender, isForeigner, relation, phone, email } =
      this.ctx.request.variables;

    return `reserverId : ${id}, reserverName : ${
      this.maskingName(name) || ''
    }, reserverBirth : ${birth || ''}, reserverGender : ${
      gender || ''
    }, isForeigner : ${isForeigner || ''}, relation : ${
      relation || ''
    }, phone : ${phone || ''}, email : ${this.maskEmail(email) || ''}`;
  }
  //비회원 개인정보 이용동의 알림톡 발송 - 관리자
  transferPrivacyBizmsgLog() {
    const { name, phone } = this.ctx.request.variables;
    return `name : ${this.maskingName(name)}, phone : ${this.maskingPhoneNumber(
      phone,
    )}`;
  }
  //이용 후기 생성 - 회원
  createReviewByUserLog() {
    const { checkupDate, code, content, images } = this.ctx.request.variables;
    return `checkupDate : ${checkupDate}, code : ${code}, content : ${content.substring(
      0,
      9,
    )}, images : [${images.join(',')}]`;
  }
  //이용 후기 수정 - 회원
  updateReviewByUserLog() {
    const { id, checkupDate, code, content, images } =
      this.ctx.request.variables;
    return `reviewId : ${id}, checkupDate : ${checkupDate || ''}, code : ${
      code || ''
    }, content : ${content.substring(0, 9) || ''}, images : [${
      images.join(',') || ''
    }]`;
  }
  //이용 후기 삭제
  deleteReviewLog() {
    const id = this.ctx.request.variables.id;
    return `reviewId : ${id}`;
  }
  //이용 후기 이미지 업로드 - 회원
  uploadReviewImageLog() {
    const { filename, mimetype, encoding } =
      this.ctx.request.variables.file.file;
    return `fileName : ${filename}, mimeType : ${mimetype}, encoding : ${encoding}`;
  }
  //회원 토큰 생성
  createAccessTokenByUserLog() {
    const { kind, email } = this.ctx.request.variables;
    return `loginKind : ${kind}, email : ${this.maskEmail(email) || ''}`;
  }
  //회원 생성
  createUserLog() {
    const { kind, email } = this.ctx.request.variables;
    return `loginKind : ${kind}, email : ${this.maskEmail(email) || ''}`;
  }
  //추가 예약자 상담 연결
  transferReserverCounselLog() {
    const email = this.ctx.request.variables.email;
    return `email : ${this.maskEmail(email)}`;
  }
  //회원탈퇴 - 회원
  deleteUserByUserLog() {
    const withdrawalCategoryId =
      this.ctx.request.variables.withdrawalCategoryId;
    return `withdrawalCategoryId : ${withdrawalCategoryId}`;
  }
  //탈퇴 철회 - 관리자
  cancelUserWithdrawalByAdminLog() {
    const id = this.ctx.request.variables.id;
    return `id : ${this.maskEmail(id)}`;
  }
  //회원 기업 추천코드 삭제 - 관리자
  deleteUserEnterpriseCodeByPlatformAdminLog() {
    const userCodeInfos = this.ctx.request.variables.userCodeInfos;
    const userCodeInfosOutput = [];
    userCodeInfos.forEach((userCodeInfo) => {
      userCodeInfosOutput.push(
        `email : ${this.maskEmail(userCodeInfo.email)}, enterpriseCode : ${
          userCodeInfo.enterpriseCode
        }`,
      );
    });
    return `userCodeInfos : [${userCodeInfosOutput.join(',')}]`;
  }
  //문의 생성 - 회원
  createInquiryByUserLog() {
    const { userInquiryCategoryId, content } = this.ctx.request.variables;
    return `userInquiryCategoryId : ${userInquiryCategoryId}, content :${content.substring(
      0,
      9,
    )}`;
  }
  //문의 답변 - 관리자
  replyInquiryByAdminLog() {
    const { id, content } = this.ctx.request.variables;
    return `inquiryId : ${id}, inquiryContent : ${content.substring(0, 9)} `;
  }
  //문의 수정 - 회원
  updateUserInquiryLog() {
    const { id, userInquiryCategoryId, content } = this.ctx.request.variables;
    return `inquiryId : ${id}, userInquiryCategoryId : ${userInquiryCategoryId}, inquiryContent : ${content.substring(
      0,
      9,
    )}`;
  }
  //문의 삭제 - 회원
  deleteUserInquiryLog() {
    const id = this.ctx.request.variables.id;
    return `inquiryId : ${id}`;
  }
}
