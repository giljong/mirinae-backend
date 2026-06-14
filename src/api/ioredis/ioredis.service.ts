import { InjectRedis } from '@liaoliaots/nestjs-redis';
import { Injectable } from '@nestjs/common';
import Redis from 'ioredis';
import { IGeoadd } from './prefix';

@Injectable()
export class IoredisService {
  constructor(@InjectRedis() private readonly redis: Redis) {}

  keys(key?: string) {
    return this.redis.keys(key);
  }

  get(key: string) {
    return this.redis.get(key);
  }

  hget(key: string | Buffer, field: string | Buffer) {
    return this.redis.hget(key, field);
  }

  hgetall(key: string | Buffer) {
    return this.redis.hgetall(key);
  }
  expire(key: string, ttl: number) {
    return this.redis.expire(key, ttl);
  }

  set(key: string, value: any, ttl?: number) {
    return this.redis.set(key, value, 'EX', ttl);
  }

  hset(key: string, value: object) {
    return this.redis.hset(key, value);
  }

  ttl(key: string) {
    return this.redis.ttl(key);
  }

  del(keys: string[]) {
    return this.redis.del([...keys]);
  }

  geoadd(key: string, datas: IGeoadd[]) {
    const arr = datas.reduce((prev, cur) => {
      prev.push(cur['longitude']);
      prev.push(cur['latitude']);
      prev.push(cur['name']);

      return prev;
    }, []);

    return this.redis.geoadd(key, ...arr);
  }

  georadius(
    key: string,
    latitude: number,
    longitude: number,
    radius: number,
    orderby = 'asc',
    unit = 'km',
    withdist = 'WITHDIST',
  ) {
    return this.redis.georadius(
      key,
      longitude,
      latitude,
      radius,
      unit,
      withdist,
      orderby,
    );
  }

  // member 사이의 거리 (unit: 'm')
  geodist(key: string, member1: string | number, member2: string | number) {
    return this.redis.geodist(key, member1, member2);
  }

  // geo member 제거
  zrem(key: string, member: (string | number)[]) {
    return this.redis.zrem(key, ...member);
  }

  // geo key member 개수 조회
  zcard(key: string) {
    return this.redis.zcard(key);
  }

  lrange(key: string, start: number, stop: number): Promise<string[]> {
    return this.redis.lrange(key, start, stop);
  }

  rpush(key: string, elements: (string | number)[]): Promise<number> {
    return this.redis.rpush(key, ...elements);
  }

  lrem(key: string, count: number, value: string | number): Promise<number> {
    return this.redis.lrem(key, count, value);
  }

  pipeline() {
    const pipeline = this.redis.pipeline();

    return pipeline;
  }
  stream(type?: string, count?: number, match?: string) {
    return this.redis.scanStream({ type, count, match });
  }
}
