import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { RsaService } from 'src/services';
import {
  CancelReservationService,
  FixReservationBizmsgService,
  TransferHospitalBizmsgService,
  CreateSelectCounselBizmsgService,
  CreateSimpleCounselBizmsgService,
  TransferPrivacyBizmsgService,
} from './services';

@Module({
  imports: [HttpModule],
  providers: [
    TransferHospitalBizmsgService,
    FixReservationBizmsgService,
    CancelReservationService,
    CreateSelectCounselBizmsgService,
    CreateSimpleCounselBizmsgService,
    TransferPrivacyBizmsgService,
    RsaService,
  ],
  exports: [
    TransferHospitalBizmsgService,
    FixReservationBizmsgService,
    CancelReservationService,
    CreateSelectCounselBizmsgService,
    CreateSimpleCounselBizmsgService,
    TransferPrivacyBizmsgService,
  ],
})
export class BizmsgModule {}
