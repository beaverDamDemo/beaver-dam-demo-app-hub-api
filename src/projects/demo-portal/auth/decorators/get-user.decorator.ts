import { createParamDecorator, ExecutionContext } from '@nestjs/common';

interface JwtPayload {
  sub: number;
  email: string;
}

export const GetUser = createParamDecorator(
  (key: keyof JwtPayload | undefined, ctx: ExecutionContext): any => {
    const request = ctx.switchToHttp().getRequest();
    const user = request.user as JwtPayload;

    return key ? user[key] : user;
  },
);
