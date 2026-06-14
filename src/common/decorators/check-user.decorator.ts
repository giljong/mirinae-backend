import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { GqlExecutionContext } from '@nestjs/graphql';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from 'src/services';

const prisma = new PrismaService().getInstance();

export const CheckUser = createParamDecorator(
  async (data: unknown, context: ExecutionContext) => {
    const ctx = GqlExecutionContext.create(context);

    if (
      ctx?.getContext()?.req?.cookies &&
      ctx?.getContext()?.req?.cookies['@accessToken']
    ) {
      try {
        const jwtService = new JwtService({
          secret: process.env.JWT_SECRET,
        });

        // 토큰 분해
        const token = await jwtService.verify(
          ctx?.getContext()?.req.cookies['@accessToken'],
        );

        const user = await prisma.user.findUnique({
          where: { id: token.id },
        });

        return user;
      } catch (e) {
        return null;
      }
    } else {
      return null;
    }
  },
);
