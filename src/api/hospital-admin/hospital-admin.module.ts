import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { PasswordService, PrismaService } from 'src/services';
import { HospitalAdminResolver } from './hospital-admin.resolver';
import { HospitalAdminService } from './hospital-admin.service';
import { HospitalAdminStrategy } from './hospital-admin.strategy';

@Module({
  imports: [
    JwtModule.registerAsync({
      useFactory: (configService: ConfigService) => {
        return {
          signOptions: {
            expiresIn: 60 * 60 * 12, // 12시간
            // expiresIn: 20,
          },
          secret: configService.get<string>('JWT_SECRET'),
        };
      },
      inject: [ConfigService],
    }),
  ],
  providers: [
    HospitalAdminStrategy,
    HospitalAdminResolver,
    HospitalAdminService,
    PrismaService,
    PasswordService,
  ],
})
export class HospitalAdminModule {}
