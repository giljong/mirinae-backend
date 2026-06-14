import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { GqlExecutionContext } from '@nestjs/graphql';
import {
  PlatformAdmin,
  PlatformAdminRole,
  PlatformAdminRoles,
} from 'src/models';
import { ROLES_KEY } from '../decorators/roles.decorator';

@Injectable()
export class PlatformAdminRolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<
      PlatformAdminRoles[]
    >(ROLES_KEY, [context.getHandler(), context.getClass()]);
    if (!requiredRoles) {
      return true;
    }

    // rest api request
    const request = context.switchToHttp().getRequest();

    // graphql request
    const gqlContext = GqlExecutionContext.create(context).getContext();

    const platformAdmin: PlatformAdmin = gqlContext?.req?.user || request?.user;

    const isSomeAdminRoles = requiredRoles.some((role) =>
      platformAdmin.platformAdminRoles.find(
        (value: PlatformAdminRole) =>
          value.name === role || value.name === PlatformAdminRoles.MASTER,
      ),
    );

    if (isSomeAdminRoles) {
      return true;
    } else {
      throw new UnauthorizedException({
        message: '접근 권한이 없습니다.',
      });
    }
  }
}
