import { ExtractJwt, Strategy } from 'passport-jwt';
import { PassportStrategy } from '@nestjs/passport';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ValidateArgs } from './dto/args';
import { HospitalAdminService } from './hospital-admin.service';

@Injectable()
export class HospitalAdminStrategy extends PassportStrategy(
  Strategy,
  'hospital-admin-strategy',
) {
  constructor(
    readonly configService: ConfigService,
    private readonly hospitalAdminService: HospitalAdminService,
  ) {
    super({
      name: 'hospital-admin-strategy',
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get('JWT_SECRET'),
    });
  }

  validate(payload: ValidateArgs) {
    return this.hospitalAdminService.validate(payload);
  }
}
