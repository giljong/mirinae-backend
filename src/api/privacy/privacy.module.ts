import { Module } from '@nestjs/common';
import { PrismaService, RsaService } from 'src/services';
import { privacyController } from './privacy.controller';
import { privacyService } from './privacy.service';

@Module({
  providers: [PrismaService, RsaService, privacyService],
  controllers: [privacyController],
})
export class PrivacyModule {}
