import { Strategy, ExtractJwt } from 'passport-jwt';
import { PassportStrategy } from '@nestjs/passport';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { UserService } from './user.service';
import { ValidateArgs } from './dto/args';

const cookieExtractor = (req) => {
  if (req && req.cookies && req.cookies['@accessToken']) {
    return req.cookies['@accessToken'];
  }

  if (req.headers.authorization) {
    return req.headers.authorization.replace('Bearer ', '');
  }
};

@Injectable()
export class UserStrategy extends PassportStrategy(Strategy, 'user-strategy') {
  constructor(
    readonly configService: ConfigService,
    private readonly userService: UserService,
  ) {
    super({
      name: 'user-strategy',
      jwtFromRequest: ExtractJwt.fromExtractors([cookieExtractor]),
      ignoreExpiration: false,
      secretOrKey: configService.get('JWT_SECRET'),
    });
  }

  validate(payload: ValidateArgs) {
    return this.userService.validate(payload);
  }
}
