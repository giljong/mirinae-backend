import { Plugin } from '@nestjs/apollo';
import {
  ApolloServerPlugin,
  GraphQLRequestListener,
} from 'apollo-server-plugin-base';
import * as moment from 'moment-timezone';
import { createLog } from './createLog';

@Plugin()
export class LoggingPlugin implements ApolloServerPlugin {
  async requestDidStart(): Promise<GraphQLRequestListener> {
    return {
      async willSendResponse(ctx) {
        if (!ctx.request.query.includes('__schema')) {
          // 유저 id
          const userId = ctx.context.req?.user?.id;

          // 리졸버 설명
          const description = ctx.context.description ?? '';

          // 일반회원, 관리자 여부
          const role = ctx.context.req?.user?.role;
          // 리졸버 이름
          const operationName = ctx.request.operationName;
          // client ip-address
          const clientIp =
            ctx.context.req.headers['x-forwarded-for'] ||
            ctx.context.req.connection.remoteAddress ||
            ctx.context.req.socket.remoteAddress ||
            ctx.context.req.connection.socket.remoteAddress;
          // 현재 시간
          const now = moment().tz('Asia/Seoul').format('YYYY-MM-DD HH:mm:ss');

          // 일반 로그 또는 에러
          let kind = 'INFO';

          // 에러
          let errors = '';
          if (ctx.errors && ctx.errors.length > 0) {
            kind = 'ERROR';

            ctx.errors.forEach((item) => {
              errors = `${item.path}`;
            });
          }
          if (ctx?.response?.errors && ctx.response.errors.length > 0) {
            ctx.response.errors.forEach((item) => {
              errors = ` ${
                item?.extensions?.response['error'] || item.message
              }`;
            });
          }
          // 로그 변수
          let log =
            now +
            ' ' +
            clientIp +
            ' ' +
            `${kind === 'INFO' ? `[${kind}] ` : `[${kind}] `}` +
            `${role ? `${role} ` : 'ANY '}` +
            `${userId ? `${userId} ` : 'ANY '}` +
            `${operationName}` +
            `${errors.length > 0 ? errors : ''} ${description} `;

          try {
            log += createLog(ctx);
          } catch (e) {
            log += 'createLog fail';
          }

          ctx.logger.info(log);
        }
      },
    };
  }
}
