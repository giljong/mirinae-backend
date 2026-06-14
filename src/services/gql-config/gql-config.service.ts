import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { Injectable } from '@nestjs/common';
import { GqlOptionsFactory } from '@nestjs/graphql';
import {
  GraphQLError,
  GraphQLFormattedError,
  NoSchemaIntrospectionCustomRule,
} from 'graphql';

@Injectable()
export class GqlConfigService implements GqlOptionsFactory {
  createGqlOptions(): ApolloDriverConfig {
    return {
      cors: {
        origin: [
          'http://192.168.1.169:3500',
          'http://localhost:3500',
          'http://10.10.200.140:3000',
          'http://localhost:3000',
        ],
        credentials: true,
      },
      driver: ApolloDriver,
      installSubscriptionHandlers: true,
      path: '/graphql',
      sortSchema: false,
      autoSchemaFile: './src/schema.graphql',
      debug: process.env.NODE_ENV === 'dev' ? true : false,
      playground: process.env.NODE_ENV === 'dev' ? true : false,
      context: (ctx) => {
        if (ctx.connectionParams) {
          return {
            req: {
              ...ctx.req,
              headers: {
                authorization: ctx.connectionParams.Authorization,
              },
            },
            res: ctx.res,
            payload: ctx.payload,
            connection: ctx.connection,
          };
        } else {
          return {
            req: ctx.req,
            res: ctx.res,
            payload: ctx.payload,
            connection: ctx.connection,
          };
        }
      },
      subscriptions: {
        'graphql-ws': true,
      },
      validationRules:
        process.env.NODE_ENV === 'dev'
          ? null
          : [NoSchemaIntrospectionCustomRule],
      formatError: (error: GraphQLError | any) => {
        let message = '';

        message =
          error.extensions?.response?.message ||
          error.extensions?.response?.error ||
          error.extensions?.exception?.response?.message ||
          error.message;

        const graphQLFormattedError: GraphQLFormattedError = {
          message,
        };

        return graphQLFormattedError;
      },
    };
  }
}
