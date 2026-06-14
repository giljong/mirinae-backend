import { FieldMiddleware, MiddlewareContext, NextFn } from '@nestjs/graphql';
import * as moment from 'moment';

export const dateMiddleware: FieldMiddleware = async (
  ctx: MiddlewareContext,
  next: NextFn,
) => {
  const value = await next();

  return moment(value).tz('Asia/Seoul').format('YYYY-MM-DD');
};
