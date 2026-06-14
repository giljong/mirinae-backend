import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { GqlExecutionContext } from '@nestjs/graphql';
import {
  Corporation,
  EnterpriseAdmin,
  HospitalAdmin,
  PlatformAdmin,
  User,
} from 'src/models';

export const CurrentUser = createParamDecorator(
  (data: unknown, context: ExecutionContext) => {
    // rest api request
    const request = context.switchToHttp().getRequest();

    // graphql request
    const gqlContext = GqlExecutionContext.create(context).getContext();

    const user:
      | User
      | PlatformAdmin
      | HospitalAdmin
      | EnterpriseAdmin
      | Corporation = gqlContext?.req?.user || request?.user;

    return user;
  },
);
