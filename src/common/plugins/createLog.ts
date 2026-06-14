import {
  BaseContext,
  GraphQLRequestContextWillSendResponse,
} from 'apollo-server-types';
import { Helper } from './helper';

export function createLog(
  ctx: GraphQLRequestContextWillSendResponse<BaseContext>,
) {
  const operationName = ctx.request.operationName;
  switch (operationName) {
    case 'createCheckupLargeType':
      return new Helper(ctx).createCheckupLargeTypeLog();
    case 'updateCheckupLargeType':
      return new Helper(ctx).updateCheckupLargeTypeLog();
    case 'createCheckupMediumType':
      return new Helper(ctx).createCheckupMediumTypeLog();
    case 'updateCheckupMediumType':
      return new Helper(ctx).updateCheckupMediumTypeLog();
    case 'deleteCheckupMediumType':
      return new Helper(ctx).deleteCheckupMediumTypeLog();
    case 'updateCheckupMediumTypeParent':
      return new Helper(ctx).updateCheckupMediumTypeParentLog();
    case 'createCheckupSmallType':
      return new Helper(ctx).createCheckupSmallTypeLog();
    case 'updateCheckupSmallType':
      return new Helper(ctx).updateCheckupSmallTypeLog();
    case 'deleteCheckupSmallType':
      return new Helper(ctx).deleteCheckupSmallTypeLog();
    case 'createClinicDevice':
      return new Helper(ctx).createClinicDeviceLog();
    case 'updateClinicDevice':
      return new Helper(ctx).updateClinicDeviceLog();
    case 'deleteClinicDevice':
      return new Helper(ctx).deleteClinicDeviceLog();
    case 'updateHospitalClinicDevices':
      return new Helper(ctx).updateHospitalClinicDevicesLog();
    case 'createClinicType':
      return new Helper(ctx).createClinicTypeLog();
    case 'updateClinicType':
      return new Helper(ctx).updateClinicTypeLog();
    case 'deleteClinicType':
      return new Helper(ctx).deleteClinicTypeLog();
    case 'updateHospitalClinicTypes':
      return new Helper(ctx).updateHospitalClinicTypesLog();
    case 'updateClinicTypeIndex':
      return new Helper(ctx).updateClinicTypeIndexLog();
    case 'createCounselByPlatformAdmin':
      return new Helper(ctx).createCounselByPlatformAdminLog();
    case 'createSimpleCounsel':
      return new Helper(ctx).createSimpleCounselLog();
    case 'updateCounselAddressByAdmin':
      return new Helper(ctx).updateCounselAddressByAdminLog();
    case 'updateCounselPackageByAdmin':
      return new Helper(ctx).updateCounselPackageByAdminLog();
    case 'updateCounselFixedReservationDateByAdmin':
      return new Helper(ctx).updateCounselFixedReservationDateByAdminLog();
    case 'updateCounselFixedReservationDateByHospitalAdmin':
      return new Helper(
        ctx,
      ).updateCounselFixedReservationDateByHospitalAdminLog();
    case 'resendAlarmTalk':
      return new Helper(ctx).resendAlarmTalkLog();
    case 'toggleCounselIsNational':
      return new Helper(ctx).toggleCounselIsNationalLog();
    case 'cancelCounselByUser':
      return new Helper(ctx).cancelCounselByUserLog();
    case 'createCounselStatusByAdmin':
      return new Helper(ctx).createCounselStatusByAdminLog();
    case 'createCounselStatusByHospitalAdmin':
      return new Helper(ctx).createCounselStatusByHospitalAdminLog();
    case 'updateCounselStatusByPlatformAdmin':
      return new Helper(ctx).updateCounselStatusByPlatformAdminLog();
    case 'updateCounselStatusByHospitalAdmin':
      return new Helper(ctx).updateCounselStatusByHospitalAdminLog();
    case 'updateCounselCheckupComplete':
      return new Helper(ctx).updateCounselCheckupCompleteLog();
    case 'createEnterpriseByAdmin':
      return new Helper(ctx).createEnterpriseByAdminLog();
    case 'updateEnterpriseByAdmin':
      return new Helper(ctx).updateEnterpriseByAdminLog();
    case 'createEnterprisePersonalInfosByAdmin':
      return new Helper(ctx).createEnterprisePersonalInfosByAdminLog();
    case 'deleteEnterprisePersonalInfoByAdmin':
      return new Helper(ctx).deleteEnterprisePersonalInfoByAdminLog();
    case 'createAccessTokenByEnterpriseAdmin':
      return new Helper(ctx).createAccessTokenByEnterpriseAdminLog();
    case 'createEnterpriseAdmin':
      return new Helper(ctx).createEnterpriseAdminLog();
    case 'updateEnterpriseAdmin':
      return new Helper(ctx).updateEnterpriseAdminLog();
    case 'deleteEnterpriseAdmin':
      return new Helper(ctx).deleteEnterpriseAdminLog();
    case 'createEnterpriseCodeByAdmin':
      return new Helper(ctx).createEnterpriseCodeByAdminLog();
    case 'createEnterpriseCodeOfEnterpriseByPlatformAdmin':
      return new Helper(
        ctx,
      ).createEnterpriseCodeOfEnterpriseByPlatformAdminLog();
    case 'deleteEnterpriseCodeOfEnterpriseByPlatformAdmin':
      return new Helper(
        ctx,
      ).deleteEnterpriseCodeOfEnterpriseByPlatformAdminLog();
    case 'createEnterpriseCounselByUser':
      return new Helper(ctx).createEnterpriseCounselByUserLog();
    case 'confirmEnterpriseCounselByAdmin':
      return new Helper(ctx).confirmEnterpriseCounselByAdminLog();
    case 'updateEnterpriseCounselMemoByAdmin':
      return new Helper(ctx).updateEnterpriseCounselMemoByAdminLog();
    case 'createEventByPlatformAdmin':
      return new Helper(ctx).createEventByPlatformAdminLog();
    case 'updateEventByPlatformAdmin':
      return new Helper(ctx).updateEventByPlatformAdminLog();
    case 'deleteEventByPlatformAdmin':
      return new Helper(ctx).deleteEventByPlatformAdminLog();
    case 'updateEventIndexByPlatformAdmin':
      return new Helper(ctx).updateEventIndexByPlatformAdminLog();
    case 'uploadEventImage':
      return new Helper(ctx).uploadEventImageLog();
    case 'togglePackageFavoriteByUser':
      return new Helper(ctx).togglePackageFavoriteByUserLog();
    case 'seeHealthInfosByUser':
      return new Helper(ctx).seeHealthInfosByUserLog();
    case 'seeHealthInfoDetail':
      return new Helper(ctx).seeHealthInfoDetailLog();
    case 'updateHealthInfo':
      return new Helper(ctx).updateHealthInfoLog();
    case 'uploadHealthInfoImage':
      return new Helper(ctx).uploadHealthInfoImageLog();
    case 'createHospitalByAdmin':
      return new Helper(ctx).createHospitalByAdminLog();
    case 'seeHospitalsOnMap':
      return new Helper(ctx).seeHospitalsOnMapLog();
    case 'updateHospitalInfoByAdmin':
      return new Helper(ctx).updateHospitalInfoByAdminLog();
    case 'seeHospitalNames':
      return new Helper(ctx).seeHospitalNamesLog();
    case 'createAccessTokenByHospitalAdmin':
      return new Helper(ctx).createAccessTokenByHospitalAdminLog();
    case 'createHospitalAdmin':
      return new Helper(ctx).createHospitalAdminLog();
    case 'updateHospitalAdmin':
      return new Helper(ctx).updateHospitalAdminLog();
    case 'deleteHospitalAdmin':
      return new Helper(ctx).deleteHospitalAdminLog();
    case 'uploadHospitalImage':
      return new Helper(ctx).uploadHospitalImageLog();
    case 'updateHospitalImages':
      return new Helper(ctx).updateHospitalImagesLog();
    case 'createHospitalScheduleByAdmin':
      return new Helper(ctx).createHospitalScheduleByAdminLog();
    case 'createHospitalScheduleByHospitalAdmin':
      return new Helper(ctx).createHospitalScheduleByHospitalAdminLog();
    case 'deleteHospitalScheduleByAdmin':
      return new Helper(ctx).deleteHospitalScheduleByAdminLog();
    case 'deleteHospitalScheduleByHospitalAdmin':
      return new Helper(ctx).deleteHospitalScheduleByHospitalAdminLog();
    case 'createNotice':
      return new Helper(ctx).createNoticeLog();
    case 'updateNotice':
      return new Helper(ctx).updateNoticeLog();
    case 'uploadNoticeImage':
      return new Helper(ctx).uploadNoticeImageLog();
    case 'seePackagesByUser':
      return new Helper(ctx).seePackagesByUserLog();
    case 'seePackageDetailByUser':
      return new Helper(ctx).seePackageDetailByUserLog();
    case 'createPackageByAdmin':
      return new Helper(ctx).createPackageByAdminLog();
    case 'updatePackageByAdmin':
      return new Helper(ctx).updatePackageByAdminLog();
    case 'deletePackageByAdmin':
      return new Helper(ctx).deletePackageByAdminLog();
    case 'updatePackageVisibleByAdmin':
      return new Helper(ctx).updatePackageVisibleByAdminLog();
    case 'togglePackageVisibleByAdmin':
      return new Helper(ctx).togglePackageVisibleByAdminLog();
    case 'createPackageClass':
      return new Helper(ctx).createPackageClassLog();
    case 'updatePackageClass':
      return new Helper(ctx).updatePackageClassLog();
    case 'deletePackageClass':
      return new Helper(ctx).deletePackageClassLog();
    case 'createPartnershipInquiry':
      return new Helper(ctx).createPartnershipInquiryLog();
    case 'updatePartnershipInquiryMemoByAdmin':
      return new Helper(ctx).updatePartnershipInquiryMemoByAdminLog();
    case 'createPartnershipInquiryCategory':
      return new Helper(ctx).createPartnershipInquiryCategoryLog();
    case 'updatePartnershipInquiryCategory':
      return new Helper(ctx).updatePartnershipInquiryCategoryLog();
    case 'deletePartnershipInquiryCategory':
      return new Helper(ctx).deletePartnershipInquiryCategoryLog();
    case 'updatePartnershipInquiryIndex':
      return new Helper(ctx).updatePartnershipInquiryIndexLog();
    case 'createWaitPaymentByUser':
      return new Helper(ctx).createWaitPaymentByUserLog();
    case 'createAccessTokenByPlatformAdmin':
      return new Helper(ctx).createAccessTokenByPlatformAdminLog();
    case 'createPlatformAdmin':
      return new Helper(ctx).createPlatformAdminLog();
    case 'updatePlatformAdmin':
      return new Helper(ctx).updatePlatformAdminLog();
    case 'deletePlatformAdmin':
      return new Helper(ctx).deletePlatformAdminLog();
    case 'createPolicy':
      return new Helper(ctx).createPolicyLog();
    case 'updatePolicy':
      return new Helper(ctx).updatePolicyLog();
    case 'deletePolicy':
      return new Helper(ctx).deletePolicyLog();
    case 'createPolicyCategoryByPlatformAdmin':
      return new Helper(ctx).createPolicyCategoryByPlatformAdminLog();
    case 'updatePolicyCategoryByPlatformAdmin':
      return new Helper(ctx).updatePolicyCategoryByPlatformAdminLog();
    case 'deletePolicyCategoryByPlatformAdmin':
      return new Helper(ctx).deletePolicyCategoryByPlatformAdminLog();
    case 'createReserverByUser':
      return new Helper(ctx).createReserverByUserLog();
    case 'createReserverByPlatformAdmin':
      return new Helper(ctx).createReserverByPlatformAdminLog();
    case 'deleteReserverByPlatformAdmin':
      return new Helper(ctx).deleteReserverByPlatformAdminLog();
    case 'deleteReserverByUser':
      return new Helper(ctx).deleteReserverByUserLog();
    case 'updateReserverByUser':
      return new Helper(ctx).updateReserverByUserLog();
    case 'transferPrivacyBizmsg':
      return new Helper(ctx).transferPrivacyBizmsgLog();
    case 'createReviewByUser':
      return new Helper(ctx).createReviewByUserLog();
    case 'updateReviewByUser':
      return new Helper(ctx).updateReviewByUserLog();
    case 'deleteReview':
      return new Helper(ctx).deleteReviewLog();
    case 'uploadReviewImage':
      return new Helper(ctx).uploadReviewImageLog();
    case 'createAccessTokenByUser':
      return new Helper(ctx).createAccessTokenByUserLog();
    case 'createUser':
      return new Helper(ctx).createUserLog();
    case 'transferReserverCounsel':
      return new Helper(ctx).transferReserverCounselLog();
    case 'deleteUserByUser':
      return new Helper(ctx).deleteUserByUserLog();
    case 'cancelUserWithdrawalByAdmin':
      return new Helper(ctx).cancelUserWithdrawalByAdminLog();
    case 'deleteUserEnterpriseCodeByPlatformAdmin':
      return new Helper(ctx).deleteUserEnterpriseCodeByPlatformAdminLog();
    case 'createInquiryByUser':
      return new Helper(ctx).createInquiryByUserLog();
    case 'replyInquiryByAdmin':
      return new Helper(ctx).replyInquiryByAdminLog();
    case 'updateUserInquiry':
      return new Helper(ctx).updateUserInquiryLog();
    case 'deleteUserInquiry':
      return new Helper(ctx).deleteUserInquiryLog();

    default:
      return '';
  }
}
