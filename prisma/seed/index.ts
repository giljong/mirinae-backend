import * as readline from 'readline';
import * as dotenv from 'dotenv';
import * as path from 'path';

import { Util } from './util';

// env 설정
dotenv.config({
  path: path.resolve(
    process.cwd(),
    process.env.NODE_ENV == 'prod' ? '.env.prod' : '.env.dev',
  ),
});

// const message = `
// 0: 종료
// 1: seed 전체 실행
// 2: createCompanyData 실행
// 3: createAdminRole 실행
// 4: createAdmin 실행
// 5: createInquiryCategory 실행
// 6: createPolicy 실행
// 7: createBank 실행
// 8: createFaqCategory 실행
// 9: createNoticeSetting 실행
// 10: createBlinkId 실행
// 11: encTotalAccountNumber 실행
// 12: uploadAccountAuthImagesToS3FromLocal 실행
// 13: uploadEventImagesToS3FromLocal 실행
// 14: uploadFaqImagesToS3FromLocal 실행
// 15: uploadNoticeImagesToS3FromLocal 실행
// 16: getUserNameAndPhoneByImpUid 실행
// 17: createManyVirtualAccount 실행
// 18: updateUserAmountByTronAddress 실행
// 19: createRecommenderManagerAdmin 실행
// 20: createHospital 실행

// 번호를 입력하세요: `;
const message = `
0: 종료
1: seed 전체 실행
2: createHospital 실행
3: createPlatformAdminRole 실행
4: createPlatformAdmin 실행
5: createInquiryCategory 실행
6: createPolicyCategory 실행
7: createPolicy 실행
8: createSiDo 실행
9: createClinicType 실행
10: createPartnershipInquiryCategory 실행
11: createWithdrawalCategory 실행
12: createClinicDevice 실행
13: createHospitalOfficeHour 실행
14: createHospitalClass 실행
15: deleteHospitalByHospitalClass 실행
16: createPackageToRedis 실행
17: createCheckupLargeType 실행
18: createCurrentPackageToRedis 실행
19: createPolicyPosition 실행
20: createHoliday 실행
21: updateHospitalAdmin 실행
22: updateEnterpriseAdmin 실행
23: updateCounselPaymentType 실행
24: updateCounselAddPrice 실행
25: createBank 실행

번호를 입력하세요: `;

async function main() {
  const util = new Util();

  try {
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
    });

    let input = '';
    while (input !== '0') {
      switch (input) {
        case '':
          input = await util.question(rl, message);
          continue;

        case '0':
          console.log('종료되었습니다.');
          input = '0';
          break;

        case '1':
          input = await util.runHelpers();
          break;

        default:
          input = await util.runHelpers(+input);
          continue;
      }
    }

    process.exit(0);
  } catch (e) {
    throw Error(e);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
