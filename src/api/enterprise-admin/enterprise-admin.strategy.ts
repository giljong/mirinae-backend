import { ExtractJwt, Strategy } from 'passport-jwt';
import { PassportStrategy } from '@nestjs/passport';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ValidateArgs } from './dto/args';
import { EnterpriseAdminService } from './enterprise-admin.service';

@Injectable()
export class EnterpriseAdminStrategy extends PassportStrategy(
  Strategy,
  'enterprise-admin-strategy',
) {
  constructor(
    readonly configService: ConfigService,
    private readonly enterpriseAdminService: EnterpriseAdminService,
  ) {
    super({
      name: 'enterprise-admin-strategy',
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get('JWT_SECRET'),
    });
  }

  validate(payload: ValidateArgs) {
    return this.enterpriseAdminService.validate(payload);
  }
}
