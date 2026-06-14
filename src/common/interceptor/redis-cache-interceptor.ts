import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { GqlExecutionContext } from '@nestjs/graphql';
import { lastValueFrom } from 'rxjs';
import { IoredisService } from 'src/api/ioredis/ioredis.service';
import { TTL_KEY } from '../decorators/ttl.decorator';

@Injectable()
export class RedisCacheInterceptor implements NestInterceptor {
  constructor(
    private redisCacheService: IoredisService,
    private reflector: Reflector,
  ) {}

  async intercept(context: ExecutionContext, next: CallHandler): Promise<any> {
    const gqlContext = GqlExecutionContext.create(context);
    const cacheResolver = gqlContext.getClass().name;
    const cacheApi = gqlContext.getHandler().name;
    const cacheArgs = gqlContext.getArgs();
    const key = `${cacheResolver}-${cacheApi}-${JSON.stringify(cacheArgs)}`;
    const cachedResponse = await this.redisCacheService.get(key);
    const ttl =
      this.reflector.getAllAndOverride(TTL_KEY, [
        context.getHandler(),
        context.getClass(),
      ]) || 60 * 60;
    // ttl 1시간

    // datetime parse 오류 수정
    function parseDate(value) {
      return value ? new Date(value) : null;
    }

    if (cachedResponse) {
      return JSON.parse(cachedResponse, (key, value) => {
        if (
          key === 'startedAt' ||
          key === 'endedAt' ||
          key === 'createdAt' ||
          key === 'alliedAt' ||
          key === 'updatedAt'
        ) {
          return parseDate(value);
        }
        return value;
      });
    }

    // redis-cache 미 발견시 resolver result
    const response = await lastValueFrom(next.handle());

    const value = JSON.stringify(response);

    await this.redisCacheService.set(
      `${cacheResolver}-${cacheApi}-${JSON.stringify(cacheArgs)}`,
      value,
      ttl,
    );
    return response;
  }
}
